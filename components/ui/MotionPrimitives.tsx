"use client";

import React, { useEffect, useRef } from "react";

/**
 * Razor-thin gold scroll progress bar pinned to the top edge of the viewport.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-gold-600 via-gold-300 to-gold-500 will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Lightweight GPU-accelerated parallax background layer (zero external animation libs).
 */
export function ParallaxBackdrop({
  imageUrl,
  speed = 0.22,
  className = "",
}: {
  imageUrl: string;
  speed?: number;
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
      const y = Math.min(window.scrollY, 900);
      el.style.transform = `translate3d(0, ${y * speed}px, 0) scale(1.09)`;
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
  }, [speed]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`absolute inset-0 will-change-transform ${className}`}
      style={{ transform: "translate3d(0, 0, 0) scale(1.09)" }}
    >
      <div
        className="animate-ken-burns h-full w-full bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${imageUrl}')` }}
      />
    </div>
  );
}

/**
 * Floating decorative element that shifts vertically with scroll for layered parallax depth.
 */
export function ParallaxFloat({
  children,
  speed = -0.1,
  className = "",
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
      const shift = Math.max(-44, Math.min(44, centerOffset * speed));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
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
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Interactive pointer-tracking gold spotlight wrapper (zero React re-renders on mousemove).
 */
export function SpotlightCard({
  children,
  className = "",
  dark = false,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMove}
      className={`spotlight-card ${dark ? "spotlight-card-dark" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Smooth wrapper — renders immediately visible so content never suffers a load delay.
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
      style={delayMs ? { animationDelay: `${delayMs}ms` } : undefined}
      className={`animate-hero-rise ${className}`}
    >
      {children}
    </div>
  );
}
