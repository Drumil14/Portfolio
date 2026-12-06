import { AboutPage } from "@/components/about/AboutPage";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About — Drumil Mistry",
  description:
    "Drumil Mistry — a design-minded software engineer based in New Jersey. Background, career, education and the tools behind the work.",
  path: "/about",
});

export default function About() {
  return (
    <>
      <GlobalNav />
      <AboutPage />
      <SiteFooter showLinks />
    </>
  );
}
