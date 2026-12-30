"use client";

import React, { useEffect, useRef } from "react";

/**
 * Lightweight GPU-accelerated parallax background layer (zero external animation libs).
 */
export function ParallaxBackdrop({
  imageUrl,
  className = "",
}: {
  imageUrl: string;
  className?: string;
}) {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = layerRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 700);
      el.style.transform = `translate3d(0, ${y * 0.2}px, 0) scale(1.08)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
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
      ref={layerRef}
      aria-hidden="true"
      className={`absolute inset-0 bg-cover bg-center bg-no-repeat will-change-transform ${className}`}
      style={{
        backgroundImage: `url('${imageUrl}')`,
        transform: "translate3d(0, 0, 0) scale(1.08)",
      }}
    />
  );
}

/**
 * Smooth IntersectionObserver scroll-reveal wrapper (runs once, GPU-composited).
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  return (
    <div
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-visible ${className}`}
    >
      {children}
    </div>
  );
}
