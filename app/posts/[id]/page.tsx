import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  // 浏览量 +1
  const result = db
    .prepare("UPDATE posts SET views = views + 1 WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    notFound();
  }

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as Post;

  // 简单按换行拆分段落
  const paragraphs = post.content.split(/\n+/).filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="mb-8 inline-block text-sm text-zinc-500 hover:text-zinc-900"
      >
        ← 返回列表
      </Link>

      <article className="mt-6">
        <div className="mb-4 flex items-center gap-4 text-xs text-zinc-400">
          <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-600">
            {post.category}
          </span>
          <span>{post.created_at}</span>
          <span>👁 {post.views} 次浏览</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight">{post.title}</h1>

        {post.excerpt && (
          <p className="mt-4 border-l-4 border-blue-500 pl-4 text-zinc-500">
            {post.excerpt}
          </p>
        )}

        <div className="mt-10 space-y-5 text-base leading-8 text-zinc-700">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
