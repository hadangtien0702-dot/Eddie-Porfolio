import type { Metadata } from "next";
import { trang } from "@/data/seo";
import { caseStudies } from "@/data/casestudy";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const cs = caseStudies.find((c) => c.id === id);
  return cs ? trang(`${cs.company} Case Study | Ha Dang Tien (Eddie)`, cs.description, `/casestudy/${id}`) : { title: "Case study not found" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
