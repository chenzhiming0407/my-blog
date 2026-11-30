import Link from "next/link";
import { connection } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await connection();
  const { category } = await searchParams;

  // 查询所有分类，用于筛选标签
  const categories = db
    .prepare("SELECT DISTINCT category FROM posts ORDER BY category")
    .all() as { category: string }[];

  // 根据分类筛选文章
  let posts: Post[];
  if (category) {
    posts = db
      .prepare("SELECT * FROM posts WHERE category = ? ORDER BY created_at DESC")
      .all(category) as Post[];
  } else {
    posts = db
      .prepare("SELECT * FROM posts ORDER BY created_at DESC")
      .all() as Post[];
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">文章列表</h1>
        <p className="mt-2 text-zinc-500">共 {posts.length} 篇文章</p>
      </div>

      {/* 分类筛选 */}
      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
            !category
              ? "bg-zinc-900 text-white"
              : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
          }`}
        >
          全部
        </Link>
        {categories.map((c) => (
          <Link
            key={c.category}
            href={`/?category=${encodeURIComponent(c.category)}`}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
              category === c.category
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
            }`}
          >
            {c.category}
          </Link>
        ))}
      </div>

      {/* 文章卡片 */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <p className="text-zinc-400">这个分类下还没有文章</p>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <Link href={`/posts/${post.id}`}>
                <h2 className="text-xl font-semibold hover:text-blue-600">
                  {post.title}
                </h2>
              </Link>
              <p className="mt-2 text-sm text-zinc-500">{post.excerpt}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-zinc-400">
                <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-600">
                  {post.category}
                </span>
                <span>👁 {post.views} 次浏览</span>
                <span>{post.created_at}</span>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
