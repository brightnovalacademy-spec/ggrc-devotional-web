"use client";

import React, { useEffect, useRef, useState } from "react";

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
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`${visible ? "reveal-visible" : "reveal-hidden"} ${className}`}
    >
      {children}
    </div>
  );
}
