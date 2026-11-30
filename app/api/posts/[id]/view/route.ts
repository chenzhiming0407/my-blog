import { NextResponse } from "next/server";
import db from "@/lib/db";

// POST /api/posts/:id/view — 浏览量 +1（由客户端在页面真正打开后调用）
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const result = db
    .prepare("UPDATE posts SET views = views + 1 WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    return NextResponse.json(
      { success: false, error: "文章不存在" },
      { status: 404 }
    );
  }

  const post = db
    .prepare("SELECT views FROM posts WHERE id = ?")
    .get(id) as { views: number };

  return NextResponse.json({ success: true, data: { views: post.views } });
}
