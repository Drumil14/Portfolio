import type { Metadata } from "next";
import { OrbitCaseStudy } from "@/components/case-study/OrbitCaseStudy";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Orbit — Case Study · Drumil Mistry",
  description:
    "Orbit — an AI-powered workspace bringing collaboration, tasks, and communication into one focused environment. A product and full-stack engineering case study.",
};

export default function OrbitCaseStudyPage() {
  return (
    <>
      <GlobalNav />
      <OrbitCaseStudy />
      <SiteFooter showLinks />
    </>
  );
}
