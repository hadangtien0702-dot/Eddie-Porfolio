# PROJECT PROGRESS — Eddie Portfolio V3

## 25/12/2026 20:19 · Thêm phim tài liệu Honda vào khu Films

- Anh cần đưa vào để nộp đơn hôm nay. Phim mới đứng ĐẦU tường phim (`films.ts`): thẻ dọc `honda-loop.mp4` cắt từ 6 cảnh của phim, bấm xem thì mở `honda.mp4` (showcase 34 giây, 1920x1080, 24,4 MB).
- `ReelModal` nhận thêm `ngang` (phim 16:9) và `full` (nút link tới bản đầy đủ). Có `full` thì thanh dưới cũng hiện nút đó, từ màn 1024 px trở lên.
- Sửa kèm: ô chữ tên phim cao thêm vì dòng thứ hai bị cắt chân chữ; thanh chấm trên điện thoại thu gọn vì phim thứ bảy đẩy nút "Watch with sound" lấn mép 16 px.
- Đo trên bản build: 1440, 1366, 390 px: 0 lỗi, không tràn, phim dọc cũ vẫn mở khung cũ. Lăn chuột thật 95 nấc: đủ 7 phim theo thứ tự, vào khu showcase bình thường. Chưa thử điện thoại thật.
- Đoạn lặp và ảnh bìa cắt lệch trái 73 px để không dính mẩu chú thích của phim. Phim gốc: `D:/Production/youtube-plan`.

## 24/12/2026 14:16 · Video Animation có storyboard bên trái

- Theo góp ý của anh: 36 giây đầu của `agent-ui-breakdown.mp4` có storyboard 15 cảnh bên trái phim (ô đang chạy sáng lên), bỏ dòng "Motion study". Link giữ nguyên.

## 24/12/2026 13:56 · Thêm video Animation cho hồ sơ xin việc

- Anh cần link để gửi nhà tuyển dụng: thêm `public/videos/films/agent-ui-breakdown.mp4` (1920x1080, 1 phút 48, 29,8 MB).
- Chỉ là link riêng, không gắn vào trang nào, không khai trong `films.ts`. Không đổi mã nguồn.

## 24/12/2026 10:25 · A.I Flow: chữ Claude và HeyGen nằm sát nút

- **Lỗi:** chữ hai bên cách nút 81 px (chữ ElevenLabs chỉ 21 px), lệch lên 61 px và đè viền ống. Gốc: toạ độ chữ gõ tay, không bám theo trạm.
- **Đã sửa:** chữ tính vị trí từ chính trạm của bi (`choNhan` trong `WorkAI.tsx`, phía đặt chữ ở `phia` trong `aiPath.ts`). Hai trạm bên dời xuống đoạn ống thẳng để chữ không đụng tiêu đề. Bản điện thoại cũng chỉnh như vậy.
- **Kèm theo:** chữ nhãn lớn theo màn hình (tối đa 25 px thay vì 18), tiêu đề hạ 1%, chữ trong thẻ kịch bản co lại trên điện thoại nhỏ để câu dài không phủ lên chữ "Claude".
- **Đo ở 1440x900:** chữ cách nút 31, 23, 31 px, cách tiêu đề ít nhất 20 px. 12 cỡ màn từ 360 tới 3440: không chữ nào tràn màn. Giảm chuyển động: 0 lỗi. Card Intel 2560x1440: khu này 58 hình/giây.
- **Còn lại:** điện thoại rộng 320 px gặp câu kịch bản dài nhất thì thẻ trắng còn chạm chữ 3 px.

## 23/12/2026 17:01 · Sửa lag khi cuộn, quả cầu Design hết lặp và có ảnh AiO Studio

