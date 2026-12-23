import type { Metadata } from "next";
import { trang } from "@/data/seo";
import Resume from "@/components/07-Resume/Resume";

// Title riêng cho trang CV — cũng là document title khi in/lưu PDF
export const metadata: Metadata = trang(
  "Ha Dang Tien (Eddie) Resume | Creative Production Team Lead",
  "Resume of Ha Dang Tien (Eddie), Creative Production Team Lead. Video production, performance creative, and AI-assisted content pipelines.",
  "/resume"
);

export default function ResumePage() {
  return <Resume />;
}
