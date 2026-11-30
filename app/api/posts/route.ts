import { NextResponse } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

// GET /api/posts — 获取文章列表
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  let posts: Post[];
  if (category) {
    const stmt = db.prepare("SELECT * FROM posts WHERE category = ? ORDER BY created_at DESC");
    posts = stmt.all(category) as Post[];
  } else {
    const stmt = db.prepare("SELECT * FROM posts ORDER BY created_at DESC");
    posts = stmt.all() as Post[];
  }

  return NextResponse.json({ success: true, data: posts, count: posts.length });
}
