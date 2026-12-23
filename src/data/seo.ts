// ─── SEO dùng chung ───
// Đổi tên miền (ví dụ hadangtien.com) thì chỉ sửa SITE_URL.
import type { Metadata } from "next";

export const SITE_URL = "https://hadangtien.vercel.app";
export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Ha Dang Tien (Eddie), Creative Production Team Lead" };

// Mỗi trang con: tiêu đề + mô tả + ảnh xem trước khi gửi link qua Zalo, LinkedIn, Messenger
export function trang(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Ha Dang Tien (Eddie)", type: "website", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
