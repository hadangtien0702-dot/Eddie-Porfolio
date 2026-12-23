// ─── Films: khu rạp phim ngay sau hero ───
// Promer: chỉ dùng phim ĐÃ ĐĂNG CÔNG KHAI trên youtube.com/@PromerAIOfficial (kiểm 23/12/2026). Thêm phim mới phải kiểm lại.
// agent: bài dựng lại để luyện nghề (Production/Promer2/Highend Video/Elevent labs copy), luôn ghi rõ "motion study".
// File: /videos/films/<id>.mp4 (trọn phim, có tiếng) · <id>-loop.mp4 (đoạn lặp, câm) · <id>.webp (ảnh bìa)
// nen = màu cả màn hình khi phim đứng giữa · chu = màu chữ khổng lồ phía sau

export type Film = { id: string; word: string; tag: string; title: string; nen: string; chu: string };

export const films: Film[] = [
  { id: "perfume", word: "PERFUME", tag: "Promer · Product film", title: "One phone photo becomes three ads", nen: "#331049", chu: "#8e4bd1" },
  { id: "agent", word: "AGENT", tag: "Motion study · After Effects", title: "Rebuilt shot by shot after an ElevenLabs product film", nen: "#03232c", chu: "#0f8197" },
  { id: "sneaker", word: "SNEAKER", tag: "Promer · Product film", title: "Same shoe, three ways to sell it", nen: "#a83412", chu: "#ff8453" },
  { id: "coffee", word: "COFFEE", tag: "Promer · Black Friday film", title: "Three Black Friday ads from one bag of coffee", nen: "#33180a", chu: "#a85c2b" },
  { id: "ring", word: "RING", tag: "Promer · Product story", title: "The ring that waited in a pocket for months", nen: "#523414", chu: "#d8a257" },
  { id: "socks", word: "SOCKS", tag: "Promer · Black Friday film", title: "Every store shouts 20% off. Then what?", nen: "#64110d", chu: "#e2473b" },
];
