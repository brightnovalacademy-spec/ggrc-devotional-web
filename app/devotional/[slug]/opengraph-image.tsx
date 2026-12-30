import { ImageResponse } from "next/og";
import { getDevotionalBySlug } from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const devotional = await getDevotionalBySlug(slug, true);

  const title = devotional?.title ?? "2027 Daily Devotional";
  const scripture = devotional?.leadScriptureRef ?? "Grace Generation Revival Centre";
  const dateLabel = devotional ? formatDevotionalDate(devotional.date) : "2027";
  const dayLabel = devotional ? `DAY ${devotional.dayNumber}` : "GGRC";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0A",
          color: "#FFFFFF",
          padding: "56px 64px",
          border: "12px solid #D4AF37",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                backgroundColor: "#D4AF37",
                color: "#0A0A0A",
                padding: "8px 16px",
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.08em",
                borderRadius: "8px",
              }}
            >
              GGRC
            </div>
            <span
              style={{
                fontSize: 22,
                color: "#E7E2D6",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Grace Generation Revival Centre
            </span>
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#D4AF37",
              letterSpacing: "0.12em",
            }}
          >
            {dayLabel}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 26,
              color: "#D4AF37",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {scripture} (KJV)
          </div>
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#FFFFFF",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #2A2720",
            paddingTop: "24px",
            fontSize: 22,
            color: "#B0AEA8",
          }}
        >
          <span>{dateLabel}</span>
          <span style={{ color: "#D4AF37", fontWeight: 700 }}>
            Tap to read full teaching &amp; prayer →
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
