import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/seo";
import { caseStudies } from "@/data/casestudy";

export default function sitemap(): MetadataRoute.Sitemap {
  const trangCon = ["", "/resume", "/ai", "/work/video-editor", "/work/social-post", "/work/ai-applications", "/work/setup-and-build", "/work/web-forum-design"];
  return [...trangCon, ...caseStudies.map((c) => `/casestudy/${c.id}`)].map((p) => ({ url: SITE_URL + p }));
}
