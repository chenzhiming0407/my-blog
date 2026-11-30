"use client";

import { useEffect, useRef, useState } from "react";

// 客户端浏览量计数器：页面真实渲染后才请求，避免 Link 预取导致虚增
export default function ViewTracker({
  id,
  initialViews,
}: {
  id: number;
  initialViews: number;
}) {
  const [views, setViews] = useState(initialViews);
  const counted = useRef(false);

  useEffect(() => {
    // React 严格模式下 effect 会执行两次，用 ref 防止重复计数
    if (counted.current) return;
    counted.current = true;

    fetch(`/api/posts/${id}/view`, { method: "POST" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setViews(data.data.views);
      })
      .catch(() => {});
  }, [id]);

  return <span>👁 {views} 次浏览</span>;
}
