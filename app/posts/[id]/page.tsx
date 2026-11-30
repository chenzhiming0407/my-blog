import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import db from "@/lib/db";
import MarkdownView from "@/components/MarkdownView";
import ViewTracker from "@/components/ViewTracker";
import type { Post } from "@/lib/types";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as
    | Post
    | undefined;

  if (!post) {
    notFound();
  }

  // 同分类的其他文章（最多 3 篇），用于底部推荐
  const related = db
    .prepare(
      "SELECT id, title, category, excerpt FROM posts WHERE category = ? AND id != ? ORDER BY views DESC LIMIT 3"
    )
    .all(post.category, post.id) as Pick<Post, "id" | "title" | "category" | "excerpt">[];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="mb-8 inline-block text-sm text-zinc-500 transition-colors hover:text-zinc-900"
      >
        ← 返回列表
      </Link>

      <article className="mt-6">
        <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
          <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-600">
            {post.category}
          </span>
          <span>{formatDate(post.created_at)}</span>
          <ViewTracker id={post.id} initialViews={post.views} />
        </div>

        <h1 className="text-4xl font-bold tracking-tight leading-tight">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="mt-5 border-l-4 border-zinc-900 bg-zinc-50 py-3 pl-4 pr-3 text-sm text-zinc-600">
            {post.excerpt}
          </p>
        )}

        <div className="mt-10 text-base text-zinc-700">
          <MarkdownView content={post.content} />
        </div>
      </article>

      {/* 相关阅读 */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-zinc-200 pt-8">
          <h2 className="text-sm font-semibold text-zinc-900">
            更多「{post.category}」文章
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/posts/${item.id}`}
                className="group rounded-lg border border-zinc-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <p className="text-sm font-medium transition-colors group-hover:text-blue-600">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                  {item.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function formatDate(dateStr: string) {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`;
}
