import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import { ImageResponse } from "next/og";

export interface OgFlyerData {
  badge: string; // e.g. "DAY 365 · THURSDAY, 31 DEC 2026"
  title: string; // Topic / Title
  scriptureRef: string; // e.g. "1 Peter 2:9 (KJV)"
  scriptureText: string; // Short text excerpt
  pastorName: string; // e.g. "Pastor Oyekunle Julius Oyewale"
  footerCta?: string; // e.g. "ggrcglobal.org · Tap to read full teaching"
}

let cachedLogoDataUrl: string | null = null;

async function getLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const logoPath = path.join(process.cwd(), "public", "brand", "ggrc-logo.jpg");
    const buf = await fs.readFile(logoPath);
    cachedLogoDataUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
    return cachedLogoDataUrl;
  } catch {
    return null;
  }
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trimEnd()}…`;
}

export async function renderGgrcOgFlyer(data: OgFlyerData): Promise<ImageResponse> {
  const logoDataUrl = await getLogoDataUrl();
  const excerpt = truncateText(data.scriptureText, 165);
  const titleFontSize = data.title.length > 48 ? 44 : data.title.length > 32 ? 52 : 58;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #071234 0%, #0D2054 55%, #153484 100%)",
          color: "#FFFFFF",
          padding: "44px 56px",
          border: "12px solid #D4AF37",
          position: "relative",
        }}
      >
        {/* Top Row: Official Logo + Church Name + Day/Badge */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                display: "flex",
                width: "82px",
                height: "82px",
                borderRadius: "999px",
                backgroundColor: "#FFFFFF",
                border: "4px solid #D4AF37",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                padding: "4px",
              }}
            >
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  width={70}
                  height={70}
                  style={{ objectFit: "contain", borderRadius: "999px" }}
                />
              ) : (
                <div style={{ display: "flex", fontSize: 22, fontWeight: 900, color: "#0D2054" }}>
                  GGRC
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: "0.06em",
                }}
              >
                GRACE GENERATION REVIVAL CENTRE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 16,
                  fontWeight: 600,
                  color: "#F2DC96",
                  letterSpacing: "0.14em",
                }}
              >
                INFLUENCING OUR WORLD POSITIVELY
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "#D4AF37",
              color: "#071234",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.08em",
            }}
          >
            {data.badge}
          </div>
        </div>

        {/* Center Flyer Content: Topic Title + Scripture Text Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: titleFontSize,
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#FFFFFF",
            }}
          >
            {data.title}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              backgroundColor: "rgba(7, 18, 52, 0.72)",
              borderLeft: "6px solid #D4AF37",
              borderTop: "1px solid rgba(212, 175, 55, 0.35)",
              borderRight: "1px solid rgba(212, 175, 55, 0.35)",
              borderBottom: "1px solid rgba(212, 175, 55, 0.35)",
              borderRadius: "16px",
              padding: "18px 24px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 18,
                fontWeight: 800,
                color: "#D4AF37",
                letterSpacing: "0.1em",
              }}
            >
              {data.scriptureRef}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                lineHeight: 1.38,
                color: "#F8FAFC",
                fontStyle: "italic",
              }}
            >
              &ldquo;{excerpt}&rdquo;
            </div>
          </div>
        </div>

        {/* Bottom Row: Pastor Name + Website Callout */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(212, 175, 55, 0.45)",
            paddingTop: "18px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div
              style={{
                display: "flex",
                fontSize: 13,
                fontWeight: 700,
                color: "#F2DC96",
                letterSpacing: "0.14em",
              }}
            >
              LEAD PASTOR
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 24,
                fontWeight: 800,
                color: "#FFFFFF",
              }}
            >
              {data.pastorName}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.12)",
              border: "1px solid rgba(212, 175, 55, 0.55)",
              borderRadius: "12px",
              padding: "10px 20px",
              fontSize: 18,
              fontWeight: 700,
              color: "#F2DC96",
            }}
          >
            {data.footerCta || "ggrcglobal.org · Tap to Read"}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
