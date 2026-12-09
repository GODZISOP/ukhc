"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { SiteContentConfig } from "@/lib/store";
import { Navbar } from "./Navbar";
import {
  WHOLESALE_PRODUCTS,
  WholesaleProductCard,
} from "./WholesaleOrbitCard";

const DEFAULT_HERO = {
  brandName: "Thornfield",
  headline: "Wholesale made simple for Amazon sellers.",
  subtext:
    "We supply genuine, ready-to-sell products from trusted brands directly to your Amazon store and retail business—with simple pricing and fast delivery.",
  ctaLabel: "See Products",
};

const DEFAULT_REASONS = {
  heading: "Why buy wholesale from us",
  items: [
    {
      title: "DIRECT BRANDS",
      description:
        "100% genuine products sourced straight from verified brand suppliers.",
    },
    {
      title: "FAST SHIPPING",
      description:
        "We pack, label, and ship your bulk orders directly to Amazon warehouses.",
    },
    {
      title: "GOOD PROFIT",
      description:
        "Clear wholesale prices so you always earn a healthy margin on every sale.",
    },
    {
      title: "EASY TO START",
      description:
        "Low minimum order quantities built for both new and growing sellers.",
    },
  ],
};

const DEFAULT_ORBIT_MARQUEE = {
  orbitBadge: "Amazon Wholesale Line",
  orbitHeading: "Five best-selling wholesale items",
  orbitSubtext:
    "High-demand products ready for Amazon FBA and retail stores—easy to order in bulk with clear profit margins.",
  marqueeRow1: "AMAZON WHOLESALE · GENUINE BRANDS ·",
  marqueeRow2: "DIRECT SUPPLY · FAST DELIVERY ·",
  marqueeFooterLeft: "Source · Prep · Ship",
  marqueeFooterRight: "UKHE Global LLC",
};

