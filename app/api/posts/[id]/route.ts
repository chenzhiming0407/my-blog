import { NextResponse } from "next/server";
import db from "@/lib/db";
import type { Post } from "@/lib/types";

// GET /api/posts/:id — 获取文章详情，同时浏览量 +1
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 先检查文章是否存在并自增浏览量
  const result = db
    .prepare("UPDATE posts SET views = views + 1 WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    return NextResponse.json(
      { success: false, error: "文章不存在" },
      { status: 404 }
    );
  }

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as Post;
  return NextResponse.json({ success: true, data: post });
}