- **Vì sao hôm trước không thấy lag:** đo trên card RTX 3060 ở màn 1440x900. Đo lại trên card Intel UHD 770 ở 2560x1440 thì khu Films còn 19 hình/giây, khu showreel 16, Design 36.
- **Nguyên nhân:** mọi khu cùng thức một lúc (71 lớp hình, bằng 88 màn hình); chép hình từ video ra canvas nền bắt trang dừng chờ; ngọn lửa trên kính, viền đỏ menu, nền mờ phải tính lại mỗi khung hình dù không ai thấy; cuộn được làm mượt hai lần chồng nhau.
- **Đã sửa:**
  - `ui/KhuNgu.tsx`: đặt `data-ngu` lên khung trong section, khu ở xa màn hình thì ngủ (`content-visibility: hidden`). Khu mới phải có `data-ngu`.
  - `lib/suc.ts`: ba mức sức máy (0 đủ, 1 nhẹ, 2 rất nhẹ), đoán lúc mở trang rồi đo khi cuộn, rớt hình thì tự hạ. Thử tay: `?muc=0|1|2`. Mức 1 trở lên dùng cuộn thẳng của trình duyệt.
  - Films: ánh sáng phòng vẽ từ ảnh bìa, một tấm 128x80, chỉ vẽ lúc đổi phim. Đừng chép từ video.
  - Cuộn theo tay: dùng `theoTay()`, đừng đặt `scrub` bằng số.
  - Cảnh 3D tự hạ độ nét khi vẽ không kịp (`doNhip`).
- **Quả cầu:** 36 tấm (20 bài đăng, 16 tấm AiO Studio ở `public/images/work/aio/`), mỗi tấm 3 bản xếp xa nhau; ô xếp theo hàng vĩ tuyến nên góc ô không cắt lẹm nhau.
- **Đo sau khi sửa, cùng card Intel 2560x1440:** Films 59, showreel 60, Design 60 hình/giây. Màn 5120x2160: thấp nhất 48 (khu Studio). Máy giả lập không có card: thấp nhất 57. Điện thoại giả lập CPU chậm 6 lần: thấp nhất 44 (khu showreel). Lăn một nấc: trang tới 90% quãng sau 216 ms (trước 384), hình đứng hẳn sau 616 ms (trước 1.234).
- **Kiểm:** 33/33 lượt trang, phim, nút, chuyển trang, mở 7 ảnh ở hai mức đều đạt. Lint 35 lỗi có từ trước. Chưa thử điện thoại thật và laptop yếu thật.

## 23/12/2026 14:54 · Bỏ hết chữ văng và nền phẳng ở nửa sau trang chủ

- **Luật từ nay:** tiêu đề chỉ hiện theo TỪ (SplitText `type: "words", mask: "words"`) hoặc theo KHỐI. Không tách từng chữ cho xoay, rơi, bay. Nền không để một màu phẳng.
- **Studio** (`WorkSetupWebsite.tsx`): biến `--sang` quét ánh sáng qua cả khối chữ, mỗi đèn bật thì sáng thêm một đoạn. Ra: cả khối chữ lướt qua ống kính và nhoè dần.
- **UI/UX:** cửa sổ web trồi lên từ chiều sâu, ra thì lùi và tối dần sau cánh cửa. Nền là hai ảnh nhỏ làm nhoè từ chính hai trang web (`ux-nen-1/2.webp`).
- **Cửa Thinksmart** (`CaseStudy.tsx`): nền là tường 24 bài đăng đổi sang tông cam (`anh-nen-cam.webp`), sáng giữa, tối bốn góc. Chữ phụ đổi sang trắng. Dựng lại ba ảnh nền: `node tools/case/nen-anh.cjs`.
- **Cùng kiểu, sửa luôn:** chữ A.I Flow bị xoá bằng vệt sáng thay vì hút từng chữ, Contact hiện từng từ, màn chuyển trang và vòng tròn cam có sắc độ.
- **Điện thoại:** sách từng đè lên dòng chú thích và tên công ty; đã thu hẹp vùng đặt sách, thêm lớp tối sau chữ.
- **Tương phản chữ trắng ở cửa Thinksmart** (đo trên điểm nền sáng nhất): thấp nhất 4,9:1 ở 390 px, 5,6:1 ở 1440 px.
- **Đo trên bản build:** nửa sau trang, máy tính 1.320 khung, khổ 390 px với CPU chậm 4 lần 2.283 khung: 0 khung chậm. 33/33 lượt (11 trang x 3 khổ) đạt. Giảm chuyển động: 0 lỗi. Chuyển trang đạt. Lint 35 lỗi có từ trước. Chưa thử điện thoại thật.

