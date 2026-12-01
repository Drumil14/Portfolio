import type { Metadata } from "next";
import { FluidPlayground } from "@/components/dev/FluidPlayground";

export const metadata: Metadata = {
  title: "Fluid playground (dev)",
  robots: { index: false, follow: false },
};

/** Isolated, development-only fluid playground. Not linked from the site. */
export default function FluidPlaygroundPage() {
  return <FluidPlayground />;
}
