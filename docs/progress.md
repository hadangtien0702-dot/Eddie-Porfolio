# PROJECT PROGRESS — Eddie Portfolio V3

## 23/12/2026 · Làm lại nửa đầu trang chủ, sửa SEO, nén media

- **Khu Films mới** (`02-Work/WorkFilms.tsx`, dữ liệu `src/data/films.ts`): 6 phim ngay sau hero, bấm vào xem có tiếng. Phim Promer chỉ lấy bản đã đăng công khai trên @PromerAIOfficial; phim Agent là bài luyện dựng lại, luôn ghi "Motion study". Thêm phim thì kiểm lại hai điều này.
- **A.I Flow** (`WorkAI.tsx`, đường ống `aiPath.ts`, vẽ lại bằng `tools/ai-flow/ve-ong.cjs`), **Studio + UI/UX** (`WorkSetupWebsite.tsx`), **Contact**: vào và ra khu nào cũng có chuyển động. Cài thêm GSAP 3.15.1 và @gsap/react.
- **Cách ghim khu:** CSS `position: sticky`, KHÔNG dùng pin của GSAP. Mọi chỗ gọi GSAP đi qua `src/lib/gsap.ts`; nhảy tới khu dùng `toiKhu` và `data-den` để dừng ở khung đã diễn xong.
- **Giảm chuyển động:** `useGiamChuyenDong` + đổi `key` để dựng lại cây. Dùng hook của framer-motion thẳng thì lỗi React #418.
- **Case study:** ảnh `*.web.webp`, phim nén lại. Mở trang Dream Talent: 193,1 MB → 7,5 MB. File gốc nặng vẫn còn nguyên.
- **SEO:** `src/data/seo.ts`, metadata từng trang, `robots.ts`, `sitemap.ts`, `og.jpg`. Mỗi trang đúng một h1.
- **Số liệu:** đồng bộ trang chủ và trang con với CV.
- **Đo:** 11 trang x 3 khổ = 33/33 lượt không tràn ngang, không ảnh vỡ, không lỗi console. Build sạch. Cuộn cả trang chủ ở khổ 390 px trên bản build: 2.820 khung, trung vị 16,7 ms, 1 khung chậm (50 ms, khu A.I Flow). Chưa thử điện thoại thật.

## ✅ Hoàn Thành (Completed)

### Core UI & Framework
- [x] Khởi tạo Next.js 16 + Tailwind CSS 4.
- [x] Thiết lập hệ thống Font (Clash Display & Inter).
- [x] Xây dựng Narrative Flow cho trang chủ.

### Case Study: Thinksmart Insurance (Premium Redesign)
- [x] Refactor `ProductLineShowcase` sang cinematic style (hover reveal).
- [x] Chuẩn hoá Vertical Rhythm (spacing py-16).
- [x] Tối ưu Typography (Header leading, Body spacing).
- [x] Fix lỗi text clipping trong `VerticalCutReveal`.

### Media & Asset Optimization
- [x] Chuyển đổi toàn bộ ảnh sang định dạng `.webp`.
- [x] Thiết lập "Source of Truth" tại thư mục `Image` gốc.
- [x] Tạo Junction link kết nối `public/images` với root folder.
- [x] Tự động hoá cập nhật đường dẫn ảnh trong `casestudy.ts`.

### Case Study: Dream Talent & Content Sync
- [x] Đồng bộ hóa toàn bộ Content từ `docs/content-outline.md` vào data.
- [x] Khôi phục thiết kế UI nguyên bản (Centered layout) theo yêu cầu người dùng.
- [x] Tối ưu hóa Spacing và Typography toàn bộ Portfolio (py-16 rhythm).
- [x] Sửa lỗi hiển thị tài nguyên cục bộ (Local Assets) và nén không gian dư thừa.
- [x] Dọn dẹp và tối ưu hóa hệ thống tài liệu `docs/` (Removing outdated files).

### Portfolio Sub-pages & Assets (May 04)
- [x] Redesign "Digital Platforms & Web Design" sang High-End Editorial style.
- [x] Tích hợp content trực tiếp vào Browser Mockup (Glassmorphism overlay).
- [x] Cập nhật Cover Asset cho Setup & Build và Web Design (Nén WebP).
- [x] Xây dựng "Social Media Archive" với Infinite Draggable Canvas (28+ images).
- [x] Refactor "Setup and Build" Gallery thành Interactive Canvas (30+ images).
- [x] Tối ưu Spacing (Vertical Rhythm) toàn bộ các trang Work con (py-16/py-24).

## ✅ Hoàn Thành (Completed)

### Cinematic & Technical Enhancements (May 05)
- [x] Chuyển đổi Archive Gallery (Setup & Build) sang Cinematic 3D HUD Space.
- [x] Tích hợp hiệu ứng 3D Tilt vật lý và vạch quét dữ liệu (Data Scanner).
- [x] Tối ưu hóa Spacing (Tightening layout) cho toàn bộ trang Setup & Build.
- [x] Sửa lỗi đồng bộ dữ liệu ảnh (IMG_9513 fallback to Main.webp).
- [x] Chuẩn hóa hệ thống âm thanh phản hồi UI (UI Audio Feedback).

### Viral Performance & Social Showcase (May 07)
- [x] Xây dựng "Native MP4 Player" cao cấp với hiệu ứng Philips Hue Ambilight.
- [x] Tích hợp 3D Interaction cho iPhone Mockup (Tilt, Dynamic Island).
- [x] Đồng bộ hóa Border Sweep Radar với trạng thái Play/Pause của video.
- [x] Tự động hóa Thumbnail generation và import 17 video thực tế.
- [x] Nâng cấp Social Grid sang Masonry chuẩn Premium với 3D lift & stats reveal.

## 🚧 Đang Thực Hiện (In Progress)
- [ ] Tinh chỉnh Showreel video chính thức.
- [ ] Kiểm tra SEO và Accessibility cuối cùng.
- [ ] Kiểm tra hiển thị Responsive cho hệ thống Interactive Canvas trên Mobile.

## 📅 Log Cập Nhật Gần Nhất
- **2026-05-07**: Hoàn thiện Viral Performance Showcase với hệ thống Native Player, hiệu ứng Ambilight và Grid Masonry cao cấp. Tự động hóa asset video/thumbnail cho 17 mục nội dung thực tế.