## 23/12/2026 14:32 · Khu Films: bỏ chữ nổ tung và nền màu phẳng

- **Cảnh mở mới** (`02-Work/WorkFilms.tsx`, mốc ở `T`): khe hình tấm kính mở giữa màn cam → ba phim kín màn hình, tựa "Made to stop the scroll" hiện từng từ → máy quay lùi về tường phim cong. Bỏ hẳn chữ văng và nền một màu.
- **Ánh sáng phòng:** phim đang chiếu được chép xuống canvas 48x30, phóng to và làm nhoè. Chép đè mỏng (14%) mỗi 4 khung nên màu chuyển êm khi đổi phim.
- **Tường phim khép vòng** (`vong()`): phim cuối đứng cạnh phim đầu. Phim cuối trong `films.ts` phải là phim nền tối vì nó có mặt ở cảnh mở.
- **Vị trí:** khi hero ghim, khối đệm ở `Overview.tsx` có `margin-bottom: -100svh` nên khu Films nằm sẵn đè lên hero. Vì vậy khu này để `pointer-events: none`, chỉ sân khấu bắt chuột; thiếu luật đó thì nút "Watch My Reel" bị chặn ở màn 1366x768.
- **Đo trên bản build:** máy tính 1.201 khung, khổ 390 px với CPU chậm 4 lần 1.273 khung: 0 khung chậm. Lớp hạt nhiễu không được dùng mix-blend (điện thoại giật). Bấm phim, đóng phim, chấm chọn phim đạt ở 1366 và 390 px. Nút trên hero bấm được ở 5 cỡ màn.

## 23/12/2026 14:20 · Nâng chuyển động lần 2: cảnh 3D, hai cánh cửa, chuyển trang, lao vào kính

- **Design** (`02-Work/WorkPosts.tsx`, bộ vẽ `posts/scene.ts`): WebGL2 thuần, không thư viện. 24 bài đăng thật thành 144 ô lớn (điện thoại 84), tách ra 2.400 ô (điện thoại 1.000) để ghép chân dung. Thế: bay → tường → cầu → hầm → chân dung → đốm lửa; mốc ở `MOC`. Đổi bài: sửa `src/data/posts3d.ts` + `tools/posts/bai.cjs` rồi chạy `node tools/posts/ghep-anh.cjs`. `WorkSocial.tsx` cũ còn nguyên nhưng trang chủ thôi dùng.
- **Case Study** (`04-CaseStudy/CaseStudy.tsx`): hai cánh cửa, mốc ở `T`. Contact kéo lên 100svh nằm sẵn phía sau nên phải cao ít nhất một màn.
- **Mở đầu** (`Overview.tsx`, `HeroRibbon.tsx`): cuộn thì lao vào kính "VIDEO STRATEGIST"; quãng cuộn do khối đệm `DEM` tạo ra. Người và ruy băng phải nghiêng chung một khối.
- **Chuyển trang** (`ui/ChuyenTrang.tsx`): bắt mọi link nội bộ; về trang chủ thì quay lại đúng khu (bảng `VE`). Thêm trang mới thì thêm tên vào `TEN` và `VE`. Nút dùng mã thì gọi `diTrang()`, đừng `router.push`.
- **Con trỏ** (`ui/ConTro.tsx`): đặt `data-tro="Play"` lên phần tử; nền cam thêm `data-tro-nen="cam"`.
- **Lỗi gốc đã sửa:** `body` có `overflow-x: hidden`, lúc khoá cuộn (`lenis.stop()` đặt overflow lên `html`) thì `body` thành khung cuộn riêng và mọi khu `sticky` rớt khỏi chỗ. Đổi sang `overflow-x: clip`. Đừng đổi lại.
- **Sửa kèm:** "PLATFORMS" gãy chữ từ màn 1536 trở lên; menu chật ở máy tính bảng (menu gọn nay dùng tới dưới 1024 px).
- **Đo trên bản build:** máy tính 3.121 khung, 0 khung chậm. Khổ 390 px, CPU làm chậm 4 lần: 5.149 khung, 4 khung chậm, chậm nhất 83 ms. 33/33 lượt (11 trang x 3 khổ) đạt. Giảm chuyển động: 0 lỗi. Chưa thử điện thoại thật.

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
