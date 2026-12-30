import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import { ImageResponse } from "next/og";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const size = searchParams.get("size") === "512" ? 512 : 192;

  let logoDataUrl: string | null = null;
  try {
    const logoPath = path.join(process.cwd(), "public", "brand", "ggrc-logo.jpg");
    const buf = await fs.readFile(logoPath);
    logoDataUrl = `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    logoDataUrl = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
          border: `${Math.round(size * 0.04)}px solid #D4AF37`,
          borderRadius: `${Math.round(size * 0.18)}px`,
          padding: `${Math.round(size * 0.06)}px`,
        }}
      >
        {logoDataUrl ? (
          <img
            src={logoDataUrl}
            width={Math.round(size * 0.8)}
            height={Math.round(size * 0.8)}
            style={{ objectFit: "contain" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              fontSize: Math.round(size * 0.28),
              fontWeight: 900,
              color: "#D4AF37",
            }}
          >
            GGRC
          </div>
        )}
      </div>
    ),
    { width: size, height: size }
  );
}
