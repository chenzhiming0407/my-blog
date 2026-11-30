/**
 * 通过 GitHub REST API 推送本地 git 历史（含全部 commit）
 * 用于 github.com 直连被阻断、但 api.github.com 可达的环境
 * 用法: GITHUB_TOKEN=xxx node push-via-api.mjs
 * token 只从环境变量读取，不落盘
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) {
  console.error("错误: 请先设置 GITHUB_TOKEN 环境变量");
  process.exit(1);
}

const OWNER = "chenzhiming0407";
const REPO = "my-blog";
const API = "https://api.github.com";
const TMP = path.join(os.tmpdir(), `gh-api-body-${process.pid}.json`);

const git = (args, encoding = "utf8") =>
  execFileSync("git", args, { encoding, maxBuffer: 64 * 1024 * 1024 });

/** 调用 GitHub API（用 curl，自动继承代理配置） */
function api(endpoint, method = "GET", body) {
  const args = [
    "-s", "-S", "-X", method,
    "-H", `Authorization: Bearer ${TOKEN}`,
    "-H", "Accept: application/vnd.github+json",
    "-H", "X-GitHub-Api-Version: 2022-11-28",
    "-H", "User-Agent: my-blog-push-script",
  ];
  if (body !== undefined) {
    fs.writeFileSync(TMP, JSON.stringify(body));
    args.push("-H", "Content-Type: application/json", "--data-binary", `@${TMP}`);
  }
  args.push(`${API}${endpoint}`);
  let out;
  try {
    out = execFileSync("curl", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 120000 });
  } finally {
    if (fs.existsSync(TMP)) fs.unlinkSync(TMP);
  }
  let data;
  try {
    data = out.trim() ? JSON.parse(out) : {};
  } catch {
    throw new Error(`${method} ${endpoint} 返回非 JSON: ${out.slice(0, 300)}`);
  }
  if (data.message && !data.sha) {
    throw new Error(`${method} ${endpoint} 失败: ${data.message}`);
  }
  return data;
}

console.log("=== 检查仓库 ===");
let repo;
try {
  repo = api(`/repos/${OWNER}/${REPO}`);
  console.log(`仓库已存在: ${repo.html_url}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

// GitHub 不允许对完全空的仓库创建 blob/tree/commit，先放一个占位文件初始化
if (repo.size === 0) {
  console.log("仓库为空，先用 Contents API 初始化...");
  api(`/repos/${OWNER}/${REPO}/contents/.gitkeep`, "PUT", {
    message: "chore: initialize repository",
    content: Buffer.from("").toString("base64"),
    branch: "main",
  });
  console.log("仓库已初始化");
}

console.log("\n=== 读取本地提交历史 ===");
const commits = git(["rev-list", "--reverse", "HEAD"]).trim().split("\n").filter(Boolean);
console.log(`本地共 ${commits.length} 条提交`);

// 本地 blob sha -> GitHub blob sha 缓存（避免重复上传相同文件）
const blobCache = new Map();
let parentSha = null;
let uploaded = 0;

for (let i = 0; i < commits.length; i++) {
  const c = commits[i];
  const message = git(["log", "-1", "--format=%B", c]).trim();
  const authorName = git(["log", "-1", "--format=%an", c]).trim();
  const authorEmail = git(["log", "-1", "--format=%ae", c]).trim();
  const authorDate = git(["log", "-1", "--format=%aI", c]).trim();
  const committerDate = git(["log", "-1", "--format=%cI", c]).trim();

  const lines = git(["ls-tree", "-r", c]).trim().split("\n").filter(Boolean);
  const tree = [];
  for (const line of lines) {
    const [meta, filePath] = line.split("\t");
    const [mode, type, localSha] = meta.split(" ");
    if (type !== "blob") continue;

    let ghSha = blobCache.get(localSha);
    if (!ghSha) {
      const content = git(["cat-file", "blob", localSha], "base64");
      const created = api(`/repos/${OWNER}/${REPO}/git/blobs`, "POST", {
        content,
        encoding: "base64",
      });
      ghSha = created.sha;
      blobCache.set(localSha, ghSha);
      uploaded++;
    }
    tree.push({ path: filePath, mode, type: "blob", sha: ghSha });
  }

  const createdTree = api(`/repos/${OWNER}/${REPO}/git/trees`, "POST", { tree });
  const commitBody = {
    message,
    tree: createdTree.sha,
    parents: parentSha ? [parentSha] : [],
    author: { name: authorName, email: authorEmail, date: authorDate },
    committer: { name: authorName, email: authorEmail, date: committerDate },
  };
  const createdCommit = api(`/repos/${OWNER}/${REPO}/git/commits`, "POST", commitBody);
  parentSha = createdCommit.sha;
  const firstLine = message.split("\n")[0];
  console.log(`[${i + 1}/${commits.length}] ${createdCommit.sha.slice(0, 7)}  ${firstLine}`);
}

console.log("\n=== 更新 main 分支引用 ===");
try {
  api(`/repos/${OWNER}/${REPO}/git/refs/heads/main`, "PATCH", { sha: parentSha, force: true });
  console.log("已更新现有 main 分支");
} catch {
  api(`/repos/${OWNER}/${REPO}/git/refs`, "POST", {
    ref: "refs/heads/main",
    sha: parentSha,
  });
  console.log("已创建 main 分支");
}

console.log("\n=== 完成 ===");
console.log(`上传文件对象: ${uploaded} 个（去重后）`);
console.log(`仓库链接: https://github.com/${OWNER}/${REPO}`);
