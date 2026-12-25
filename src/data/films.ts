// ─── Films: khu rạp phim ngay sau hero ───
// Promer: chỉ dùng phim ĐÃ ĐĂNG CÔNG KHAI trên youtube.com/@PromerAIOfficial (kiểm 23/12/2026). Thêm phim mới phải kiểm lại.
// agent: bài dựng lại để luyện nghề (Production/Promer2/Highend Video/Elevent labs copy), luôn ghi rõ "motion study".
// File: /videos/films/<id>.mp4 (trọn phim, có tiếng) · <id>-loop.mp4 (đoạn lặp, câm) · <id>.webp (ảnh bìa)
// Thứ tự: tường phim khép vòng, phim CUỐI đứng cạnh phim đầu ở cảnh mở màn (ba phim kín màn hình), nên phim cuối phải là phim nền tối

// ngang: phim 16:9 (thẻ trên tường vẫn dọc, honda-loop.mp4 cắt riêng cho khung dọc) · full: link bản đầy đủ, hiện thành nút

export type Film = { id: string; word: string; tag: string; title: string; ngang?: boolean; full?: { href: string; label: string } };

export const films: Film[] = [
  { id: "honda", word: "HONDA", tag: "Documentary · 20 min", title: "Each time Honda nearly went under, it bet bigger", ngang: true, full: { href: "https://drive.google.com/drive/folders/1p2dbX5hZQiRXmD_58UxhfZalHSoV3B7p", label: "Full film, 20 min" } },
  { id: "perfume", word: "PERFUME", tag: "Promer · Product film", title: "One phone photo becomes three ads" },
  { id: "agent", word: "AGENT", tag: "Motion study · After Effects", title: "Rebuilt shot by shot after an ElevenLabs product film" },
  { id: "sneaker", word: "SNEAKER", tag: "Promer · Product film", title: "Same shoe, three ways to sell it" },
  { id: "ring", word: "RING", tag: "Promer · Product story", title: "The ring that waited in a pocket for months" },
  { id: "socks", word: "SOCKS", tag: "Promer · Black Friday film", title: "Every store shouts 20% off. Then what?" },
  { id: "coffee", word: "COFFEE", tag: "Promer · Black Friday film", title: "Three Black Friday ads from one bag of coffee" },
];
