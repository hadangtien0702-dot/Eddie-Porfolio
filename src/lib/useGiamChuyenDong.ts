"use client";

import { useSyncExternalStore } from "react";

const HOI = "(prefers-reduced-motion: reduce)";
const nghe = (f: () => void) => {
  const m = window.matchMedia(HOI);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

/** Người dùng có bật "giảm chuyển động" không. Lần vẽ đầu luôn là false như máy chủ, nên không lệch HTML (lỗi React 418). */
export function useGiamChuyenDong() {
  return useSyncExternalStore(nghe, () => window.matchMedia(HOI).matches, () => false);
}
