import { NextResponse } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

// GET /api/posts/:id — 获取文章详情（纯读，浏览量由 /view 接口单独计数）
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as
    | Post
    | undefined;

  if (!post) {
    return NextResponse.json(
      { success: false, error: "文章不存在" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: post });
}
