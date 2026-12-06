import { ImageResponse } from "next/og";

export const alt = "Drumil Mistry — Design Engineer & Full-Stack Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social sharing card (Open Graph + Twitter). On-brand warm ivory / near-black.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#efeeea",
          color: "#151515",
          padding: "80px",
        }}
      >
        <div style={{ display: "flex", color: "#b78260", fontSize: 30, letterSpacing: 6, fontWeight: 600 }}>
          PORTFOLIO
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 128, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            Drumil Mistry
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 44, color: "#55534f", fontWeight: 500 }}>
            Design Engineer & Full-Stack Engineer
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28, color: "#55534f" }}>
          <div style={{ display: "flex" }}>New Jersey, USA</div>
          <div style={{ display: "flex", color: "#151515", fontWeight: 600 }}>drumilmistry</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
