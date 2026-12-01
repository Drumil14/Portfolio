import type { Metadata } from "next";
import { GlassPlayground } from "@/components/dev/GlassPlayground";

export const metadata: Metadata = {
  title: "Glass lens playground (dev)",
  robots: { index: false, follow: false },
};

/** Isolated, development-only liquid-glass lens playground. */
export default function GlassPlaygroundPage() {
  return <GlassPlayground />;
}
