"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MarkdownView from "@/components/MarkdownView";
import type { Post } from "@/lib/types";

export default function AdminClient({
  initialPosts,
  username,
}: {
  initialPosts: Post[];
  username: string;
}) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, category: category || "未分类" }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "创建失败");
        return;
      }

      setPosts([data.data, ...posts]);
      setTitle("");
      setContent("");
      setCategory("");
      setMessage("文章创建成功");
      router.refresh();
    } catch {
      setMessage("网络错误");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("确定要删除这篇文章吗？")) return;

    try {
      const res = await fetch(`/api/posts/${id}/delete`, { method: "DELETE" });
      if (res.ok) {
        setPosts(posts.filter((p) => p.id !== id));
        setMessage("文章已删除");
        router.refresh();
      }
    } catch {
      setMessage("删除失败");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* 退出登录 */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleLogout}
          className="text-sm text-zinc-500 hover:text-red-600"
        >
          退出登录 ({username})
        </button>
      </div>

      {/* 写文章表单 */}
      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-lg font-semibold">写一篇新文章</h2>
        <form onSubmit={handleCreate} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">标题</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:border-zinc-900"
              placeholder="文章标题"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">分类</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:border-zinc-900"
              placeholder="技术 / 随笔 / ..."
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-zinc-700">内容</label>
              <div className="flex gap-1 rounded-lg bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className={`rounded px-3 py-1 text-xs ${!showPreview ? "bg-white shadow-sm" : "text-zinc-500"}`}
                >
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className={`rounded px-3 py-1 text-xs ${showPreview ? "bg-white shadow-sm" : "text-zinc-500"}`}
                >
                  预览
                </button>
              </div>
            </div>
            {showPreview ? (
              <div className="mt-1 min-h-[150px] rounded-lg border border-zinc-300 bg-white px-4 py-3">
                {content ? (
                  <MarkdownView content={content} />
                ) : (
                  <p className="text-zinc-400">输入内容后这里显示预览</p>
                )}
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:border-zinc-900"
                placeholder="支持 Markdown：# 标题、**粗体**、- 列表、`代码`..."
                required
              />
            )}
          </div>

          {message && <p className="text-sm text-blue-600">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-zinc-900 px-6 py-2.5 text-white hover:bg-zinc-700 disabled:opacity-50"
          >
            {loading ? "发布中..." : "发布文章"}
          </button>
        </form>
      </div>

      {/* 已有文章列表 */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold">已有文章 ({posts.length})</h2>
        <div className="mt-4 space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{post.title}</p>
                <p className="text-xs text-zinc-400">
                  {post.category} · {post.created_at}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/posts/${post.id}`}
                  className="text-sm text-zinc-500 hover:text-zinc-900"
                >
                  查看
                </Link>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
