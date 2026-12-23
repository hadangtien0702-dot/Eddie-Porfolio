// ─── Work: Web & Forum Design ───
// Data cho trang /work/web-forum-design
// 23/12/2026: đối chiếu với 2 trang đang chạy thật. Trước đó Dream Talent bị ghi là công ty quản lý nghệ sĩ
// (thật ra là tuyển dụng), Thinksmart ghi Next.js (thật ra WordPress), ảnh minh hoạ là ảnh Unsplash.

export const webForumMeta = {
  overline: "UI/UX & Web",
  title: "Digital Platforms & Web Design",
  description:
    "Designed and built polished digital experiences for brands — from corporate websites to community-driven platforms.",
};

export interface WebProject {
  name: string;
  type: string;
  url: string;
  description: string;
  tags: string[];
  status: string;
  image: string;
  mobileImage: string;
}

export const webProjects: WebProject[] = [
  {
    name: "ThinkSmart Insurance",
    type: "Corporate Website",
    url: "https://thinksmartinsurance.com/en/home",
    description:
      "Bilingual website (EN/VI) for an insurance brand serving Vietnamese families in the US. Every page leads to one action: get a free quote.",
    tags: ["WordPress", "UI Design", "Bilingual", "Lead form"],
    status: "Live",
    image: "/images/03-Work/web-forum-design/thinksmart-desktop.webp",
    mobileImage: "/images/03-Work/web-forum-design/thinksmart-mobile.webp",
  },
  {
    name: "Dream Talent",
    type: "Recruitment Website",
    url: "https://dreamtalent.com.vn/",
    description:
      "Employer-brand website that introduces the company, its values and its open roles to young candidates in Vietnam.",
    tags: ["Web Design", "UI/UX", "Recruitment", "Brand"],
    status: "Live",
    image: "/images/03-Work/web-forum-design/dreamtalent-desktop.webp",
    mobileImage: "/images/03-Work/web-forum-design/dreamtalent-mobile.webp",
  },
];
