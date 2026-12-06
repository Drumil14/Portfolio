import type { Metadata } from "next";
import Link from "next/link";
import { GlobalNav } from "@/components/nav/GlobalNav";
import { SiteFooter } from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Page not found — Drumil Mistry",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <GlobalNav />
      <main
        style={{
          minHeight: "68vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          maxWidth: "var(--page-max)",
          margin: "0 auto",
          padding: "8rem var(--edge) 4rem",
        }}
      >
        <p
          style={{
            margin: 0,
            color: "var(--copper)",
            fontSize: "0.85rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          404
        </p>
        <h1
          style={{
            margin: "0.5rem 0 0.6rem",
            fontSize: "clamp(2.4rem, 6vw, 4.5rem)",
            lineHeight: 1.04,
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          This page wandered off.
        </h1>
        <p
          style={{
            margin: 0,
            maxWidth: "var(--read-max)",
            color: "var(--ink-soft)",
            fontSize: "clamp(1rem, 2.2vw, 1.15rem)",
            lineHeight: 1.6,
          }}
        >
          The page you’re looking for doesn’t exist or may have moved. Let’s get
          you back on track.
        </p>
        <div style={{ marginTop: "2.25rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.8rem 1.5rem",
              background: "var(--ink)",
              color: "var(--bg)",
              borderRadius: "999px",
              fontSize: "0.95rem",
              textDecoration: "none",
            }}
          >
            Back to home
          </Link>
          <Link
            href="/about"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.8rem 1.5rem",
              border: "1px solid var(--rule)",
              color: "var(--ink)",
              borderRadius: "999px",
              fontSize: "0.95rem",
              textDecoration: "none",
            }}
          >
            About
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
