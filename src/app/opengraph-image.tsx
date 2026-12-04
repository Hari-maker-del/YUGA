import { ImageResponse } from "next/og";

export const alt = "YUGA — The Universe of Design";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at 50% 70%, #1d1a14 0%, #050505 60%)",
          color: "#F5F3EF",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: 999,
            bottom: -300,
            background: "radial-gradient(circle at 40% 30%, #3a342b, #0b0a09 70%)",
            boxShadow: "0 -20px 120px rgba(214,183,122,0.35)",
            display: "flex",
          }}
        />
        <div style={{ fontSize: 132, letterSpacing: 48, paddingLeft: 48, display: "flex" }}>YUGA</div>
        <div
          style={{
            marginTop: 24,
            fontSize: 22,
            letterSpacing: 10,
            color: "#D6B77A",
            textTransform: "uppercase",
            display: "flex",
          }}
        >
          The Universe of Design
        </div>
      </div>
    ),
    size,
  );
}
