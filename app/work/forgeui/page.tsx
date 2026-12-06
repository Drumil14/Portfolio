import { ForgeUiCaseStudy } from "@/components/case-study/ForgeUiCaseStudy";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "ForgeUI — Case Study · Drumil Mistry",
  description:
    "ForgeUI — a deterministic design-to-code toolchain that turns Figma into typed React components and verifies the built site against the design. A design-engineering case study.",
  path: "/work/forgeui",
});

export default function ForgeUiCaseStudyPage() {
  return (
    <>
      <GlobalNav />
      <ForgeUiCaseStudy />
      <SiteFooter showLinks />
    </>
  );
}
