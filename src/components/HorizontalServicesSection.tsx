"use client";

import { useLayoutEffect, useRef } from "react";
import type { SiteContentConfig } from "@/lib/store";

interface AmazonServiceTile {
  title: string;
  tag: string;
  detail: string;
  metric: string;
  heightClass: string;
}

const AMAZON_SERVICE_COLUMNS: AmazonServiceTile[][] = [
  [
    {
      title: "Winning Product Research",
      tag: "01 / Research",
      detail:
        "We find fast-selling products on Amazon that already have steady demand and 25%+ profit.",
      metric: "25%+ Profit",
      heightClass: "h-[36%]",
    },
    {
      title: "Direct Brand Approvals",
      tag: "02 / Approvals",
      detail:
        "We open wholesale accounts directly with trusted US & UK brands and distributors.",
      metric: "Verified Brands",
      heightClass: "h-[38%]",
    },
    {
      title: "Category & Brand Unlocking",
      tag: "03 / Setup",
      detail:
        "Clean brand invoices so you can list restricted Amazon categories without any hassle.",
      metric: "100% Approved",
      heightClass: "h-[26%]",
    },
  ],
  [
    {
      title: "Bulk Buying & Discounts",
      tag: "04 / Sourcing",
      detail:
        "We negotiate lower bulk prices and better minimum order terms with suppliers.",
      metric: "Lower Unit Cost",
      heightClass: "h-[34%]",
    },
    {
      title: "Packing, Labeling & FBA Ship",
      tag: "05 / Warehouse",
      detail:
        "We check every item, apply Amazon barcode labels, and ship straight to FBA.",
      metric: "48hr Dispatch",
      heightClass: "h-[40%]",
    },
    {
      title: "Smart Stock Planning",
      tag: "06 / Inventory",
      detail:
        "Timely restock alerts so your best-selling products never go out of stock.",
      metric: "Always In Stock",
      heightClass: "h-[26%]",
    },
  ],
  [
    {
      title: "Winning the Buy Box",
      tag: "07 / Pricing",
      detail:
        "Smart pricing updates that help you win more Amazon sales while protecting your profit.",
      metric: "More Sales",
      heightClass: "h-[32%]",
    },
    {
      title: "Full Account Care",
      tag: "08 / Support",
      detail:
        "Daily monitoring of your Amazon Seller Central account to keep everything safe and healthy.",
      metric: "Safe Account",
      heightClass: "h-[42%]",
    },
    {
      title: "Simple Weekly Reports",
      tag: "09 / Reports",
      detail:
        "Clear weekly updates showing your total sales, costs, and net profit.",
      metric: "Weekly Updates",
      heightClass: "h-[26%]",
    },
  ],
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function HorizontalServicesSection({
  services,
}: {
  services?: SiteContentConfig["services"];
}) {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const darkBgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const whiteContentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const serviceColumns = services?.items?.length
    ? [
        services.items.slice(0, 3).map((item, i) => ({
          ...item,
          heightClass: AMAZON_SERVICE_COLUMNS[0][i]?.heightClass ?? "h-[33%]",
        })),
        services.items.slice(3, 6).map((item, i) => ({
          ...item,
          heightClass: AMAZON_SERVICE_COLUMNS[1][i]?.heightClass ?? "h-[33%]",
        })),
        services.items.slice(6, 9).map((item, i) => ({
          ...item,
          heightClass: AMAZON_SERVICE_COLUMNS[2][i]?.heightClass ?? "h-[33%]",
        })),
      ]
    : AMAZON_SERVICE_COLUMNS;

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let lastWidth = window.innerWidth;
    let scrollableDistance = 0;
    let maxTranslate = 0;

    const measure = () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;
      scrollableDistance = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      maxTranslate = Math.max(0, track.scrollWidth - window.innerWidth);
    };

    const updateHorizontalScroll = () => {
      rafId = 0;
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;

      const rect = wrapper.getBoundingClientRect();
      // Skip work when section is completely offscreen
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;

      const progress = prefersReducedMotion
        ? 0
        : clamp01(-rect.top / scrollableDistance);
      const tx = prefersReducedMotion ? 0 : -progress * maxTranslate;

      track.style.transform = `translate3d(${tx}px, 0, 0)`;

      // Pure GPU-composited black card scaleY wipe + white service text emergence
      darkBgRefs.current.forEach((bgEl, idx) => {
        const whiteEl = whiteContentRefs.current[idx];
        if (!bgEl || !whiteEl) return;

        const start = 0.06 + idx * 0.065;
        const cardRaw = prefersReducedMotion
          ? 1
          : clamp01((progress - start) / 0.16);
        const t = easeOutCubic(cardRaw);

        bgEl.style.transform = `scaleY(${t})`;
        bgEl.style.opacity = `${clamp01(t * 1.4)}`;

        const textY = (1 - t) * 18;
        whiteEl.style.opacity = `${clamp01((t - 0.15) / 0.85)}`;
        whiteEl.style.transform = `translate3d(0, ${textY}px, 0)`;
      });
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateHorizontalScroll);
      }
    };

    const handleResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
      schedule();
    };

    measure();
    updateHorizontalScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section
      id="services"
      ref={wrapperRef}
      aria-label="Amazon Wholesale Services Horizontal Showcase"
      className="relative z-20 h-[290svh] w-full bg-[#EAEAE6]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#EAEAE6]">
        <div
          ref={trackRef}
          className="flex h-full w-max items-stretch will-change-transform"
        >
          {/* ===================================================
              PANEL 1: LEFT EDITORIAL AMAZON WHOLESALE INTRO
              =================================================== */}
          <div className="flex h-full w-[92vw] shrink-0 flex-col justify-between border-r border-[#151513]/12 bg-[#EFEFEB] px-6 py-7 sm:w-[58vw] sm:px-14 sm:py-10 lg:w-[52vw]">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[#54544E]">
              <span>07 / Our Services</span>
              <span>Scroll Horizontally →</span>
            </div>

            <div className="my-auto flex flex-col items-center text-center">
              <span className="mb-3 rounded-full border border-[#151513]/15 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2F5220]">
                Amazon FBA Wholesale
              </span>
              <h2 className="font-serif text-[3.3rem] font-normal leading-[0.98] tracking-[-0.04em] text-[#151513] sm:text-[4.8rem] lg:text-[6.2rem]">
                Wholesale
                <br />
                Services<sup className="text-[1.2rem] align-super">®</sup>
              </h2>
              <p className="mt-5 max-w-[360px] text-[12.5px] leading-[1.6] text-[#54544E] sm:text-[13.5px]">
                Complete A-to-Z Amazon FBA Wholesale management—from brand
                approvals and distributor sourcing to 3PL prep and Buy Box
                scaling.
              </p>
            </div>

            <div className="flex items-center justify-between text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#54544E]">
              <span>FBA Automation</span>
              <span>US · UK · EU Marketplaces</span>
              <span>Est. 2026</span>
            </div>
          </div>

          {/* ===================================================
              PANEL 2: DARK-FRAMED 3-COLUMN AMAZON SERVICES GRID
              (Cards turn black on scroll & reveal white text)
              =================================================== */}
          <div className="grid h-full w-[215vw] shrink-0 grid-cols-3 gap-[5px] bg-[#151513] p-[5px] sm:w-[120vw] sm:gap-[6px] sm:p-[6px] lg:w-[82vw]">
            {serviceColumns.map((col, colIdx) => (
              <div
                key={`col-${colIdx}`}
                className="flex h-full flex-col gap-[6px]"
              >
                {col.map((tile, rowIdx) => {
                  const flatIdx = colIdx * 3 + rowIdx;
                  return (
                    <article
                      key={tile.title}
                      className={`group relative flex flex-col justify-between overflow-hidden bg-[#DADAD3] p-4 sm:p-5 ${tile.heightClass}`}
                    >
                      {/* Resting subtle tag before black wipe */}
                      <div className="relative z-0 flex items-center justify-between gap-2 opacity-40">
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#151513]">
                          {tile.tag}
                        </span>
                      </div>

                      {/* Pure GPU-composited Black Card Background + White Text */}
                      <div
                        ref={(el) => {
                          darkBgRefs.current[flatIdx] = el;
                        }}
                        style={{
                          transform: "scaleY(0)",
                          transformOrigin: "bottom",
                          opacity: 0,
                        }}
                        className="absolute inset-0 z-10 bg-[#111110] will-change-transform"
                      />
                      <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
                        <div
                          ref={(el) => {
                            whiteContentRefs.current[flatIdx] = el;
                          }}
                          style={{ opacity: 0 }}
                          className="flex h-full flex-col justify-between will-change-transform"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/65">
                              {tile.tag}
                            </span>
                            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[9.5px] font-semibold text-white">
                              {tile.metric}
                            </span>
                          </div>

                          <div className="my-auto py-2">
                            <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.02em] text-white sm:text-[18px]">
                              {tile.title}
                            </h3>
                            <p className="mt-1.5 line-clamp-3 text-[11px] leading-[1.5] text-white/75 sm:text-[12px]">
                              {tile.detail}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t border-white/15 pt-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/70">
                            <span>Done-For-You</span>
                            <span className="transition-transform duration-300 group-hover:translate-x-1">
                              →
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>

          {/* ===================================================
              PANEL 3: AMAZON FBA SCALING SPOTLIGHT
              =================================================== */}
          <div className="flex h-full w-[96vw] shrink-0 flex-col justify-between border-r border-[#151513]/12 bg-[#EFEFEB] px-6 py-7 sm:w-[68vw] sm:px-14 sm:py-10 lg:w-[58vw]">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[2.2rem] font-semibold uppercase leading-none tracking-[-0.04em] text-[#151513] sm:text-[3.4rem] lg:text-[4.2rem]">
                AMAZON FBA
              </h3>
              <span className="text-right text-[9.5px] font-medium uppercase leading-[1.4] tracking-[0.18em] text-[#54544E]">
                Verified Suppliers
                <br />
                &amp; Brand Direct
              </span>
            </div>

            <div className="my-5 flex flex-1 flex-col justify-between rounded-2xl border border-[#151513]/10 bg-[#DFDFDB] p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                <div>
                  <span className="block text-[1.9rem] font-semibold tracking-[-0.03em] text-[#151513] sm:text-[2.5rem]">
                    120+
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#54544E]">
                    Brand Accounts
                  </span>
                </div>
                <div>
                  <span className="block text-[1.9rem] font-semibold tracking-[-0.03em] text-[#151513] sm:text-[2.5rem]">
                    25%+
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#54544E]">
                    Avg Net ROI
                  </span>
                </div>
                <div>
                  <span className="block text-[1.9rem] font-semibold tracking-[-0.03em] text-[#151513] sm:text-[2.5rem]">
                    100%
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#54544E]">
                    FBA Prep Ready
                  </span>
                </div>
              </div>

              <p className="mt-6 max-w-[460px] text-[13px] leading-[1.6] text-[#4A4A44] sm:text-[14px]">
                We handle every step of your Amazon Wholesale store—supplier
                negotiation, invoice compliance, 3PL prep, Buy Box repricing,
                and weekly profit reporting.
              </p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="block text-[2.1rem] font-semibold leading-none tracking-[-0.04em] text-[#151513] sm:text-[3rem]">
                  /26
                </span>
                <span className="mt-1 block text-[2.1rem] font-semibold uppercase leading-none tracking-[-0.04em] text-[#151513] sm:text-[3rem]">
                  WHOLESALE
                </span>
              </div>

              <a
                href="#catalog"
                className="inline-flex items-center gap-3 border border-[#151513] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#151513] transition-colors hover:bg-[#151513] hover:text-[#EFEFEB]"
              >
                Start Wholesale <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {/* ===================================================
              PANEL 4: CLOSING PARTNER FRAME
              =================================================== */}
          <div className="flex h-full w-[88vw] shrink-0 flex-col justify-between bg-[#151513] p-6 text-[#EFEFEB] sm:w-[44vw] lg:w-[36vw]">
            <div className="text-[2rem] font-semibold uppercase leading-none tracking-[-0.04em] text-[#EFEFEB] sm:text-[2.8rem]">
              SCALE FBA
            </div>

            <div className="my-auto rounded-2xl border border-white/10 bg-[#22221F] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8BB370]">
                Full Store Automation
              </p>
              <p className="mt-3 text-[15px] leading-[1.55] text-[#EFEFEB]/90">
                Ready to launch or scale your Amazon Wholesale account with
                authorized US &amp; UK distributors?
              </p>
              <a
                href="#catalog"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#EFEFEB] px-5 py-2 text-[11.5px] font-semibold text-[#151513] transition-opacity hover:opacity-85"
              >
                Explore Products →
              </a>
            </div>

            <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em] text-[#EFEFEB]/70">
              <span>US · UK · EU</span>
              <span>Done-For-You FBA</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
