"use client";

import { useEffect, useRef } from "react";

const TOTAL_FRAMES = 176;

function frameSrc(index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(
    3,
    "0"
  );
  return `/frames/zipper/frame-${num}.webp`;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function VideoRevealSection() {
  const wrapperRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const frames: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(
      null
    );
    let currentFrame = 0;
    let lastDrawn = -1;
    let startedPreload = false;
    let rafId = 0;
    let lastWidth = window.innerWidth;

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      lastDrawn = -1;
    };

    const drawFrame = (idx: number) => {
      // Find requested frame or nearest loaded frame so there's never a blank flash
      let img = frames[idx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          const back = frames[idx - offset];
          if (back && back.complete && back.naturalWidth > 0) {
            img = back;
            break;
          }
          const fwd = frames[idx + offset];
          if (fwd && fwd.complete && fwd.naturalWidth > 0) {
            img = fwd;
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      // Cover-fit drawing onto full-screen canvas
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.drawImage(img, dx, dy, dw, dh);
      lastDrawn = idx;
    };

    const preloadAll = () => {
      if (startedPreload) return;
      startedPreload = true;

      for (let i = 0; i < TOTAL_FRAMES; i++) {
        const img = new Image();
        img.decoding = "async";
        img.src = frameSrc(i);
        img.onload = () => {
          frames[i] = img;
          if (i === currentFrame || lastDrawn === -1) {
            drawFrame(currentFrame);
          }
        };
      }
    };

    // Load first frame immediately
    const first = new Image();
    first.src = frameSrc(0);
    first.onload = () => {
      frames[0] = first;
      if (lastDrawn === -1) drawFrame(0);
    };

    // Preload full sequence when approaching Section 6
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          preloadAll();
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(wrapper);

    const updateFrameFromScroll = () => {
      rafId = 0;
      const rect = wrapper.getBoundingClientRect();
      const scrollable = wrapper.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      // Skip if far outside viewport
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

      const progress = clamp01(-rect.top / scrollable);
      const target = Math.round(progress * (TOTAL_FRAMES - 1));
      currentFrame = target;

      if (target !== lastDrawn) {
        drawFrame(target);
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFrameFromScroll);
      }
    };

    const handleResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      sizeCanvas();
      drawFrame(currentFrame);
    };

    sizeCanvas();
    updateFrameFromScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", handleResize);
      io.disconnect();
    };
  }, []);

  return (
    <section
      id="reveal"
      ref={wrapperRef}
      aria-label="Zipper Opening Scroll Animation"
      className="relative z-20 h-[280svh] w-full bg-black"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
