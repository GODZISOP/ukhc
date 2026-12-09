"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { SiteContentConfig } from "@/lib/store";

interface FaqItem {
  number: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    number: "01",
    question: "Where do your wholesale products come from?",
    answer:
      "We buy directly from trusted brands and authorized distributors in the US, UK, and Europe. Every order comes with official invoices so you can safely sell on Amazon.",
  },
  {
    number: "02",
    question: "How many units do I need to order to start?",
    answer:
      "You can start small—most wholesale products in our catalog start at just 12 to 36 units, making it easy for both new and experienced sellers.",
  },
  {
    number: "03",
    question: "Do you pack, label, and ship directly to Amazon?",
    answer:
      "Yes! Our warehouse team checks every box, adds the required Amazon barcode labels, and ships your stock straight to Amazon fulfillment centers within 48 hours.",
  },
  {
    number: "04",
    question: "How much profit can I make per product?",
    answer:
      "We focus on steady, fast-selling items that target 25% or higher net profit after all Amazon fees and shipping costs.",
  },
  {
    number: "05",
    question: "Is it safe for my Amazon Seller account?",
    answer:
      "Yes. Because we only use authorized suppliers and provide real brand invoices, your Amazon account stays safe and compliant.",
  },
  {
    number: "06",
    question: "How can I get a price list or sample order?",
    answer:
      "Click any product in the catalog above to see bulk pricing tiers, add items to your quote, or contact us at info@ukhegloballlc.com.",
  },
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function FaqSection({
  faqs,
}: {
  faqs?: SiteContentConfig["faqs"];
}) {
  const faqItems = faqs?.items?.length ? faqs.items : FAQ_ITEMS;
  const faqHeading = faqs?.heading ?? "Clear answers, direct process.";
  const faqSubtext =
    faqs?.subtext ??
    "Everything you need to know about wholesale sourcing, Amazon FBA management, and getting started.";

  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;

    const updateFaqEntrance = () => {
      rafId = 0;
      const sectionEl = sectionRef.current;
      const headerEl = headerRef.current;
      if (!sectionEl || !headerEl) return;

      const vh = window.innerHeight;
      const rect = sectionEl.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const top = rect.top;
      const raw = prefersReducedMotion
        ? 1
        : clamp01((vh * 0.94 - top) / (vh * 0.65));

      const tHeader = easeOutCubic(clamp01(raw / 0.6));
      headerEl.style.opacity = `${clamp01(tHeader * 1.2)}`;
      headerEl.style.transform = `translate3d(0, ${(1 - tHeader) * 40}px, 0)`;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const start = 0.08 + idx * 0.09;
        const p = prefersReducedMotion
          ? 1
          : clamp01((raw - start) / 0.34);
        const e = easeOutCubic(p);
        el.style.opacity = `${clamp01(p * 1.25)}`;
        el.style.transform = `translate3d(0, ${(1 - e) * 48}px, 0)`;
      });
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFaqEntrance);
      }
    };

    updateFaqEntrance();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      id="faqs"
      ref={sectionRef}
      aria-label="Frequently Asked Questions"
      className="relative z-20 w-full bg-[#DFDFDB] pt-24 pb-16 sm:pt-32 sm:pb-20"
    >
      <div className="mx-auto max-w-[1140px] px-6 sm:px-10 lg:px-14">
        {/* Vertical Section Header */}
        <div
          ref={headerRef}
          className="flex flex-col justify-between gap-6 border-b border-[#151513]/12 pb-10 will-change-transform md:flex-row md:items-end"
        >
          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#54544E]">
              08 / Frequently Asked
            </span>
            <h2 className="mt-3 font-serif text-[2.4rem] italic font-normal leading-[1.02] tracking-[-0.02em] text-[#151513] sm:text-[3.2rem] md:text-[3.8rem]">
              {faqHeading}
            </h2>
          </div>

          <p className="max-w-[330px] text-[13px] leading-[1.6] text-[#54544E] sm:text-[14px]">
            {faqSubtext}
          </p>
        </div>

        {/* Vertical Animated Accordion Stack */}
        <div className="mt-10 flex flex-col gap-3">
          {faqItems.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.number}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="will-change-transform"
              >
                <div
                  className={`overflow-hidden rounded-2xl border transition-colors duration-400 ${
                    isOpen
                      ? "border-[#111110] bg-[#111110] text-white shadow-[0_18px_42px_rgba(17,17,16,0.16)]"
                      : "border-[#151513]/10 bg-[#E7E7E3] text-[#151513] hover:border-[#151513]/25 hover:bg-[#ECECE8]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left sm:px-8 sm:py-6"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        className={`text-[11px] font-semibold tracking-[0.14em] transition-colors duration-300 ${
                          isOpen ? "text-white/55" : "text-[#54544E]"
                        }`}
                      >
                        {item.number}
                      </span>
                      <span className="text-[15px] font-semibold tracking-[-0.015em] sm:text-[17px]">
                        {item.question}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[15px] leading-none transition-all duration-300 ${
                        isOpen
                          ? "rotate-45 border-white/25 bg-white/10 text-white"
                          : "border-[#151513]/15 text-[#151513]"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  {/* Smooth CSS Grid Height Expand */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[760px] px-6 pb-6 pl-[3.25rem] text-[13px] leading-[1.65] text-white/78 sm:px-8 sm:pb-7 sm:pl-[4.25rem] sm:text-[14px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
