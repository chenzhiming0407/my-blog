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
