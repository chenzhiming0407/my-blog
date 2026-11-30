import Link from "next/link";
import { connection } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  await connection();
  const { category, q } = await searchParams;
  const keyword = q?.trim();

  // 查询所有分类，用于筛选标签
  const categories = db
    .prepare("SELECT DISTINCT category FROM posts ORDER BY category")
    .all() as { category: string }[];

  // 组合筛选条件：分类 + 关键词（参数化查询防注入）
  const conditions: string[] = [];
  const values: string[] = [];
  if (category) {
    conditions.push("category = ?");
    values.push(category);
  }
  if (keyword) {
    conditions.push("(title LIKE ? OR excerpt LIKE ? OR content LIKE ?)");
    const pattern = `%${keyword}%`;
    values.push(pattern, pattern, pattern);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const posts = db
    .prepare(`SELECT * FROM posts ${where} ORDER BY created_at DESC`)
    .all(...values) as Post[];

  // 构造筛选标签的链接，保留搜索关键词
  function categoryHref(c?: string) {
    const params = new URLSearchParams();
    if (c) params.set("category", c);
    if (keyword) params.set("q", keyword);
    const query = params.toString();
    return query ? `/?${query}` : "/";
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      {/* Hero 区 */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">文章列表</h1>
        <p className="mt-2 text-zinc-500">
          记录技术学习与开发实践，共 {posts.length} 篇文章
        </p>

        {/* 搜索框 */}
        <form action="/" className="mt-6 flex gap-2" method="get">
          <input
            type="search"
            name="q"
            defaultValue={keyword || ""}
            placeholder="搜索标题、摘要或正文..."
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-zinc-900"
          />
          {category && <input type="hidden" name="category" value={category} />}
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm text-white transition-colors hover:bg-zinc-700"
          >
            搜索
          </button>
          {keyword && (
            <Link
              href={categoryHref(category)}
              className="shrink-0 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm text-zinc-600 transition-colors hover:border-zinc-900"
            >
              清除
            </Link>
          )}
        </form>
        {keyword && (
          <p className="mt-3 text-sm text-zinc-500">
            搜索「<span className="font-medium text-zinc-900">{keyword}</span>
            」，找到 {posts.length} 篇结果
          </p>
        )}
      </div>

      {/* 分类筛选 */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href={categoryHref()}
          className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
            !category
              ? "bg-zinc-900 text-white"
              : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
          }`}
        >
          全部
        </Link>
        {categories.map((c) => (
          <Link
            key={c.category}
            href={categoryHref(c.category)}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
              category === c.category
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
            }`}
          >
            {c.category}
          </Link>
        ))}
      </div>

      {/* 文章卡片 */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center">
            <p className="text-sm text-zinc-400">
              {keyword ? "没有找到匹配的文章，换个关键词试试" : "这个分类下还没有文章"}
            </p>
            {(keyword || category) && (
              <Link href="/" className="mt-3 inline-block text-sm text-zinc-600 hover:text-zinc-900">
                查看全部文章 →
              </Link>
            )}
          </div>
        ) : (
          posts.map((post) => (
            <Link
              key={post.id}
              href={`/posts/${post.id}`}
              className="group block rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
            >
              <h2 className="text-xl font-semibold transition-colors group-hover:text-blue-600">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
                <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-600">
                  {post.category}
                </span>
                <span>👁 {post.views} 次浏览</span>
                <span>{formatDate(post.created_at)}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

// 把 "2026-11-30 21:34:17" 显示成 "2026年11月30日"
function formatDate(dateStr: string) {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`;
}
