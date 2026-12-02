import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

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
          background: "#171717",
          borderRadius: 36,
        }}
      >
        <div
          style={{
            width: 118,
            height: 86,
            borderRadius: 24,
            background: "#FAF8F5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 999,
              background: "#171717",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 999,
                background: "#E9AFC0",
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              top: 14,
              right: 16,
              width: 10,
              height: 10,
              borderRadius: 999,
              background: "#D65A7E",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
