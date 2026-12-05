import type { Metadata } from "next";
import { LedgerCaseStudy } from "@/components/case-study/LedgerCaseStudy";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Ledger — Case Study · Drumil Mistry",
  description:
    "Ledger — a React Native personal finance app that makes spending, budgeting and planning easier to understand. A mobile engineering and product design case study.",
};

export default function LedgerCaseStudyPage() {
  return (
    <>
      <GlobalNav />
      <LedgerCaseStudy />
      <SiteFooter showLinks />
    </>
  );
}
