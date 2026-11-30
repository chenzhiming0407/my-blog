"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "操作失败");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">
        {mode === "login" ? "登录" : "注册"}
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        {mode === "login" ? "登录后可以管理文章" : "创建一个账号开始写作"}
      </p>

      {/* 切换登录/注册 */}
      <div className="mt-8 flex gap-2 border-b border-zinc-200">
        <button
          type="button"
          onClick={() => { setMode("login"); setError(""); }}
          className={`px-4 py-2 text-sm ${mode === "login" ? "border-b-2 border-zinc-900 font-medium" : "text-zinc-500"}`}
        >
          登录
        </button>
        <button
          type="button"
          onClick={() => { setMode("register"); setError(""); }}
          className={`px-4 py-2 text-sm ${mode === "register" ? "border-b-2 border-zinc-900 font-medium" : "text-zinc-500"}`}
        >
          注册
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-700">用户名</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 outline-none focus:border-zinc-900"
            placeholder="至少 3 个字符"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700">密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 outline-none focus:border-zinc-900"
            placeholder="至少 6 个字符"
            required
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-zinc-900 px-4 py-3 text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
        >
          {loading ? "请稍候..." : mode === "login" ? "登录" : "注册"}
        </button>
      </form>
    </div>
  );
}