function CheckBadge() {
  return (
    <span
      aria-hidden="true"
      className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#151513] text-[#F8F8F6] shadow-xs"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.5 6.2L4.9 8.5L9.5 3.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function ScrollProductExperience({
  content,
}: {
  content?: Pick<SiteContentConfig, "hero" | "reasons" | "orbitAndMarquee">;
}) {
  const hero = content?.hero ?? DEFAULT_HERO;
  const reasons = content?.reasons ?? DEFAULT_REASONS;
  const orbitAndMarquee = content?.orbitAndMarquee ?? DEFAULT_ORBIT_MARQUEE;
  const leftFeatures = reasons.items.slice(0, 2);
  const rightFeatures = reasons.items.slice(2, 4);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const secondSlotRef = useRef<HTMLDivElement>(null);
  const thirdSlotRef = useRef<HTMLDivElement>(null);
  const fourthSlotRef = useRef<HTMLDivElement>(null);

  const secondSectionRef = useRef<HTMLElement>(null);
  const thirdSectionRef = useRef<HTMLElement>(null);
  const fourthSectionRef = useRef<HTMLElement>(null);

  const floatingJarRef = useRef<HTMLDivElement>(null);
  const heroShadowRef = useRef<HTMLDivElement>(null);
  const secondShadowRef = useRef<HTMLDivElement>(null);
  const thirdShadowRef = useRef<HTMLDivElement>(null);
  const fourthShadowRef = useRef<HTMLDivElement>(null);

  const sec2HeadingRef = useRef<HTMLHeadingElement>(null);
  const sec2LeftColRef = useRef<HTMLDivElement>(null);
  const sec2RightColRef = useRef<HTMLDivElement>(null);

  const orbitItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [sectionThreeVisible, setSectionThreeVisible] = useState(false);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [orbitInView, setOrbitInView] = useState(false);

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const sectionThree = thirdSectionRef.current;
    let observer: IntersectionObserver | null = null;

    if (!prefersReducedMotion && sectionThree) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setSectionThreeVisible(true);
            }
          }
        },
        { threshold: 0.18 }
      );
      observer.observe(sectionThree);
    }

    // Pause continuous orbit CSS animations when Section 3 is offscreen (huge iPhone battery/FPS win)
    let orbitObserver: IntersectionObserver | null = null;
    if (sectionThree && !prefersReducedMotion) {
      orbitObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === sectionThree) {
              setOrbitInView(entry.isIntersecting);
            }
          }
        },
        { rootMargin: "120px 0px" }
      );
      orbitObserver.observe(sectionThree);
    }

    let rafId = 0;
    let lastWidth = window.innerWidth;

    // Cached geometry to avoid getBoundingClientRect() layout thrashing on iPhone scroll
    let cached = {
      vh: window.innerHeight,
      startX: 0,
      startY: 0,
      startW: 0,
      midX: 0,
      midY: 0,
      midW: 0,
      sec3X: 0,
      sec3Y: 0,
      sec3W: 0,
      sec4X: 0,
      sec4Y: 0,
      sec4W: 0,
      sec2TopDoc: 0,
      sec3TopDoc: 0,
      sec4TopDoc: 0,
      radius: 245,
      slideDist: 68,
      ready: false,
    };

    const measureGeometry = () => {
      const stage = stageRef.current;
      const heroSlot = heroSlotRef.current;
      const secondSlot = secondSlotRef.current;
      const thirdSlot = thirdSlotRef.current;
      const fourthSlot = fourthSlotRef.current;
      const secondSection = secondSectionRef.current;
      const thirdSection = thirdSectionRef.current;
      const fourthSection = fourthSectionRef.current;
      const jarEl = floatingJarRef.current;

      if (
        !stage ||
        !heroSlot ||
        !secondSlot ||
        !thirdSlot ||
        !fourthSlot ||
        !secondSection ||
        !thirdSection ||
        !fourthSection ||
        !jarEl
      ) {
        return;
      }

      const stageRect = stage.getBoundingClientRect();
      const heroRect = heroSlot.getBoundingClientRect();
      const secondRect = secondSlot.getBoundingClientRect();
      const thirdRect = thirdSlot.getBoundingClientRect();
      const fourthRect = fourthSlot.getBoundingClientRect();

      if (
        heroRect.width === 0 ||
        secondRect.width === 0 ||
        thirdRect.width === 0 ||
        fourthRect.width === 0
      ) {
        return;
      }

      const scrollY = window.scrollY;
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;

      cached = {
        vh: window.innerHeight,
        startX: heroRect.left - stageRect.left,
        startY: heroRect.top - stageRect.top,
        startW: heroRect.width,
        midX: secondRect.left - stageRect.left,
        midY: secondRect.top - stageRect.top,
        midW: secondRect.width,
        sec3X: thirdRect.left - stageRect.left,
        sec3Y: thirdRect.top - stageRect.top,
        sec3W: thirdRect.width,
        sec4X: fourthRect.left - stageRect.left,
        sec4Y: fourthRect.top - stageRect.top,
        sec4W: fourthRect.width,
        sec2TopDoc: secondSection.getBoundingClientRect().top + scrollY,
        sec3TopDoc: thirdSection.getBoundingClientRect().top + scrollY,
        sec4TopDoc: fourthSection.getBoundingClientRect().top + scrollY,
        radius: isMobile
          ? Math.min(122, Math.floor(window.innerWidth * 0.3))
          : isTablet
          ? 205
          : 245,
        slideDist: isMobile ? 24 : 68,
        ready: true,
      };

      // Set width ONCE on measure, never inside scroll loop
      jarEl.style.width = `${cached.startW}px`;
    };

    const updateScrollChoreography = () => {
      rafId = 0;
      if (!cached.ready) measureGeometry();
      const jarEl = floatingJarRef.current;
      if (!cached.ready || !jarEl) return;

      const scrollY = window.scrollY;
      const {
        vh,
        startX,
        startY,
        startW,
        midX,
        midY,
        midW,
        sec3X,
        sec3Y,
        sec3W,
        sec4X,
        sec4Y,
        sec4W,
        sec2TopDoc,
        sec3TopDoc,
        sec4TopDoc,
        radius,
        slideDist,
      } = cached;

      const secondTop = sec2TopDoc - scrollY;
      const thirdTop = sec3TopDoc - scrollY;
      const fourthTop = sec4TopDoc - scrollY;

      // Phase 1: Hero -> Section 2
      const p1Start = vh * 0.92;
      const p1End = vh * 0.14;
      const t1 = prefersReducedMotion
        ? 0
        : easeInOutCubic(clamp01((p1Start - secondTop) / (p1Start - p1End)));

      // Phase 2: Section 2 -> Section 3
      const p2Start = vh * 0.95;
      const p2End = vh * 0.12;
      const rawT2 = prefersReducedMotion
        ? 1
        : clamp01((p2Start - thirdTop) / (p2Start - p2End));
      const t2 = easeInOutCubic(rawT2);

      // Phase 3: Section 3 -> Section 4
      const p3Start = vh * 0.95;
      const p3End = vh * 0.14;
      const rawT3 = prefersReducedMotion
        ? 0
        : clamp01((p3Start - fourthTop) / (p3Start - p3End));
      const t3 = easeInOutCubic(rawT3);

      let currentX = startX;
      let currentY = startY;
      let currentW = startW;
      let tiltDeg = 0;

      if (rawT3 > 0.001) {
        currentX = sec3X + (sec4X - sec3X) * t3;
        currentY = sec3Y + (sec4Y - sec3Y) * t3;
        currentW = sec3W + (sec4W - sec3W) * t3;
        tiltDeg = Math.sin(t3 * Math.PI) * -2.5;
      } else if (rawT2 > 0.001) {
        currentX = midX + (sec3X - midX) * t2;
        currentY = midY + (sec3Y - midY) * t2;
        currentW = midW + (sec3W - midW) * t2;
        tiltDeg = Math.sin(t2 * Math.PI) * 3.5;
      } else {
        currentX = startX + (midX - startX) * t1;
        currentY = startY + (midY - startY) * t1;
        currentW = startW + (midW - startW) * t1;
        tiltDeg = Math.sin(t1 * Math.PI) * -3.5;
      }

      const currentScale = currentW / startW;
      jarEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${currentScale}) rotate(${tiltDeg}deg)`;
      jarEl.style.opacity = "1";

      if (heroShadowRef.current) {
        heroShadowRef.current.style.opacity = `${1 - t1}`;
      }
      if (secondShadowRef.current) {
        secondShadowRef.current.style.opacity = `${t1 * (1 - t2)}`;
      }
      if (thirdShadowRef.current) {
        thirdShadowRef.current.style.opacity = `${t2 * (1 - t3)}`;
      }
      if (fourthShadowRef.current) {
        fourthShadowRef.current.style.opacity = `${t3}`;
      }

      // Section 2 text emergence
      const textReveal = prefersReducedMotion ? 1 : clamp01((t1 - 0.12) / 0.78);
      const textEase = easeOutBack(textReveal);
      const safeOpacity = clamp01(textReveal * 1.25);

      if (sec2HeadingRef.current) {
        const yOffset = (1 - textEase) * -28;
        sec2HeadingRef.current.style.opacity = `${safeOpacity}`;
        sec2HeadingRef.current.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      }
      if (sec2LeftColRef.current) {
        const xOffset = (1 - textEase) * slideDist;
        const sc = 0.9 + 0.1 * clamp01(textReveal);
        sec2LeftColRef.current.style.opacity = `${safeOpacity}`;
        sec2LeftColRef.current.style.transform = `translate3d(${xOffset}px, 0, 0) scale(${sc})`;
      }
      if (sec2RightColRef.current) {
        const xOffset = (1 - textEase) * -slideDist;
        const sc = 0.9 + 0.1 * clamp01(textReveal);
        sec2RightColRef.current.style.opacity = `${safeOpacity}`;
        sec2RightColRef.current.style.transform = `translate3d(${xOffset}px, 0, 0) scale(${sc})`;
      }

      // Orbit products emerge outward from behind central jar
      const emergeProgress = prefersReducedMotion
        ? 1
        : clamp01((rawT2 - 0.15) / 0.72);
      const radialFactor = prefersReducedMotion ? 1 : easeOutBack(emergeProgress);

      orbitItemRefs.current.forEach((itemEl, idx) => {
        if (!itemEl) return;
        const angleRad = ((idx * 72 - 90) * Math.PI) / 180;
        const x = Math.cos(angleRad) * radius * radialFactor;
        const y = Math.sin(angleRad) * radius * radialFactor;
        const scale = 0.28 + 0.72 * clamp01(emergeProgress);

        itemEl.style.opacity = `${clamp01(emergeProgress * 1.35)}`;
        itemEl.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) scale(${scale})`;
      });
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollChoreography);
      }
    };

    const handleResize = () => {
      // Ignore iOS Safari URL-bar vertical height jitter during touch scroll
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measureGeometry();
      scheduleUpdate();
    };

    measureGeometry();
    updateScrollChoreography();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("load", () => {
      measureGeometry();
      scheduleUpdate();
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      orbitObserver?.disconnect();
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full overflow-x-clip bg-[#DFDFDB]"
    >
      {/* =========================================================
          FLOATING SCROLL-LINKED PRODUCT JAR (Hero -> Sec 2 -> Sec 3)
          ========================================================= */}
      <div
        ref={floatingJarRef}
        aria-hidden="true"
        style={{ transformOrigin: "top left" }}
        className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
      >
        <Image
          src="/images/thornfield-jar.png"
          alt="Thornfield Skincare glass body cream jar"
          width={1024}
          height={682}
          priority
          sizes="(max-width: 768px) 46vw, 420px"
          className="h-auto w-full select-none object-contain"
        />
      </div>

      {/* =========================================================
          SECTION 1: HERO (Mossy Branch + Headline + CTA)
          ========================================================= */}
      <section
        aria-label="Hero"
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_48%,rgba(255,255,255,0.42),transparent_72%)]"
        />

        <Navbar brandName={hero.brandName} />

        <div className="relative z-20 mx-auto flex w-full max-w-[720px] flex-col items-center px-6 pt-6 text-center sm:pt-10">
          <h1 className="animate-hero-fade text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.038em] text-[#151513] sm:text-[3.2rem] md:text-[3.85rem] lg:text-[4.25rem]">
            {hero.headline}
          </h1>

          <p className="animate-hero-fade-delay-1 mt-5 max-w-[460px] text-[13px] font-normal leading-[1.58] tracking-[-0.005em] text-[#52524C] sm:mt-6 sm:text-[14px]">
            {hero.subtext}
          </p>

          <div className="animate-hero-fade-delay-2 mt-6 sm:mt-7">
            <Link
              href="#collections"
              className="inline-flex items-center justify-center rounded-full border border-[#151513]/14 bg-[#F1F1ED] px-6 py-2.5 text-[13px] font-medium tracking-[-0.01em] text-[#151513] shadow-[0_2px_10px_rgba(21,21,19,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#151513]/25 hover:bg-white hover:shadow-[0_6px_18px_rgba(21,21,19,0.1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151513]"
            >
              {hero.ctaLabel}
            </Link>
          </div>
        </div>

        {/* Centerpiece Mossy Branch + Jar Start Anchor */}
        <div className="relative z-10 mx-auto mt-auto flex w-full max-w-[1440px] justify-center pt-6 sm:pt-8">
          <div className="relative w-[124%] min-w-[540px] max-w-[1260px] shrink-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-1/2 h-10 w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(20,24,16,0.2)_0%,transparent_70%)]"
            />

            <Image
              src="/images/moss-branch.png"
              alt=""
              width={1024}
              height={337}
              priority
              sizes="(max-width: 768px) 124vw, 1260px"
              className="relative z-10 h-auto w-full select-none object-contain"
            />

            <div
              ref={heroSlotRef}
              className="pointer-events-none absolute bottom-[31%] left-1/2 z-20 aspect-[1024/682] w-[33%] -translate-x-1/2"
            >
              <div
                ref={heroShadowRef}
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[5%] left-1/2 h-[22%] w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(10,16,6,0.55)_0%,rgba(10,16,6,0.2)_52%,transparent_78%)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2: REASONS TO LOVE THORNFIELD (Jar Lands Center)
          ========================================================= */}
      <section
        id="collections"
        ref={secondSectionRef}
        aria-label="Reasons to choose Thornfield"
        className="relative z-10 w-full py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <h2
            ref={sec2HeadingRef}
            className="text-center font-serif text-[2rem] italic font-normal tracking-[-0.015em] text-[#151513] will-change-transform sm:text-[2.6rem] md:text-[3rem]"
          >
            {reasons.heading}
          </h2>

          <div className="mt-14 grid grid-cols-1 items-center gap-12 md:mt-16 md:grid-cols-[1fr_minmax(260px,360px)_1fr] md:gap-8 lg:gap-14">
            <div
              ref={sec2LeftColRef}
              className="order-2 flex flex-col gap-12 will-change-transform md:order-1 md:gap-16"
            >
              {leftFeatures.map((item) => (
                <div
                  key={item.title}
                  className="mx-auto flex max-w-[230px] flex-col items-center text-center"
                >
                  <CheckBadge />
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#151513]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.55] text-[#54544E]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="order-1 flex flex-col items-center justify-center py-4 md:order-2 md:py-8">
              <div className="relative flex w-full max-w-[340px] flex-col items-center">
                <div
                  ref={secondSlotRef}
                  className="aspect-[1024/682] w-[82%] sm:w-[90%] md:w-full"
                />

                <div
                  ref={secondShadowRef}
                  aria-hidden="true"
                  style={{ opacity: 0 }}
                  className="pointer-events-none -mt-3 h-7 w-[74%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,21,19,0.2)_0%,rgba(21,21,19,0.06)_52%,transparent_76%)] transition-opacity duration-300"
                />
              </div>
            </div>

            <div
              ref={sec2RightColRef}
              className="order-3 flex flex-col gap-12 will-change-transform md:gap-16"
            >
              {rightFeatures.map((item) => (
                <div
                  key={item.title}
                  className="mx-auto flex max-w-[230px] flex-col items-center text-center"
                >
                  <CheckBadge />
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#151513]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.55] text-[#54544E]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 3: WHOLESALE ORBIT (5 Products Emerge & Rotate)
          ========================================================= */}
      <section
        id="wholesale"
        ref={thirdSectionRef}
        aria-label="Wholesale Botanical Orbit"
        className="relative z-10 w-full overflow-hidden py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <div
            className={`mx-auto max-w-[540px] text-center transition-all duration-700 motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
              sectionThreeVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >
            <span className="inline-block rounded-full border border-[#151513]/12 bg-[#FAF9F5]/80 px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#2F5220]">
              {orbitAndMarquee.orbitBadge}
            </span>
            <h2 className="mt-4 font-serif text-[2rem] italic font-normal tracking-[-0.015em] text-[#151513] sm:text-[2.6rem] md:text-[3rem]">
              {orbitAndMarquee.orbitHeading}
            </h2>
            <p className="mt-3 text-[13px] leading-[1.6] text-[#54544E] sm:text-[14px]">
              {orbitAndMarquee.orbitSubtext}
            </p>
          </div>

          {/* Orbital Arena */}
          <div
            onMouseEnter={() => setOrbitPaused(true)}
            onMouseLeave={() => setOrbitPaused(false)}
            className={`relative mx-auto mt-12 flex h-[430px] w-full max-w-[680px] items-center justify-center sm:mt-14 sm:h-[580px] md:h-[640px] ${
              orbitPaused || !orbitInView ? "orbit-paused" : ""
            }`}
          >
            {/* Outer subtle orbital ring guide */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-dashed border-[#151513]/14 sm:h-[410px] sm:w-[410px] lg:h-[490px] lg:w-[490px]"
            />

            {/* Inner subtle halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[190px] w-[190px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.65)_0%,transparent_72%)] sm:h-[260px] sm:w-[260px]"
            />

            {/* Rotating Orbit Plane (z-20 so products emerge from behind the z-30 main jar) */}
            <div className="animate-orbit-spin pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              {WHOLESALE_PRODUCTS.map((product, idx) => (
                <div
                  key={product.id}
                  ref={(el) => {
                    orbitItemRefs.current[idx] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="pointer-events-auto absolute top-1/2 left-1/2 will-change-transform"
                >
                  {/* Counter-spin keeps each product card upright while orbiting */}
                  <div className="animate-orbit-counter">
                    <WholesaleProductCard product={product} />
                  </div>
                </div>
              ))}
            </div>

            {/* Center Hub Anchor (where main Thornfield jar lands at scroll t2=1) */}
            <div className="relative z-25 flex w-[126px] flex-col items-center sm:w-[230px] md:w-[250px]">
              <div ref={thirdSlotRef} className="aspect-[1024/682] w-full" />
              <div
                ref={thirdShadowRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none -mt-2 h-6 w-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,21,19,0.22)_0%,rgba(21,21,19,0.06)_52%,transparent_76%)] transition-opacity duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 4: KINETIC MARQUEE BEHIND TRAVELING PRODUCT
          ========================================================= */}
      <section
        id="ritual"
        ref={fourthSectionRef}
        aria-label="Botanical Formulation Marquee"
        className="relative z-10 flex min-h-[88svh] w-full flex-col justify-between overflow-hidden py-14 sm:py-20"
      >
        {/* Top Editorial Micro-Header */}
        <div className="mx-auto flex w-full max-w-[1320px] items-start justify-between px-6 sm:px-10 lg:px-14">
          <div className="flex items-center gap-4 text-[10px] font-medium tracking-[0.2em] text-[#54544E]">
            <span>04 / 04</span>
            <span className="inline-block h-px w-10 bg-[#151513]/20" />
          </div>

          <div className="text-right text-[9.5px] font-medium uppercase leading-[1.45] tracking-[0.2em] text-[#54544E]">
            <div>Verified</div>
            <div>Wholesale</div>
            <div>Supply</div>
          </div>
        </div>

        {/* Center Stage: Dual-Row Scrolling Serif Marquee (z-10) + Jar Landing Pedestal (z-30) */}
        <div className="relative my-auto flex w-full items-center justify-center py-12 sm:py-16">
          {/* Background Kinetic Marquee Text (sits behind the z-30 jar) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1 overflow-hidden select-none sm:gap-2"
          >
            {/* Row 1: Scrolls Left */}
            <div className="flex w-max animate-marquee-left whitespace-nowrap">
              {[0, 1].map((dup) => (
                <span
                  key={`r1-${dup}`}
                  className="font-serif text-[3.4rem] font-normal uppercase leading-[0.92] tracking-[-0.02em] text-[#6B6B5F]/55 sm:text-[5.2rem] md:text-[6.6rem] lg:text-[7.6rem]"
                >
                  {orbitAndMarquee.marqueeRow1}&nbsp;
                </span>
              ))}
            </div>

            {/* Row 2: Scrolls Right */}
            <div className="flex w-max animate-marquee-right whitespace-nowrap">
              {[0, 1].map((dup) => (
                <span
                  key={`r2-${dup}`}
                  className="font-serif text-[3.4rem] font-normal uppercase leading-[0.92] tracking-[-0.02em] text-[#4C583E]/50 sm:text-[5.2rem] md:text-[6.6rem] lg:text-[7.6rem]"
                >
                  {orbitAndMarquee.marqueeRow2}&nbsp;
                </span>
              ))}
            </div>
          </div>

          {/* Center Landing Anchor for the Thornfield Jar (z-30 jar sits right in front of text) */}
          <div className="relative z-20 flex w-[230px] flex-col items-center sm:w-[300px] md:w-[340px]">
            <div ref={fourthSlotRef} className="aspect-[1024/682] w-full" />
            <div
              ref={fourthShadowRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none -mt-3 h-7 w-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,21,19,0.24)_0%,rgba(21,21,19,0.07)_52%,transparent_76%)] transition-opacity duration-300"
            />
          </div>
        </div>

        {/* Bottom Editorial Micro-Footer */}
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#54544E] sm:px-10 lg:px-14">
          <span>{orbitAndMarquee.marqueeFooterLeft}</span>
          <span>{orbitAndMarquee.marqueeFooterRight}</span>
        </div>
      </section>
    </div>
  );
}
