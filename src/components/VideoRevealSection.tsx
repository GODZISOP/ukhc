"use client";

import { useLayoutEffect, useRef } from "react";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function VideoRevealSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const videoEl = videoRef.current;
    let observer: IntersectionObserver | null = null;
    if (videoEl) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              videoEl.play().catch(() => {});
            } else {
              videoEl.pause();
            }
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(videoEl);
    }

    let rafId = 0;
    let lastWidth = window.innerWidth;

    const updateZoom = () => {
      rafId = 0;
      const sectionEl = sectionRef.current;
      const frameEl = frameRef.current;
      if (!sectionEl || !frameEl) return;

      // On mobile touch screens, skip per-pixel video scaling so hardware video playback stays 60fps
      if (prefersReducedMotion || window.innerWidth < 768) {
        frameEl.style.transform = "scale(1)";
        frameEl.style.opacity = "1";
        return;
      }

      const vh = window.innerHeight;
      const top = sectionEl.getBoundingClientRect().top;
      const raw = clamp01((vh * 0.98 - top) / (vh * 0.72));
      const t = easeOutCubic(raw);

      const scale = 0.88 + 0.12 * t;
      const opacity = clamp01(0.4 + 0.6 * t);

      frameEl.style.transform = `scale(${scale})`;
      frameEl.style.opacity = `${opacity}`;
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateZoom);
      }
    };

    const handleResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      schedule();
    };

    updateZoom();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, []);

  return (
    <section
      id="reveal"
      ref={sectionRef}
      aria-label="Full Width Product Reveal Video"
      className="relative z-20 w-full overflow-hidden bg-black"
    >
      <div
        ref={frameRef}
        className="relative w-full overflow-hidden bg-black will-change-transform"
      >
        <video
          ref={videoRef}
          src="/videos/reveal.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="block h-auto w-full"
        />
      </div>
    </section>
  );
}
