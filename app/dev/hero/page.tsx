import type { Metadata } from "next";
import { HeroFluidPreview } from "@/components/dev/HeroFluidPreview";

export const metadata: Metadata = {
  title: "Hero fluid preview (dev)",
  robots: { index: false, follow: false },
};

/** Isolated, development-only Stage 3 preview (champagne fluid + crisp type). */
export default function HeroFluidPreviewPage() {
  return <HeroFluidPreview />;
}
