import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

// 数据库文件路径，放在项目根目录的 data 文件夹下
const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "blog.db");
const db = new Database(dbPath);

// 开启 WAL 模式，提升并发读写性能
db.pragma("journal_mode = WAL");

// 建表：用户表
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  )
`);

// 建表：文章表
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    category TEXT DEFAULT '未分类',
    views INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
  )
`);

// 插入种子数据（仅当表为空时）
const count = db.prepare("SELECT COUNT(*) AS count FROM posts").get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare(`
    INSERT INTO posts (title, content, excerpt, category, views)
    VALUES (?, ?, ?, ?, ?)
  `);
  const seeds = [
    {
      title: "我的第一篇文章",
      content: "这是我的个人博客的第一篇文章。\n\n接下来我会在这里记录学习和开发的点点滴滴。",
      excerpt: "博客开张啦，记录一下起点。",
      category: "随笔",
      views: 42,
    },
    {
      title: "Next.js 16 踩坑记录",
      content: "在 Windows 上使用 Next.js 16 时，Turbopack 的原生模块可能加载失败。\n\n解决办法是切换到 webpack 模式。",
      excerpt: "Windows 下 Turbopack 原生模块加载失败的解决方案。",
      category: "技术",
      views: 128,
    },
    {
      title: "如何写一个能上简历的项目",
      content: "重点不是功能多，而是能讲清楚问题、方案和结果。\n\nREADME、架构图、性能数据一个都不能少。",
      excerpt: "从选题到包装，聊聊简历项目的正确打开方式。",
      category: "技术",
      views: 256,
    },
  ];
  const insertMany = db.transaction((items: typeof seeds) => {
    for (const item of items) {
      insert.run(item.title, item.content, item.excerpt, item.category, item.views);
    }
  });
  insertMany(seeds);
}

export default db;
