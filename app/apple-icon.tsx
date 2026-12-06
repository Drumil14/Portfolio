import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Apple touch icon — "DM" monogram (iOS applies its own rounded mask).
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#151515",
          color: "#efeeea",
          fontSize: 86,
          fontWeight: 700,
          letterSpacing: -4,
        }}
      >
        DM
      </div>
    ),
    { ...size }
  );
}
