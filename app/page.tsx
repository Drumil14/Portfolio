import { Hero } from "@/components/hero/Hero";
import { SelectedWork } from "@/components/work/SelectedWork";
import { WhatIDo } from "@/components/capabilities/WhatIDo";
import { AboutMe } from "@/components/about-me/AboutMe";
import { ContactSection } from "@/components/contact/ContactSection";
import { ContactHashScroll } from "@/components/contact/ContactHashScroll";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { HomeScrollRestoration } from "@/components/scroll/HomeScrollRestoration";

export default function Home() {
  return (
    <>
      <HomeScrollRestoration />
      <ContactHashScroll />
      <Hero />
      <SelectedWork />
      <WhatIDo />
      <AboutMe />
      <ContactSection />
      {/* Contact section already carries the prominent links, so the footer
          drops its link row here to avoid repeating them. */}
      <SiteFooter showLinks={false} />
    </>
  );
}
