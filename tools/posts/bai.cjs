// 36 tấm dùng trong cảnh 3D khu Design: 20 bài đăng (Thinksmart, Dream Talent) xen kẽ 16 tấm làm cho AiO Studio.
// Thứ tự phải khớp src/data/posts3d.ts. Bỏ các bài gần giống nhau, bài quá dài, quá dẹt, và ảnh có tên khách hàng.
// kieu "lot": ảnh dọc đặt trọn trong ô vuông, hai bên lót bằng chính nó làm nhoè (cat = phần chiều cao giữ lại). Còn lại cắt vuông ở giữa.
const S = "social-post/", A = "aio/", lot = (f, tu = 0, den = 1) => ({ f: A + f + ".webp", kieu: "lot", cat: [tu, den] }), a = (f, vi) => ({ f: A + f + ".webp", vi }), s = (f, vi) => ({ f: S + f + ".webp", vi });
exports.BAI = [
  s("0324-e-bi-ka-hoc-dai-hoc-dua-nail-1080x1080"), lot("stay-on-top", 0, 0.96), s("1020-ph-ka-tam-ve-giup-ban-nghi-huu"), a("keep-it-on-top", 0.62), s("0624-ph-ka--tang-cha-3"), lot("missing", 0, 0.86), s("1024-ph-ka-phao-cuu-sinh"),
  a("welcome"), s("0424-ph-ka-tai-chinh-vung-vang"), lot("send-it", 0, 0.96), s("0824-ph-ka-nguoi-dau-tu"), lot("go-long", 0, 0.96), s("0324-i-ja-ka-voi-7-day"), a("onto-the-timeline", 0.62),
  lot("find-it", 0, 0.98), s("poster-trip-5-star", 0.06), lot("catch-the-motion", 0, 0.96), s("thu-hu-chuyen-bao-hiem"), a("logo"), s("0824-ph-ka-bao-ve-con-ngay-tu-khi-ra-doi"), s("0724-ph-ka-tich-luy-tien-nho-bao-ve"),
  s("post-cancer"), lot("keep-it-rolling", 0, 0.96), s("0324-e-bl-ka-thoi-bau-ganh-nang-1080x1080-en"), lot("every-screenshot-falls", 0.04, 0.9), s("0524-ro-ka20-ngan-khach-hang-2"), a("idea-tray"), s("tho-nail-an-tam"),
  s("0624-ph-ka-mung-ngay-cua-cha", 0.02), s("hiring-member"), lot("point-it-out", 0, 0.96), s("post-buildream"), lot("name-that-color", 0, 0.96), s("0824-ph-ka-11-nam-nhin-lai"), a("capture-frame"), s("0724-ro-ka-ban-se-nhan"),
];
