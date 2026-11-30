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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  function notify(text: string, type: "success" | "error" = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setExcerpt("");
    setCategory("");
    setShowPreview(false);
  }

  function startEdit(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setExcerpt(post.excerpt || "");
    setCategory(post.category);
    setShowPreview(false);
    notify(`正在编辑：${post.title}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const isEdit = editingId !== null;
    const url = isEdit ? `/api/posts/${editingId}/update` : "/api/posts/create";

    try {
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, excerpt, category: category || "未分类" }),
      });
      const data = await res.json();

      if (!res.ok) {
        notify(data.error || (isEdit ? "更新失败" : "创建失败"), "error");
        return;
      }

      if (isEdit) {
        setPosts(posts.map((p) => (p.id === editingId ? data.data : p)));
        notify("文章已更新");
      } else {
        setPosts([data.data, ...posts]);
        notify("文章发布成功");
      }
      resetForm();
      router.refresh();
    } catch {
      notify("网络错误，请重试", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("确定要删除这篇文章吗？此操作不可撤销。")) return;

    try {
      const res = await fetch(`/api/posts/${id}/delete`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setPosts(posts.filter((p) => p.id !== id));
        if (editingId === id) resetForm();
        notify("文章已删除");
        router.refresh();
      } else {
        notify(data.error || "删除失败", "error");
      }
    } catch {
      notify("删除失败：网络错误", "error");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleLogout}
          className="text-sm text-zinc-500 transition-colors hover:text-red-600"
        >
          退出登录 ({username})
        </button>
      </div>

      {/* 写作 / 编辑表单 */}
      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {editingId !== null ? "编辑文章" : "写一篇新文章"}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600 hover:border-zinc-900 hover:text-zinc-900"
            >
              取消编辑
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">标题</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none transition-colors focus:border-zinc-900"
              placeholder="文章标题"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-700">
                分类
              </label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                maxLength={30}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none transition-colors focus:border-zinc-900"
                placeholder="技术 / 随笔 / ..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700">
                摘要 <span className="font-normal text-zinc-400">（留空自动截取正文）</span>
              </label>
              <input
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                maxLength={150}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none transition-colors focus:border-zinc-900"
                placeholder="一句话介绍这篇文章"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-zinc-700">内容</label>
              <div className="flex gap-1 rounded-lg bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className={`rounded px-3 py-1 text-xs transition-all ${
                    !showPreview ? "bg-white shadow-sm" : "text-zinc-500"
                  }`}
                >
                  编辑
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className={`rounded px-3 py-1 text-xs transition-all ${
                    showPreview ? "bg-white shadow-sm" : "text-zinc-500"
                  }`}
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
                rows={8}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-4 py-2.5 font-mono text-sm outline-none transition-colors focus:border-zinc-900"
                placeholder="支持 Markdown：# 标题、**粗体**、- 列表、`代码`..."
                required
              />
            )}
          </div>

          {message && (
            <p
              className={`rounded-lg px-4 py-2 text-sm ${
                messageType === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {message}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-zinc-900 px-6 py-2.5 text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
            >
              {loading
                ? "处理中..."
                : editingId !== null
                ? "保存修改"
                : "发布文章"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-zinc-300 px-6 py-2.5 text-zinc-600 transition-colors hover:border-zinc-900"
              >
                取消
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 已有文章列表 */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold">已有文章 ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-400">
            还没有文章，用上面的表单写第一篇吧
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {posts.map((post) => (
              <div
                key={post.id}
                className={`flex items-center justify-between rounded-lg border bg-white px-4 py-3 transition-colors ${
                  editingId === post.id
                    ? "border-zinc-900 ring-1 ring-zinc-900"
                    : "border-zinc-200 hover:border-zinc-300"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{post.title}</p>
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {post.category} · {post.excerpt || "无摘要"} · 👁 {post.views}
                  </p>
                </div>
                <div className="ml-4 flex items-center gap-4">
                  <button
                    onClick={() => startEdit(post)}
                    className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    编辑
                  </button>
                  <Link
                    href={`/posts/${post.id}`}
                    className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    查看
                  </Link>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="text-sm text-red-500 transition-colors hover:text-red-700"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
