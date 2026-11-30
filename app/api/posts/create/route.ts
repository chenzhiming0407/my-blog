import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { Post, CreatePostInput } from "@/lib/types";

// POST /api/posts/create — 创建新文章（需登录）
export async function POST(request: Request) {
  // 登录校验
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "请先登录" },
      { status: 401 }
    );
  }

  let body: CreatePostInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "请求体不是合法的 JSON" },
      { status: 400 }
    );
  }

  // 参数校验
  if (!body.title || !body.title.trim()) {
    return NextResponse.json(
      { success: false, error: "标题不能为空" },
      { status: 400 }
    );
  }
  if (!body.content || !body.content.trim()) {
    return NextResponse.json(
      { success: false, error: "内容不能为空" },
      { status: 400 }
    );
  }

  const excerpt = body.excerpt?.trim() || body.content.slice(0, 100);
  const category = body.category?.trim() || "未分类";

  const result = db
    .prepare(
      `INSERT INTO posts (title, content, excerpt, category)
       VALUES (?, ?, ?, ?)`
    )
    .run(body.title.trim(), body.content.trim(), excerpt, category);

  const newPost = db
    .prepare("SELECT * FROM posts WHERE id = ?")
    .get(result.lastInsertRowid) as Post;

  return NextResponse.json(
    { success: true, data: newPost, message: "文章创建成功" },
    { status: 201 }
  );
}
