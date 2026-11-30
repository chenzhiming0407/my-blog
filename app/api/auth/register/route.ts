import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { createToken, setSessionCookie } from "@/lib/auth";
import type { UserRow } from "@/lib/types";

export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求格式错误" }, { status: 400 });
  }

  const username = body.username?.trim();
  const password = body.password;

  if (!username || username.length < 3) {
    return NextResponse.json({ success: false, error: "用户名至少 3 个字符" }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ success: false, error: "密码至少 6 个字符" }, { status: 400 });
  }

  // 检查用户名是否已存在
  const exists = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (exists) {
    return NextResponse.json({ success: false, error: "用户名已存在" }, { status: 409 });
  }

  // 密码加密（10 轮 salt）
  const hash = await bcrypt.hash(password, 10);
  const result = db
    .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
    .run(username, hash);

  const user = db.prepare("SELECT id, username FROM users WHERE id = ?").get(result.lastInsertRowid) as UserRow;
  const token = await createToken(user.id, user.username);
  await setSessionCookie(token);

  return NextResponse.json(
    { success: true, data: { id: user.id, username: user.username }, message: "注册成功" },
    { status: 201 }
  );
}
