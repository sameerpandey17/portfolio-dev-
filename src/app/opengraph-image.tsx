import { ImageResponse } from "next/og";
import { profile } from "@/data/content";

export const alt = profile.name + " | " + profile.focus;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      background: "white", color: "#202020", height: "100%", width: "100%",
      padding: 104, fontFamily: "sans-serif", fontSize: 36,
    }}>
      <div style={{ fontSize: 78, fontWeight: 700 }}>{profile.name}</div>
      <div style={{ marginTop: 12, color: "#515151" }}>{profile.focus}</div>
      <div style={{ marginTop: 70 }}>Apache Airflow contributor</div>
    </div>, size
  );
}
