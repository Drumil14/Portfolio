import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Branded "DM" monogram favicon (near-black on warm ivory).
export default function Icon() {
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
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        DM
      </div>
    ),
    { ...size }
  );
}
