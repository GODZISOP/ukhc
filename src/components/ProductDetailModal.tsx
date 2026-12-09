"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CatalogProduct } from "@/data/products";

interface ProductDetailModalProps {
  product: CatalogProduct;
  originRect: DOMRect | null;
  isSelected: boolean;
  selectedCount: number;
  onToggleQuote: (id: string) => void;
  onClose: () => void;
}

const VIEW_TABS = ["Front", "Studio", "Detail"] as const;

export function ProductDetailModal({
  product,
  originRect,
  isSelected,
  selectedCount,
  onToggleQuote,
  onClose,
}: ProductDetailModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [activeViewIdx, setActiveViewIdx] = useState(0);

  const activeTier = product.tiers[selectedTierIdx] ?? product.tiers[0];
  const marginPct = Math.round(
    ((product.msrp - activeTier.unitPrice) / product.msrp) * 100
  );

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const backdropEl = backdropRef.current;
    const topBarEl = topBarRef.current;
    const heroEl = heroImageRef.current;
    const leftEl = leftPanelRef.current;
    const rightEl = rightPanelRef.current;

    if (prefersReducedMotion || !backdropEl || !heroEl) {
      onClose();
      return;
    }

    if (topBarEl) {
      topBarEl.style.transition = "opacity 0.2s ease";
      topBarEl.style.opacity = "0";
    }
    if (leftEl) {
      leftEl.style.transition = "opacity 0.22s ease, transform 0.28s ease";
      leftEl.style.opacity = "0";
      leftEl.style.transform = "translate3d(28px, 0, 0)";
    }
    if (rightEl) {
      rightEl.style.transition = "opacity 0.22s ease, transform 0.28s ease";
      rightEl.style.opacity = "0";
      rightEl.style.transform = "translate3d(-28px, 0, 0)";
    }

    if (originRect) {
      const targetRect = heroEl.getBoundingClientRect();
      const dx =
        originRect.left +
        originRect.width / 2 -
        (targetRect.left + targetRect.width / 2);
      const dy =
        originRect.top +
        originRect.height / 2 -
        (targetRect.top + targetRect.height / 2);
      const scaleX = Math.max(0.28, originRect.width / targetRect.width);
      heroEl.style.transition =
        "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease 0.1s";
      heroEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scaleX})`;
      heroEl.style.opacity = "0";
    }

    backdropEl.style.transition = "opacity 0.36s ease";
    backdropEl.style.opacity = "0";

    window.setTimeout(() => {
      onClose();
    }, 360);
  }, [onClose, originRect]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [handleClose]);

  // Seamless in-place FLIP growth: product grows from card, detail panels form outward around it
  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const heroEl = heroImageRef.current;
    const backdropEl = backdropRef.current;
    const topBarEl = topBarRef.current;
    const leftEl = leftPanelRef.current;
    const rightEl = rightPanelRef.current;
    if (!heroEl || !backdropEl || !topBarEl || !leftEl || !rightEl) return;

    if (prefersReducedMotion || !originRect) {
      backdropEl.style.opacity = "1";
      topBarEl.style.opacity = "1";
      heroEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      leftEl.style.opacity = "1";
      leftEl.style.transform = "translate3d(0, 0, 0)";
      rightEl.style.opacity = "1";
      rightEl.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const targetRect = heroEl.getBoundingClientRect();
    const dx =
      originRect.left +
      originRect.width / 2 -
      (targetRect.left + targetRect.width / 2);
    const dy =
      originRect.top +
      originRect.height / 2 -
      (targetRect.top + targetRect.height / 2);
    const scaleX = Math.max(0.28, originRect.width / targetRect.width);

    // Start: product sits at its exact card position, panels collapsed inward behind it
    backdropEl.style.opacity = "0";
    topBarEl.style.opacity = "0";

    leftEl.style.opacity = "0";
    leftEl.style.transform = "translate3d(44px, 0, 0) scale(0.96)";

    rightEl.style.opacity = "0";
    rightEl.style.transform = "translate3d(-44px, 0, 0) scale(0.96)";

    heroEl.style.transition = "none";
    heroEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scaleX})`;

    heroEl.getBoundingClientRect();

    requestAnimationFrame(() => {
      // Softly frost/blend the catalog behind while product grows larger
      backdropEl.style.transition =
        "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
      backdropEl.style.opacity = "1";

      heroEl.style.transition =
        "transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)";
      heroEl.style.transform = "translate3d(0, 0, 0) scale(1)";

      topBarEl.style.transition =
        "opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.18s";
      topBarEl.style.opacity = "1";

      // Detail panels bloom outward from the growing product
      leftEl.style.transition =
        "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.24s, transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.24s";
      leftEl.style.opacity = "1";
      leftEl.style.transform = "translate3d(0, 0, 0) scale(1)";

      rightEl.style.transition =
        "opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.28s, transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0.28s";
      rightEl.style.opacity = "1";
      rightEl.style.transform = "translate3d(0, 0, 0) scale(1)";
    });
  }, [originRect]);

  const viewFilterClass =
    activeViewIdx === 1
      ? "scale-105 contrast-105"
      : activeViewIdx === 2
      ? "scale-115 -rotate-3"
      : "scale-100";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
      className="fixed inset-0 z-50 overflow-y-auto"
    >
      {/* Frosted Studio Canvas so it feels like expanding in place, not changing pages */}
      <div
        ref={backdropRef}
        className="min-h-full w-full bg-[#DFDFDB]/88 backdrop-blur-xl"
      >
        {/* Top Modal Bar */}
        <div
          ref={topBarRef}
          className="mx-auto flex max-w-[1380px] items-center justify-between px-6 py-5 sm:px-10 lg:px-14"
        >
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-2 rounded-full border border-[#151513]/15 bg-[#EFEFE9]/90 px-4 py-1.5 text-[12px] font-medium text-[#151513] transition-colors hover:bg-white"
          >
            <span aria-hidden="true">←</span> Back to Catalog
          </button>

          <span className="hidden text-[15px] font-semibold tracking-[-0.03em] text-[#151513] sm:inline">
            Thornfield
          </span>

          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#151513]">
            <span>Quote Bag</span>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#151513] px-2 text-[10.5px] text-[#F5F5F2]">
              {selectedCount}
            </span>
          </div>
        </div>

        {/* Main 3-Column Editorial Stage */}
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-10 px-6 pt-4 pb-14 sm:px-10 lg:min-h-[calc(100svh-84px)] lg:grid-cols-[1fr_minmax(320px,460px)_1fr] lg:gap-8 lg:px-14">
          {/* LEFT PANEL: Blooms outward to the left */}
          <div
            ref={leftPanelRef}
            className="order-2 flex flex-col items-start will-change-transform lg:order-1"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#54544E]">
              {product.category} · {product.moq}
            </span>

            <h2 className="mt-2.5 text-[2.25rem] font-semibold leading-[1.03] tracking-[-0.035em] text-[#151513] sm:text-[2.85rem] lg:text-[3.25rem]">
              {product.taglineTop}
              <br />
              <span className="text-[#6E6C60]">{product.taglineBottom}</span>
            </h2>

            <p className="mt-2 text-[14px] font-medium text-[#151513]">
              {product.name}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onToggleQuote(product.id)}
                className={`inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-[12.5px] font-medium transition-all ${
                  isSelected
                    ? "bg-[#2F5220] text-[#F7F7F4]"
                    : "bg-[#151513] text-[#F7F7F4] hover:opacity-90"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-current"
                />
                {isSelected ? "Added to Quote ✓" : "Add to Quote"}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="border-b border-[#151513]/40 pb-0.5 text-[12.5px] font-medium text-[#151513] transition-opacity hover:opacity-70"
              >
                View all catalog
              </button>
            </div>

            <div className="mt-10 w-full max-w-[300px] divide-y divide-[#151513]/12 border-y border-[#151513]/12">
              {product.highlights.map((text, idx) => (
                <div
                  key={text}
                  className="flex items-center justify-between py-3 text-[12px] font-medium text-[#2A2A27]"
                >
                  <span>{text}</span>
                  <span
                    aria-hidden="true"
                    className="text-[11px] text-[#54544E]"
                  >
                    {idx === 0 ? "✦" : idx === 1 ? "◎" : "◈"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CENTER STAGE: Enlarged Clicked Product */}
          <div className="order-1 flex flex-col items-center justify-center lg:order-2">
            <div
              ref={heroImageRef}
              className="relative z-20 flex aspect-square w-[220px] items-center justify-center will-change-transform sm:w-[360px] lg:w-[440px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 h-9 w-[72%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(21,21,19,0.22)_0%,transparent_72%)] blur-lg"
              />
              <Image
                src={product.imageSrc}
                alt={product.name}
                width={640}
                height={640}
                priority
                className={`relative z-10 h-full w-full select-none object-contain transition-transform duration-300 drop-shadow-[0_24px_40px_rgba(21,21,19,0.16)] ${
                  product.blendMultiply ? "mix-blend-multiply" : ""
                } ${viewFilterClass}`}
              />
            </div>
          </div>

          {/* RIGHT PANEL: Blooms outward to the right */}
          <div
            ref={rightPanelRef}
            className="order-3 flex flex-col items-start will-change-transform lg:items-end lg:text-right"
          >
            <div className="flex items-center gap-2.5">
              {VIEW_TABS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveViewIdx(idx)}
                  aria-label={`${label} view`}
                  className={`flex h-16 w-16 flex-col items-center justify-center overflow-hidden rounded-xl border bg-[#EAEAE6]/90 p-1.5 transition-all ${
                    activeViewIdx === idx
                      ? "border-[#151513] shadow-sm"
                      : "border-[#151513]/12 opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={product.imageSrc}
                    alt=""
                    width={80}
                    height={80}
                    className={`h-full w-full object-contain ${
                      product.blendMultiply ? "mix-blend-multiply" : ""
                    } ${
                      idx === 1
                        ? "scale-110"
                        : idx === 2
                        ? "scale-125 -rotate-6"
                        : ""
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="mt-6 w-full max-w-[320px]">
              <div className="flex items-center justify-between text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#54544E]">
                <span>Wholesale Tier (Units)</span>
                <span className="text-[#2F5220]">{marginPct}% Margin</span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2 lg:justify-end">
                {product.tiers.map((tier, idx) => (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() => setSelectedTierIdx(idx)}
                    className={`rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold transition-all ${
                      selectedTierIdx === idx
                        ? "border-[#151513] bg-[#151513] text-[#F5F5F2]"
                        : "border-[#151513]/15 bg-[#EAEAE6] text-[#151513] hover:border-[#151513]/35"
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex items-baseline justify-between border-y border-[#151513]/12 py-3">
                <div>
                  <span className="text-[26px] font-semibold tracking-[-0.03em] text-[#151513]">
                    ${activeTier.unitPrice.toFixed(2)}
                  </span>
                  <span className="ml-1 text-[11px] text-[#54544E]">
                    / unit
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-[#54544E] line-through">
                    MSRP ${product.msrp.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-medium text-[#151513]">
                    Min order: $
                    {(activeTier.units * activeTier.unitPrice).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-5 max-w-[310px] text-[13px] leading-[1.6] text-[#54544E]">
              {product.description}
            </p>

            <div className="mt-8 hidden items-end gap-2 lg:flex">
              <span className="mb-1 text-[11px] font-medium text-[#6E6C60]">
                /
              </span>
              <p className="text-left text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] text-[#151513]">
                {product.editorialStamp[0]}
                <br />
                {product.editorialStamp[1]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
