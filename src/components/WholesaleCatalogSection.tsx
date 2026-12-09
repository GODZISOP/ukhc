"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { CATALOG_ITEMS, type CatalogProduct } from "@/data/products";
import { ProductDetailModal } from "./ProductDetailModal";

const CATEGORIES = [
  "All",
  "Skincare",
  "Audio & Tech",
  "Accessories",
  "Footwear",
] as const;

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function WholesaleCatalogSection({
  products = CATALOG_ITEMS,
}: {
  products?: CatalogProduct[];
}) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeDetail, setActiveDetail] = useState<{
    product: CatalogProduct;
    rect: DOMRect | null;
  } | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const leftHeaderRef = useRef<HTMLDivElement>(null);
  const rightHeaderRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;

    const updateHeaderEntrance = () => {
      rafId = 0;
      const sectionEl = sectionRef.current;
      const contentEl = contentWrapperRef.current;
      const leftEl = leftHeaderRef.current;
      const rightEl = rightHeaderRef.current;
      const gridEl = gridRef.current;
      if (!sectionEl || !contentEl || !leftEl || !rightEl || !gridEl) return;

      const vh = window.innerHeight;
      const sectionRect = sectionEl.getBoundingClientRect();
      // Skip work when catalog section is completely offscreen
      if (sectionRect.bottom < -120 || sectionRect.top > vh + 120) return;

      const sectionTop = sectionRect.top;
      const sectionBottom = sectionRect.bottom;
      const gridTop = gridEl.getBoundingClientRect().top;

      // Zoom the product section only after user scrolls past its bottom into the video
      const exitRaw = prefersReducedMotion
        ? 0
        : clamp01((vh * 0.45 - sectionBottom) / (vh * 0.45));
      const exitZoom = 1 + exitRaw * 0.1;
      const exitOpacity = clamp01(1 - exitRaw * 0.75);
      contentEl.style.transform = `scale(${exitZoom})`;
      contentEl.style.opacity = `${exitOpacity}`;

      const isMobile = window.innerWidth < 768;
      const slideDist = isMobile ? 76 : 240;

      // Header slides in unmistakably from far left and far right
      const headerRaw = prefersReducedMotion
        ? 1
        : clamp01((vh * 0.92 - sectionTop) / (vh * 0.56));
      const tHeader = easeOutCubic(headerRaw);

      const leftX = (1 - tHeader) * -slideDist;
      const rightX = (1 - tHeader) * slideDist;
      const headerScale = 0.94 + 0.06 * tHeader;
      const headerOp = clamp01(tHeader * 1.15);

      leftEl.style.opacity = `${headerOp}`;
      leftEl.style.transform = `translate3d(${leftX}px, 0, 0) scale(${headerScale})`;

      rightEl.style.opacity = `${headerOp}`;
      rightEl.style.transform = `translate3d(${rightX}px, 0, 0) scale(${headerScale})`;

      // Cards wait until the grid itself enters the viewport, then stagger 1-by-1
      const gridRaw = prefersReducedMotion
        ? 1
        : clamp01((vh * 0.92 - gridTop) / (vh * 0.72));

      cardRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const cardStart = idx * 0.13;
        const cardProgress = prefersReducedMotion
          ? 1
          : clamp01((gridRaw - cardStart) / 0.3);
        const cardEase = easeOutCubic(cardProgress);
        const y = (1 - cardEase) * 90;
        const sc = 0.88 + 0.12 * cardEase;

        cardEl.style.opacity = `${clamp01(cardProgress * 1.2)}`;
        cardEl.style.transform = `translate3d(0, ${y}px, 0) scale(${sc})`;
      });
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateHeaderEntrance);
      }
    };

    updateHeaderEntrance();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [activeCategory]);

  const visibleItems =
    activeCategory === "All"
      ? products
      : products.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openProductDetail = (product: CatalogProduct, idx: number) => {
    const thumbEl = thumbRefs.current[idx];
    const rect = thumbEl ? thumbEl.getBoundingClientRect() : null;
    setActiveDetail({ product, rect });
  };

  return (
    <section
      id="catalog"
      ref={sectionRef}
      aria-label="Wholesale Product Catalog"
      className="relative z-10 w-full overflow-x-clip bg-[#DFDFDB] py-24 sm:py-32"
    >
      <div
        ref={contentWrapperRef}
        className="mx-auto max-w-[1360px] px-6 will-change-transform sm:px-10 lg:px-14"
      >
        {/* Top Split Editorial Header (left & right slide in from corners on scroll) */}
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div
            ref={leftHeaderRef}
            className="max-w-[540px] will-change-transform"
          >
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#54544E]">
              05 / Wholesale Catalog
            </span>
            <h2 className="mt-3 font-serif text-[2.25rem] font-normal uppercase leading-[1.02] tracking-[-0.02em] text-[#151513] sm:text-[3rem] md:text-[3.5rem]">
              Curated Goods,
              <br />
              Direct Pricing.
            </h2>
          </div>

          <div
            ref={rightHeaderRef}
            className="max-w-[340px] will-change-transform"
          >
            <p className="text-[13px] leading-[1.6] text-[#54544E] sm:text-[14px]">
              Click any product to inspect wholesale tiers, specs, and margins—
              stocked for direct dispatch with low minimums.
            </p>

            {/* Category Filter Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[-0.01em] transition-colors ${
                      isActive
                        ? "bg-[#151513] text-[#F5F5F2]"
                        : "border border-[#151513]/14 bg-[#E8E8E4] text-[#3A3A36] hover:border-[#151513]/30 hover:text-[#151513]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Staggered Rounded Showcase Grid */}
        <div
          ref={gridRef}
          className="mt-14 grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 xl:grid-cols-6"
        >
          {visibleItems.map((item, idx) => {
            const isSelected = selectedIds.includes(item.id);
            const marginPct = Math.round(
              ((item.msrp - item.wholesalePrice) / item.msrp) * 100
            );

            return (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => openProductDetail(item, idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProductDetail(item, idx);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[26px] border border-[#151513]/10 bg-[linear-gradient(180deg,#D5D4CE_0%,#C9C8C1_100%)] p-4 shadow-[0_14px_34px_rgba(21,21,19,0.06)] will-change-transform transition-shadow duration-300 hover:border-[#151513]/30 hover:shadow-[0_22px_48px_rgba(21,21,19,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151513] ${item.staggerClass}`}
              >
                {/* Top Meta */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#EFEFE9]/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-[#151513]">
                      {item.moq}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#2F5220]">
                      {marginPct}% margin
                    </span>
                  </div>

                  {/* Product Visual */}
                  <div
                    ref={(el) => {
                      thumbRefs.current[idx] = el;
                    }}
                    className="relative my-5 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#E3E2DC]/65 p-3"
                  >
                    <Image
                      src={item.imageSrc}
                      alt={item.name}
                      width={400}
                      height={400}
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 220px"
                      className={`h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 ${
                        item.blendMultiply ? "mix-blend-multiply" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Title + Pricing + Action */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#54544E]">
                    {item.category}
                  </p>
                  <h3 className="mt-1 text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#151513]">
                    {item.name}
                  </h3>

                  <div className="mt-3 flex items-baseline justify-between border-t border-[#151513]/10 pt-3">
                    <div>
                      <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#151513]">
                        ${item.wholesalePrice.toFixed(2)}
                      </span>
                      <span className="ml-1 text-[10.5px] text-[#54544E]">
                        / unit
                      </span>
                    </div>
                    <span className="text-[11px] text-[#54544E] line-through">
                      MSRP ${item.msrp.toFixed(0)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleItem(item.id);
                    }}
                    className={`mt-3 w-full rounded-full py-2 text-[11.5px] font-medium tracking-[-0.01em] transition-all ${
                      isSelected
                        ? "bg-[#2F5220] text-[#F7F7F4]"
                        : "bg-[#F2F2EE]/90 text-[#151513] hover:bg-white"
                    }`}
                  >
                    {isSelected ? "Added to Quote ✓" : "Add to Quote"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Quote Summary Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#151513]/10 bg-[#E7E7E3]/90 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[13px] font-semibold text-[#151513]">
              {selectedIds.length === 0
                ? "Click any product card to view details & wholesale pricing"
                : `${selectedIds.length} product${
                    selectedIds.length > 1 ? "s" : ""
                  } selected for wholesale inquiry`}
            </p>
            <p className="mt-0.5 text-[12px] text-[#54544E]">
              Worldwide fulfillment · Net-30 terms available for verified
              retailers
            </p>
          </div>
          <a
            href="#wholesale"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#151513] px-5 py-2.5 text-[12px] font-medium text-[#F5F5F2] transition-opacity hover:opacity-85"
          >
            {selectedIds.length > 0
              ? `Request Quote (${selectedIds.length})`
              : "Back to Orbit"}
          </a>
        </div>
      </div>

      {/* Expanded Product Detail Modal */}
      {activeDetail && (
        <ProductDetailModal
          product={activeDetail.product}
          originRect={activeDetail.rect}
          isSelected={selectedIds.includes(activeDetail.product.id)}
          selectedCount={selectedIds.length}
          onToggleQuote={toggleItem}
          onClose={() => setActiveDetail(null)}
        />
      )}
    </section>
  );
}
