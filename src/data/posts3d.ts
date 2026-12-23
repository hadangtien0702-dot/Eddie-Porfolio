// ─── 24 bài đăng dùng trong cảnh 3D khu Design ───
// Thứ tự phải khớp tools/posts/bai.cjs (ảnh ghép public/images/03-Work/posts-3d/tam-24*.webp).
// Đổi bài: sửa cả hai file rồi chạy `node tools/posts/ghep-anh.cjs`.
const D = "/images/work/social-post/";
export const posts3d: { src: string; alt: string; w: number; h: number }[] = [
  { src: "0324-e-bi-ka-hoc-dai-hoc-dua-nail-1080x1080", alt: "College savings post for nail salon families", w: 1080, h: 1080 },
  { src: "1020-ph-ka-tam-ve-giup-ban-nghi-huu", alt: "Retirement post with a train window view", w: 1080, h: 1080 },
  { src: "0424-ph-ka-tai-chinh-vung-vang", alt: "Family finance post in front of a house", w: 1080, h: 1080 },
  { src: "1024-ph-ka-phao-cuu-sinh", alt: "Life insurance post with a lifebuoy", w: 1080, h: 1080 },
  { src: "0624-ph-ka--tang-cha-3", alt: "Father's Day health post", w: 1080, h: 1080 },
  { src: "post-cancer", alt: "World Cancer Day post", w: 1080, h: 1080 },
  { src: "0824-ph-ka-bao-ve-con-ngay-tu-khi-ra-doi", alt: "Newborn protection post", w: 1080, h: 1080 },
  { src: "0324-i-ja-ka-voi-7-day", alt: "Early retirement post with a father and daughter", w: 1080, h: 1080 },
  { src: "0824-ph-ka-nguoi-dau-tu", alt: "Investor versus saver post with two ladders", w: 1080, h: 1080 },
  { src: "0724-ro-ka-ban-se-nhan", alt: "Savings table post", w: 1080, h: 1080 },
  { src: "poster-trip-5-star", alt: "Company trip poster", w: 1080, h: 1920 },
  { src: "thu-hu-chuyen-bao-hiem", alt: "Insurance myth post with a cheque", w: 1080, h: 1080 },
  { src: "0324-e-bl-ka-thoi-bau-ganh-nang-1080x1080-en", alt: "Tuition fee post in English", w: 1080, h: 1080 },
  { src: "0524-ro-ka20-ngan-khach-hang-2", alt: "Customer milestone post shaped as a heart", w: 1061, h: 1061 },
  { src: "0724-ph-ka-tich-luy-tien-nho-bao-ve", alt: "Small savings post", w: 1080, h: 1080 },
  { src: "importedphoto.750752294.032559-2", alt: "Foundation poster on a lift door", w: 1080, h: 1440 },
  { src: "tho-nail-an-tam", alt: "Nail technician insurance post", w: 1080, h: 1080 },
  { src: "gan-20-ngan-khach-hang-ngang", alt: "Customer milestone banner", w: 1080, h: 722 },
  { src: "0624-ph-ka-mung-ngay-cua-cha", alt: "Father's Day poster", w: 1000, h: 1493 },
  { src: "post-buildream", alt: "Build the future post", w: 1080, h: 1080 },
  { src: "0824-ph-ka-11-nam-nhin-lai", alt: "Eleven year anniversary post", w: 1080, h: 786 },
  { src: "hiring-member", alt: "Hiring post for a technology lead", w: 1080, h: 1080 },
  { src: "0324-e-bi-ka-thoi-bay-ganh-nang", alt: "Tuition fee banner", w: 1080, h: 565 },
  { src: "importedphoto.750752294.032559", alt: "Mission and vision poster on a lift door", w: 1080, h: 1440 },
].map((x) => ({ ...x, src: `${D}${x.src}.webp` }));
