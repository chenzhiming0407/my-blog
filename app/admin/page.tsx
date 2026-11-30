import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { Post } from "@/lib/types";
import AdminClient from "./admin-client";

export default async function AdminPage() {
  await connection();

  // 未登录跳转到登录页
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const posts = db
    .prepare("SELECT * FROM posts ORDER BY created_at DESC")
    .all() as Post[];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">文章管理</h1>
          <p className="mt-2 text-sm text-zinc-500">你好，{user.username}</p>
        </div>
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          查看博客 →
        </Link>
      </div>

      <AdminClient initialPosts={posts} username={user.username} />
    </div>
  );
}
