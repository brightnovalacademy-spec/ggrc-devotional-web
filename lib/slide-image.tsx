import React from "react";
import { ImageResponse } from "next/og";
import type { Devotional } from "@/types/devotional";
import type { CarouselSlide } from "@/lib/slides";
import { formatDevotionalDate } from "@/lib/date";

export function renderSlideImageResponse(devotional: Devotional, slide: CarouselSlide) {
  const dateLabel = formatDevotionalDate(devotional.date);
  const bodyParagraphs = slide.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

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
          padding: "64px 72px",
          border: "14px solid #D4AF37",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                backgroundColor: "#D4AF37",
                color: "#0A0A0A",
                padding: "10px 18px",
                borderRadius: "10px",
                fontWeight: 800,
                fontSize: 24,
              }}
            >
              GGRC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#D4AF37",
                }}
              >
                DAY {devotional.dayNumber} · {dateLabel}
              </span>
              <span style={{ fontSize: 18, color: "#B0AEA8" }}>
                Grace Generation Revival Centre
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              border: "2px solid #D4AF37",
              color: "#D4AF37",
              padding: "8px 20px",
              borderRadius: "999px",
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            {slide.index} / {slide.total}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              fontWeight: 800,
              color: "#D4AF37",
            }}
          >
            {slide.tag}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: slide.index === 1 ? 56 : 40,
              fontWeight: 700,
              lineHeight: 1.18,
              color: "#FFFFFF",
            }}
          >
            {slide.heading}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {bodyParagraphs.map((para, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  fontSize: slide.body.length > 320 ? 28 : 33,
                  lineHeight: 1.48,
                  color: "#F7F5F0",
                }}
              >
                {para}
              </div>
            ))}
          </div>

          {slide.subtext && (
            <div
              style={{
                display: "flex",
                fontSize: 22,
                color: "#D4AF37",
                fontWeight: 600,
                marginTop: "6px",
              }}
            >
              {slide.subtext}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #2A2720",
            paddingTop: "24px",
            fontSize: 20,
            color: "#B0AEA8",
          }}
        >
          <span>Swipe for next slide</span>
          <span style={{ color: "#D4AF37", fontWeight: 700 }}>
            /devotional/{devotional.slug}
          </span>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
    }
  );
}
