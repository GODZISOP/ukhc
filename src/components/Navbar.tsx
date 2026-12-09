"use client";

import { useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "About", href: "#collections" },
  { label: "Shop", href: "#catalog" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ brandName = "Thornfield" }: { brandName?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-30 w-full">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-6 sm:px-10 lg:px-14"
      >
        <Link
          href="/"
          className="text-[18px] font-semibold tracking-[-0.035em] text-[#151513] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151513]"
        >
          {brandName}
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="text-[13px] font-medium tracking-[-0.01em] text-[#2A2A27]/85 transition-colors hover:text-[#151513] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151513]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#151513]/15 bg-[#F2F2EE]/70 text-[#151513] transition-colors hover:bg-[#F2F2EE] md:hidden"
        >
          <span className="sr-only">Menu</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path
                d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2.5 5H13.5M2.5 11H13.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          id="mobile-nav"
          className="mx-6 rounded-2xl border border-[#151513]/10 bg-[#ECECE8]/95 p-5 shadow-lg backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col gap-3.5">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block text-[15px] font-medium text-[#151513] transition-opacity hover:opacity-70"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
