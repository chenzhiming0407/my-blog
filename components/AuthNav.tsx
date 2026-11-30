import Link from "next/link";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";

// 导航栏右侧：未登录显示「登录」，已登录显示用户名和「后台管理」
export default async function AuthNav() {
  await connection();
  const user = await getCurrentUser();

  if (user) {
    return (
      <Link href="/admin" className="font-medium text-zinc-900 hover:text-zinc-600">
        {user.username} · 后台管理
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className="rounded-full border border-zinc-300 px-4 py-1.5 font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-900"
    >
      登录
    </Link>
  );
}
