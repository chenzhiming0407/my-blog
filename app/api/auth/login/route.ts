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
  const password = body.password || "";

  if (!username || !password) {
    return NextResponse.json({ success: false, error: "用户名和密码不能为空" }, { status: 400 });
  }

  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as UserRow | undefined;
  if (!user) {
    return NextResponse.json({ success: false, error: "用户名或密码错误" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return NextResponse.json({ success: false, error: "用户名或密码错误" }, { status: 401 });
  }

  const token = await createToken(user.id, user.username);
  await setSessionCookie(token);

  return NextResponse.json({
    success: true,
    data: { id: user.id, username: user.username },
    message: "登录成功",
  });
}
