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
      content: `这是我的个人博客的第一篇文章。接下来我会在这里记录学习和开发的点点滴滴。

## 我打算写什么

- 技术学习的踩坑记录
- 项目开发的思路总结
- 读书笔记和生活随笔

> 写作是最好的学习方式。

期待与你一起进步！`,
      excerpt: "博客开张啦，记录一下起点。",
      category: "随笔",
      views: 42,
    },
    {
      title: "Next.js 16 踩坑记录",
      content: `在 Windows 上使用 Next.js 16 时，**Turbopack** 的原生模块可能加载失败。

## 问题现象

\`\`\`
Error: not a valid Win32 application
\`\`\`

## 解决方案

1. 删除损坏的 \`@next/swc-win32-x64-msvc\` 模块
2. 在 \`package.json\` 里切换到 webpack 模式：

\`\`\`json
"dev": "next dev --webpack"
\`\`\`

3. 如果用 Tailwind 4，还要装 \`@tailwindcss/postcss\` 并加 PostCSS 配置

| 模式 | Windows 兼容 | 推荐度 |
|------|------------|--------|
| Turbopack | 有问题 | 暂不推荐 |
| webpack | 正常 | 推荐 |`,
      excerpt: "Windows 下 Turbopack 原生模块加载失败的解决方案。",
      category: "技术",
      views: 128,
    },
    {
      title: "如何写一个能上简历的项目",
      content: `重点不是功能多，而是能讲清楚 **问题、方案和结果**。

## 三个关键

1. **选题**：别做图书管理系统，做有实际场景的
2. **README**：背景 + 架构图 + 运行步骤 + 效果数据
3. **演进**：体现 v1 → v2 的优化过程

## 加分项

- [x] 线上可访问的 demo
- [x] 压测数据（QPS / 延迟）
- [ ] 技术博客记录踩坑

> 2 个有深度的项目 > 5 个浅项目`,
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
