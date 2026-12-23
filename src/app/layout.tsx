// ─── Root Layout ───
// Mô tả: Layout chính của toàn bộ trang portfolio
// Font: Be Vietnam Pro (heading) + Inter Display (body) + JetBrains Mono (số liệu/label)
// Giải pháp: Cả 3 font đều hỗ trợ tiếng Việt; Inter Display dùng bản WOFF2 nén nhẹ

import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import ChuyenTrang from "@/components/ui/ChuyenTrang";
import ConTro from "@/components/ui/ConTro";
import { SITE_URL, trang } from "@/data/seo";
import { contactData } from "@/data/contact";

// ─── Heading Font: Be Vietnam Pro (Google Fonts) ───
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

// ─── Mono Font: JetBrains Mono (Google Fonts) — labels, stats, overline ───
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

// ─── Local Font: Inter Display (Body) ───
const interDisplay = localFont({
  src: [
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Inter Display/InterDisplay-Black.woff2",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-inter-display",
});

// ─── Local Font: Instrument Serif (Display serif cho tiêu đề hero) ───
const instrumentSerif = localFont({
  src: [
    {
      path: "../../assets/fonts/Instrument Serif/instrument-serif-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/Instrument Serif/instrument-serif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

// ─── SEO Metadata ───
const moTa =
  "Creative production lead in Ho Chi Minh City. Performance video, paid creative and AI-assisted production: 100% of marketing leads from video, CPA down 66%.";

export const metadata: Metadata = {
  ...trang("Ha Dang Tien (Eddie) | Creative Production Team Lead", moTa, "/"),
  metadataBase: new URL(SITE_URL),
};

// Dữ liệu cho Google hiểu đây là trang của ai
const nguoi = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ha Dang Tien",
  alternateName: "Eddie",
  jobTitle: "Creative Production Team Lead",
  url: SITE_URL,
  image: `${SITE_URL}/og.jpg`,
  email: `mailto:${contactData.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Ho Chi Minh City", addressCountry: "VN" },
  knowsAbout: ["Performance video", "Creative direction", "Video editing", "AI video production", "Paid social creative"],
  sameAs: [...contactData.socials.map((x) => x.href), "https://cv-media-lead.vercel.app/"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${beVietnam.variable} ${interDisplay.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <body className="antialiased bg-[#050505] text-white overflow-x-clip min-h-screen relative" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(nguoi) }} />

        {/* ─── Global Tech Motif Background ─── */}
        <div className="no-print print:hidden fixed inset-0 pointer-events-none z-[-10]">
          <div 
            className="absolute inset-0 opacity-[0.015]" 
            style={{ 
              backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', 
              backgroundSize: '40px 40px' 
            }} 
          />
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" preserveAspectRatio="none">
             <path d="M 0 100 L 200 100 L 250 150 L 500 150" stroke="white" strokeWidth="1" fill="none" />
             <path d="M 800 0 L 800 300 L 900 400 L 900 1000" stroke="white" strokeWidth="1" fill="none" />
             <path d="M 300 600 L 400 700 L 1200 700" stroke="white" strokeWidth="1" fill="none" />
             <circle cx="200" cy="100" r="3" fill="white" />
             <circle cx="250" cy="150" r="3" fill="white" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505] opacity-50" />
        </div>

        <SmoothScroll>
          {children}
          <ChuyenTrang />
          <ConTro />
        </SmoothScroll>
      </body>
    </html>
  );
}
