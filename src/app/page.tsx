// ─── Page chính ───
// Mô tả: Trang chủ portfolio — import và sắp xếp các section theo narrative flow
// Thứ tự mới: Identity → Work (4 Creative Sections) → Video → Case Study → CTA → Footer

import KhuNgu from "@/components/ui/KhuNgu";
import Navigation from "@/components/00-Navigation/Navigation";
import Overview from "@/components/01-Overview/Overview";
import WorkFilms from "@/components/02-Work/WorkFilms";
import WorkVideoShowcase from "@/components/02-Work/WorkVideoShowcase";
import WorkPosts from "@/components/02-Work/WorkPosts";
import WorkAI from "@/components/02-Work/WorkAI";
import WorkSetupWebsite from "@/components/02-Work/WorkSetupWebsite";
import CaseStudy from "@/components/04-CaseStudy/CaseStudy";
import Contact from "@/components/05-Contact/Contact";
import Footer from "@/components/06-Footer/Footer";

export default function Home() {
  return (
    <main className="bg-primary text-text-primary">
      <Navigation />
      <KhuNgu />
      {/* Hero + Video nằm chung một khối: hero đứng lại (sticky) cho tới hết khối này,
          phần Video trượt lên phủ qua. Chi tiết: components/01-Overview/Overview.tsx */}
      <div className="relative">
        {/* Overview: Tôi là ai */}
        <Overview />

        {/* Films: Promer + motion study, rạp phim cong (components/02-Work/WorkFilms.tsx) */}
        <WorkFilms />

        {/* Work: video showcase mẫu 9 (components/02-Work/WorkVideoShowcase.tsx) */}
        <WorkVideoShowcase />
      </div>
      {/* Design: cảnh 3D bằng các bài đăng (components/02-Work/WorkPosts.tsx) */}
      <WorkPosts />
      <WorkAI />
      <WorkSetupWebsite />

      {/* Case Study: Chứng minh bằng case thực tế */}
      <CaseStudy />

      {/* Contact: Liên hệ ngay */}
      <Contact />
      {/* Footer */}
      <Footer />
    </main>
  );
}
