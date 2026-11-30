import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AuthNav from "@/components/AuthNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "我的技术博客",
  description: "记录学习与开发的点点滴滴",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900">
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              我的技术博客
            </Link>
            <nav className="flex items-center gap-5 text-sm text-zinc-500">
              <Link href="/" className="hover:text-zinc-900">
                文章
              </Link>
              <Suspense fallback={<span className="text-zinc-400">...</span>}>
                <AuthNav />
              </Suspense>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-200 bg-white py-6 text-center text-sm text-zinc-400">
          © {new Date().getFullYear()} 我的技术博客
        </footer>
      </body>
    </html>
  );
}
