# 个人技术博客（My Blog）

> 一个从零搭建的全栈博客：Next.js 16 + SQLite + JWT 鉴权 + Markdown 写作。前台可分类浏览文章，后台登录后在线发文、删文、实时预览。项目按天迭代，保留了完整的 commit 历史。

## 目录

- [项目背景](#项目背景)
- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [系统架构](#系统架构)
- [页面预览](#页面预览)
- [快速开始](#快速开始)
- [API 接口](#api-接口)
- [项目结构](#项目结构)
- [开发踩坑](#开发踩坑)
- [部署说明](#部署说明)
- [迭代计划](#迭代计划)

## 项目背景

这是为毕业求职准备的全栈练习项目。目标是**用一个项目覆盖尽可能多的工程环节**：前端页面、服务端渲染、REST API、数据库、登录鉴权、权限控制、Markdown 渲染和部署上线。不做烂大街的图书管理系统，而是做一个自己真会用的博客，边做边验证技术选型。

## 功能特性

**前台**

- 文章列表：标题 / 摘要 / 分类 / 浏览量 / 日期，支持按分类筛选
- **关键词搜索**：搜索标题、摘要、正文，可与分类筛选组合使用
- 文章详情：Markdown 正文渲染（标题、代码块、表格、引用、任务列表），底部展示同分类的相关文章
- 浏览量由客户端计数，避免页面预取导致数据虚高
- 中文界面、响应式布局、系统字体（无 Google 字体依赖）

**后台**

- 注册 / 登录：bcrypt 密码哈希，JWT 存 httpOnly Cookie（7 天有效）
- 在线发文 / **编辑** / 删文，支持自定义摘要（留空自动截取正文），编辑与预览双标签实时切换
- 未登录访问后台自动跳转登录页，未登录调用写接口返回 401
- 已登录用户访问登录页自动跳转到后台

**工程化**

- TypeScript 严格类型检查、ESLint、REST Client 接口测试用例
- 6 次有意义的 commit，每条对应一个完整功能或 bug 修复
- 数据库文件不进 Git，首次运行自动建表并写入 3 篇示例文章

## 技术栈

| 类别 | 技术 | 用途 |
|---|---|---|
| 框架 | Next.js 16.4（App Router） | 服务端组件 + API Routes |
| 前端 | React 19、Tailwind CSS 4、TypeScript 5 | UI 与类型安全 |
| 数据库 | better-sqlite3 | 本地 SQLite 读写，WAL 模式 |
| 鉴权 | jose（JWT）、bcryptjs | 登录凭证与密码哈希 |
| Markdown | react-markdown、remark-gfm | 正文渲染与 GFM 扩展 |
| 工具 | ESLint、REST Client、Vercel CLI | 代码检查、接口测试、部署 |

## 系统架构

![系统架构图](docs/architecture.png)

请求流程：浏览器发起请求并携带登录 Cookie → Next.js 路由层分发到服务端组件（直接读数据库）或 API Routes（执行业务逻辑）→ 核心能力层完成鉴权校验、Markdown 渲染等处理 → 数据层通过 better-sqlite3 读写 SQLite。

## 页面预览

| 文章详情（Markdown 渲染） | 后台管理（发文 + 文章列表） |
|---|---|
| ![文章详情](docs/screenshots/markdown-detail.png) | ![后台管理](docs/screenshots/admin.png) |

| 登录 / 注册 | 后台 Markdown 实时预览 |
|---|---|
| ![登录页](docs/screenshots/login.png) | ![实时预览](docs/screenshots/markdown-preview.png) |

## 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/chenzhiming0407/my-blog.git && cd my-blog

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev

# 4. 浏览器打开 http://localhost:3000
```

首次运行会自动在 `data/blog.db` 建表并插入 3 篇 Markdown 示例文章。进入 `/login` 注册一个账号，就能进后台发文了。

其他命令：

```bash
npm run build   # 生产构建
npm run lint    # ESLint 检查
npx tsc --noEmit # TypeScript 类型检查
```

> Windows 用户注意：项目的 `dev` 和 `build` 脚本带了 `--webpack` 参数，用于规避 Next.js 16 在本机 Turbopack 原生模块加载失败的问题，不要手动删掉。

## API 接口

| 方法 | 路径 | 说明 | 登录要求 |
|---|---|---|---|
| GET | `/api/posts` | 文章列表，支持 `?category=技术` 筛选 | 否 |
| GET | `/api/posts/[id]` | 文章详情（纯读） | 否 |
| POST | `/api/posts/[id]/view` | 浏览量 +1（客户端调用） | 否 |
| POST | `/api/posts/create` | 创建文章 | 是 |
| PUT | `/api/posts/[id]/update` | 编辑文章 | 是 |
| DELETE | `/api/posts/[id]/delete` | 删除文章 | 是 |
| POST | `/api/auth/register` | 注册 | 否 |
| POST | `/api/auth/login` | 登录，设置 Cookie | 否 |
| POST | `/api/auth/logout` | 登出，清除 Cookie | 是 |
| GET | `/api/auth/me` | 获取当前用户 | 否 |

仓库里的 `test.http` 包含全部测试用例，用 VS Code 的 REST Client 插件点 "Send Request" 即可验证。

## 项目结构

```
my-blog/
├── app/
│   ├── page.tsx                    # 首页：文章列表 + 分类筛选
│   ├── posts/[id]/page.tsx         # 详情页：Markdown 渲染
│   ├── login/page.tsx              # 登录 / 注册
│   ├── admin/                      # 后台管理（服务端鉴权 + 客户端交互）
│   └── api/                        # 8 个 REST 接口
├── components/MarkdownView.tsx     # 统一 Markdown 渲染组件
├── lib/
│   ├── db.ts                       # 建表 + 种子数据
│   ├── auth.ts                     # JWT 签发校验 + Cookie
│   └── types.ts                    # 类型定义
├── docs/                           # 架构图 + 页面截图
├── data/blog.db                    # SQLite 数据库（.gitignore 忽略）
├── postcss.config.mjs              # Tailwind 4 的 PostCSS 配置
└── test.http                       # 接口测试用例
```

## 开发踩坑

**1. Windows 下 Turbopack 原生模块加载失败**

现象：`next dev` 报 `not a valid Win32 application`。原因是首次安装中断导致 `@next/swc-win32-x64-msvc` 二进制损坏。清理损坏模块和 npm 缓存后，改用 `--webpack` 参数启动，绕开 Turbopack 依赖。

**2. Tailwind 4 在 webpack 模式下样式全部丢失**

切到 webpack 后页面完全没样式。原因是 create-next-app 只配了 Turbopack 专用的 `@tailwindcss/turbopack`，webpack 下生成不了工具类。安装 `@tailwindcss/postcss` 并新增 `postcss.config.mjs` 后修复。

**3. Next.js 16 的 `cacheComponents` 与 `force-dynamic` 冲突**

开启 `cacheComponents` 后，旧的 `export const dynamic = "force-dynamic"` 会让页面报 500。改用新版 `connection()` API 强制动态渲染。

**4. 数据库文件误入 Git**

运行时生成的 `data/blog.db` 第一次提交时被带进去了。通过 `.gitignore` + `git rm --cached` 移除跟踪（文件本身保留），避免提交二进制数据和用户密码哈希。

**5. 浏览量在服务端自增导致数据虚高**

最初在详情页的服务端组件里直接 `UPDATE views = views + 1`，但 Next.js 的 `<Link>` 会在链接进入视口时预取页面——用户只是把鼠标移过文章卡片，浏览量就被加了。改成客户端组件在页面真正渲染后调用独立的 `/api/posts/[id]/view` 接口计数，并用 `useRef` 防止 React 严格模式下 effect 执行两次导致重复计数；同时把 GET 详情接口改为纯读，符合 REST 语义。

## 部署说明

- 部署平台：Vercel，用 GitHub 账号导入仓库即可自动构建。
- **必须设置环境变量 `JWT_SECRET`**：代码里有开发默认值，生产环境务必改成随机强密钥，否则有伪造登录凭证的风险。
- **数据库持久化**：当前用本地 SQLite 文件，适合本地演示。Vercel Serverless 环境文件系统只读，正式上线前需把数据层迁移到持久化存储（如 Turso / libSQL 等 SQLite 兼容的云数据库）。

## 迭代计划

- [x] 第 1 天：环境搭建 + Next.js 项目初始化
- [x] 第 2 天：SQLite 建表 + 列表 / 详情 / 创建三个 API
- [x] 第 3 天：首页列表 + 详情页 + 分类筛选
- [x] 第 4 天：注册登录 + JWT 鉴权 + 后台管理
- [x] 第 5 天：Markdown 渲染 + 后台实时预览
- [x] 第 6 天：README + 架构图 + 页面截图
- [ ] 第 7 天：部署上线，拿到公网链接
