import { Hero } from "@/components/hero/Hero";
import { SelectedWork } from "@/components/work/SelectedWork";
import { HomeScrollRestoration } from "@/components/scroll/HomeScrollRestoration";

export default function Home() {
  return (
    <>
      <HomeScrollRestoration />
      <Hero />
      <SelectedWork />
    </>
  );
}
