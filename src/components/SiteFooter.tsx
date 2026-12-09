import Link from "next/link";
import type { SiteSettings } from "@/lib/store";

const FOOTER_LINKS = [
  { label: "Collections", href: "#collections" },
  { label: "Wholesale Orbit", href: "#wholesale" },
  { label: "Catalog", href: "#catalog" },
  { label: "Services", href: "#services" },
  { label: "FAQs", href: "#faqs" },
  { label: "Contact", href: "#contact" },
];

export function SiteFooter({ settings }: { settings?: SiteSettings }) {
  const companyName = settings?.companyName ?? "UKHE Global LLC";
  const email = settings?.email ?? "info@ukhegloballlc.com";
  const phone = settings?.phone ?? "+966 50 9592864";
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const footerDesc =
    settings?.footerDescription ??
    "Curated wholesale distribution & Amazon FBA management operated by UKHE Global LLC across US, UK, EU, and GCC markets.";

  return (
    <footer className="relative z-20 w-full bg-[#111110] text-[#EAEAE6]">
      <div className="mx-auto max-w-[1360px] px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-12 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Brand & Email */}
          <div>
            <Link
              href="/"
              className="text-[22px] font-semibold tracking-[-0.035em] text-white"
            >
              {companyName}
            </Link>
            <p className="mt-3 max-w-[320px] text-[13px] leading-[1.6] text-white/65">
              {footerDesc}
            </p>
            <div className="mt-4 flex flex-col gap-1.5">
              <a
                href={`mailto:${email}`}
                className="inline-block text-[14px] font-medium text-white underline decoration-white/30 underline-offset-4 transition-opacity hover:opacity-80"
              >
                {email}
              </a>
              <a
                href={telHref}
                className="inline-block text-[14px] font-medium text-white/85 transition-opacity hover:opacity-80"
              >
                {phone}
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
              Navigation
            </span>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-6 text-[13px]">
              {FOOTER_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Wholesale Markets */}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
              Wholesale &amp; FBA
            </span>
            <ul className="mt-4 space-y-2.5 text-[13px] text-white/75">
              <li>US · UK · EU Marketplaces</li>
              <li>Authorized Brand Distribution</li>
              <li>3PL Prep &amp; FNSKU Fulfillment</li>
              <li>
                <a
                  href={telHref}
                  className="text-white/85 transition-opacity hover:opacity-75"
                >
                  {phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="text-white transition-opacity hover:opacity-75"
                >
                  {email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-[11px] uppercase tracking-[0.16em] text-white/50 sm:flex-row sm:items-center">
          <span>© 2026 {companyName} · Thornfield. All rights reserved.</span>
          <a
            href="#"
            className="text-white/80 transition-colors hover:text-white"
          >
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
