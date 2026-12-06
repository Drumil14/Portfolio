import { ApplyFlowCaseStudy } from "@/components/case-study/ApplyFlowCaseStudy";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "ApplyFlow — Case Study · Drumil Mistry",
  description:
    "ApplyFlow — AI-assisted job-application tracking with transparent résumé matching. A full-stack engineering and AI product case study.",
  path: "/work/applyflow",
});

export default function ApplyFlowCaseStudyPage() {
  return (
    <>
      <GlobalNav />
      <ApplyFlowCaseStudy />
      <SiteFooter showLinks />
    </>
  );
}
