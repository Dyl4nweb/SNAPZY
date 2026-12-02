import { ImageResponse } from "next/og";

export const alt = "SNAPZY — Online Photo Booth Platform";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FAF8F5",
          padding: "56px 64px",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "sans-serif",
          color: "#222222",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 670,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 28,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "#171717",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  background: "#E9AFC0",
                }}
              />
            </div>
            <span
              style={{
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: "0.08em",
              }}
            >
              SNAPZY
            </span>
          </div>

          <div
            style={{
              fontSize: 60,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            Snap it. Style it. Save it.
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 26,
              color: "#6B6763",
              lineHeight: 1.35,
            }}
          >
            Browser photo booth strips, studio filters, cute stickers, and HD
            downloads on desktop & mobile.
          </div>

          <div
            style={{
              marginTop: 34,
              display: "flex",
              gap: 14,
            }}
          >
            <div
              style={{
                background: "#171717",
                color: "#FAF8F5",
                padding: "12px 24px",
                borderRadius: 999,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              Open Photo Booth
            </div>
            <div
              style={{
                background: "#E9AFC0",
                color: "#171717",
                padding: "12px 24px",
                borderRadius: 999,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              7-Day Free Trial
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            background: "#171717",
            padding: 20,
            borderRadius: 28,
            width: 240,
            boxShadow: "0 24px 60px rgba(23,23,23,0.18)",
          }}
        >
          <div
            style={{
              height: 112,
              borderRadius: 16,
              background: "#E9AFC0",
            }}
          />
          <div
            style={{
              height: 112,
              borderRadius: 16,
              background: "#D8CFF0",
            }}
          />
          <div
            style={{
              height: 112,
              borderRadius: 16,
              background: "#F4D5B8",
            }}
          />
          <div
            style={{
              textAlign: "center",
              color: "#FAF8F5",
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.14em",
              paddingTop: 4,
            }}
          >
            SNAPZY • STUDIO
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
