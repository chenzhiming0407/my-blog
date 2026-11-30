import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// DELETE /api/posts/:id/delete — 删除文章（需登录）
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const result = db.prepare("DELETE FROM posts WHERE id = ?").run(id);

  if (result.changes === 0) {
    return NextResponse.json({ success: false, error: "文章不存在" }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: "文章已删除" });
}
