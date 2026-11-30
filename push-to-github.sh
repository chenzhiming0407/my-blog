#!/usr/bin/env bash
# 一键创建 GitHub 公开仓库并推送代码
# 用法: GITHUB_TOKEN=你的token bash push-to-github.sh [仓库名]
set -e

TOKEN="${GITHUB_TOKEN}"
REPO_NAME="${1:-my-blog}"

if [ -z "$TOKEN" ]; then
  echo "错误: 请先设置 GITHUB_TOKEN 环境变量"
  echo "用法: GITHUB_TOKEN=xxx bash push-to-github.sh [仓库名]"
  exit 1
fi

echo "=== 1. 获取当前 GitHub 用户名 ==="
USER_RESP=$(curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" https://api.github.com/user)
USERNAME=$(echo "$USER_RESP" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{process.stdout.write(JSON.parse(s).login||'')}catch(e){process.stdout.write('')}})")
if [ -z "$USERNAME" ]; then
  echo "获取用户名失败，响应: $USER_RESP"
  exit 1
fi
echo "用户名: $USERNAME"

echo "=== 2. 创建公开仓库 $REPO_NAME ==="
CREATE_RESP=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"$REPO_NAME\",\"description\":\"全栈个人博客 - Next.js 16 + SQLite + JWT + Markdown\",\"private\":false,\"auto_init\":false}")
REPO_URL=$(echo "$CREATE_RESP" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const j=JSON.parse(s);process.stdout.write(j.clone_url||j.message||'')}catch(e){process.stdout.write('parse error')}})")
echo "仓库地址: $REPO_URL"
if [[ "$REPO_URL" == *"already exists"* ]] || [[ "$REPO_URL" == *"422"* ]]; then
  echo "仓库已存在，将直接推送到现有仓库"
  REPO_URL="https://github.com/$USERNAME/$REPO_NAME.git"
elif [[ "$REPO_URL" != https://* ]]; then
  echo "创建仓库失败: $REPO_URL"
  exit 1
fi

echo "=== 3. 配置 git 并推送 ==="
git config user.name "$USERNAME"
git config user.email "$USERNAME@users.noreply.github.com"
git remote remove origin 2>/dev/null || true
# token 只临时嵌在 URL 里用于本次推送，推完立刻换回干净 URL，避免凭据落盘
git remote add origin "https://$USERNAME:$TOKEN@github.com/$USERNAME/$REPO_NAME.git"
git branch -M main
git push -u origin main
git remote set-url origin "https://github.com/$USERNAME/$REPO_NAME.git"

echo "=== 完成 ==="
echo "仓库链接: https://github.com/$USERNAME/$REPO_NAME"
echo "已认证的远程地址已还原为不含 token 的形式"
