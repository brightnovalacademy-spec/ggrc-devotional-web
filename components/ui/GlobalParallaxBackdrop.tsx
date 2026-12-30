"use client";

import { useEffect, useRef, useState } from "react";
import { useReaderSettings } from "@/components/ui/ThemeProvider";

const DARK_IMAGES = [
  "/images/backdrop/bg-1.jpg",
  "/images/backdrop/bg-2.jpg",
  "/images/backdrop/bg-3.jpg",
  "/images/backdrop/bg-4.jpg",
  "/images/backdrop/bg-5.jpg",
  "/images/backdrop/bg-6.jpg",
];

const LIGHT_IMAGES = [
  "/images/backdrop/light-1.jpg",
  "/images/backdrop/light-2.jpg",
  "/images/backdrop/light-3.jpg",
  "/images/backdrop/light-4.jpg",
  "/images/backdrop/light-5.jpg",
  "/images/backdrop/light-6.png",
];

const ROTATE_INTERVAL_MS = 10000;

export function GlobalParallaxBackdrop() {
  const { theme } = useReaderSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  const images = theme === "dark" ? DARK_IMAGES : LIGHT_IMAGES;

  // Rotate background image every 10 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 6);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  // Smooth GPU-accelerated scroll parallax across the entire body
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = parallaxRef.current;
      if (!el) return;
      const offset = Math.min(window.scrollY * 0.05, 120);
      el.style.transform = `translate3d(0, -${offset}px, 0) scale(1.12)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        ref={parallaxRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: "translate3d(0, 0, 0) scale(1.12)" }}
      >
        {images.map((src, idx) => {
          const nextIdx = (activeIndex + 1) % images.length;
          if (idx !== activeIndex && idx !== nextIdx) return null;
          return (
            <div
              key={src}
              className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1800ms] ease-in-out ${
                idx === activeIndex ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundImage: `url('${src}')` }}
            />
          );
        })}
      </div>

      {/* Mode-aware veil so light images stay luminous & dark images stay rich and readable */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          theme === "dark" ? "bg-ink-950/72" : "bg-white/45"
        }`}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.14),transparent_65%)]" />
    </div>
  );
}
