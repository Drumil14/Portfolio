import type { Metadata } from "next";
import { ApplyFlowCaseStudy } from "@/components/case-study/ApplyFlowCaseStudy";
import { SiteFooter } from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "ApplyFlow — Case Study · Drumil Mistry",
  description:
    "ApplyFlow — AI-assisted job-application tracking with transparent résumé matching. A full-stack engineering and AI product case study.",
};

export default function ApplyFlowCaseStudyPage() {
  return (
    <>
      <ApplyFlowCaseStudy />
      <SiteFooter />
    </>
  );
}
