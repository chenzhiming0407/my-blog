import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { Post } from "@/lib/types";

// PUT /api/posts/:id/update — 更新文章（需登录）
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "请先登录" },
      { status: 401 }
    );
  }

  const { id } = await params;

  const existing = db.prepare("SELECT id FROM posts WHERE id = ?").get(id);
  if (!existing) {
    return NextResponse.json(
      { success: false, error: "文章不存在" },
      { status: 404 }
    );
  }

  let body: { title?: string; content?: string; excerpt?: string; category?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "请求体不是合法的 JSON" },
      { status: 400 }
    );
  }

  if (!body.title?.trim()) {
    return NextResponse.json(
      { success: false, error: "标题不能为空" },
      { status: 400 }
    );
  }
  if (!body.content?.trim()) {
    return NextResponse.json(
      { success: false, error: "内容不能为空" },
      { status: 400 }
    );
  }

  const excerpt = body.excerpt?.trim() || body.content.trim().slice(0, 100);
  const category = body.category?.trim() || "未分类";

  db.prepare(
    `UPDATE posts
     SET title = ?, content = ?, excerpt = ?, category = ?, updated_at = datetime('now', 'localtime')
     WHERE id = ?`
  ).run(body.title.trim(), body.content.trim(), excerpt, category, id);

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as Post;
  return NextResponse.json({ success: true, data: post, message: "文章已更新" });
}
