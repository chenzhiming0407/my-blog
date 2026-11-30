// 文章类型定义
export interface Post {
  id: number;
  title: string;
  content: string;
  excerpt: string | null;
  category: string;
  views: number;
  created_at: string;
  updated_at: string;
}

// 创建文章的请求体
export interface CreatePostInput {
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
}

// 用户（不含密码）
export interface User {
  id: number;
  username: string;
  created_at: string;
}

// 数据库中的用户（含密码哈希，仅内部使用）
export interface UserRow extends User {
  password_hash: string;
}
