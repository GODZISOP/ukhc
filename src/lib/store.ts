import os from "os";
import { promises as fs } from "fs";
import path from "path";
import { CATALOG_ITEMS, type CatalogProduct } from "@/data/products";

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: "New" | "Reviewed";
  createdAt: string;
}

export interface ManagedWebsite {
  slug: string;
  domain: string;
  name: string;
  config: {
    companyName: string;
    email: string;
    phonePrimary: string;
    heroTitle: string;
    heroSubtitle: string;
    aboutMission: string;
    contactTagline: string;
    footerDescription: string;
  };
  updatedAt: string;
}

export interface SiteContentConfig {
  hero: {
    brandName: string;
    headline: string;
    subtext: string;
    ctaLabel: string;
  };
  reasons: {
    heading: string;
    items: { title: string; description: string }[];
  };
  orbitAndMarquee: {
    orbitBadge: string;
    orbitHeading: string;
    orbitSubtext: string;
    marqueeRow1: string;
    marqueeRow2: string;
    marqueeFooterLeft: string;
    marqueeFooterRight: string;
  };
  services: {
    badge: string;
    heading: string;
    subtext: string;
    items: { tag: string; metric: string; title: string; detail: string }[];
  };
  faqs: {
    heading: string;
    subtext: string;
    items: { number: string; question: string; answer: string }[];
  };
}

export interface SiteSettings {
  companyName: string;
  email: string;
  phone: string;
  aboutText: string;
  footerDescription: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export interface AdminStore {
  websites: ManagedWebsite[];
  inquiries: InquiryRecord[];
  products: CatalogProduct[];
  content: SiteContentConfig;
  settings: SiteSettings;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const TMP_STORE_PATH = path.join(os.tmpdir(), "ukhc-store.json");

const DEFAULT_CONTENT: SiteContentConfig = {
  hero: {
    brandName: "Thornfield",
    headline: "The skin remembers what the body forgets.",
    subtext:
      "A deeply nourishing, organic body cream crafted with wildcrafted botanicals, cold-pressed oils, and rich shea butter to restore, soften, and calm your skin.",
    ctaLabel: "See Collections",
  },
  reasons: {
    heading: "Reasons to love Thornfield",
    items: [
      {
        title: "PRO-PLANET",
        description:
          "Refillable apothecary glass and wildcrafted sourcing keep nature thriving.",
      },
      {
        title: "CONVENIENT",
        description:
          "Small-batch body care delivered straight to your door whenever you need.",
      },
      {
        title: "24HR HYDRATION",
        description:
          "Rich shea and cold-pressed botanicals leave skin deeply nourished for 24hrs.",
      },
      {
        title: "PLANT POWERED",
        description:
          "All natural, free from parabens, silicones, and 100% vegan.",
      },
    ],
  },
  orbitAndMarquee: {
    orbitBadge: "Wholesale Collection",
    orbitHeading: "Five rituals, one complete line",
    orbitSubtext:
      "Built around our signature body cream—discover the five wholesale-ready formulations crafted for spas, boutiques, and modern apothecaries.",
    marqueeRow1: "THORNFIELD RENEWAL · RADIANT SKIN ·",
    marqueeRow2: "SCIENCE MEETS NATURE · BOTANICAL CARE ·",
    marqueeFooterLeft: "Restore · Soften · Hydrate",
    marqueeFooterRight: "200 ML · 6.7 FL.OZ",
  },
  services: {
    badge: "Amazon FBA Wholesale",
    heading: "Wholesale Services",
    subtext:
      "Complete A-to-Z Amazon FBA Wholesale management—from brand approvals and distributor sourcing to 3PL prep and Buy Box scaling.",
    items: [
      {
        tag: "01 / Research",
        metric: "25%+ Target ROI",
        title: "Profitable Product Hunting",
        detail:
          "Keepa & Buy Box history audits, BSR velocity checks, and 25%+ net ROI filtering.",
      },
      {
        tag: "02 / Approvals",
        metric: "Direct Brand LOAs",
        title: "Brand & Distributor Accounts",
        detail:
          "Direct outreach to authorized US & UK distributors with trade accounts & LOAs.",
      },
      {
        tag: "03 / Compliance",
        metric: "100% Compliant",
        title: "Category & Brand Ungating",
        detail:
          "Invoice-backed category & brand approvals to unlock high-demand FBA niches.",
      },
      {
        tag: "04 / Sourcing",
        metric: "Tiered MOQ Savings",
        title: "Bulk Inventory Sourcing",
        detail:
          "MOQ negotiation, volume tier discounts, and verified supplier vetting.",
      },
      {
        tag: "05 / Logistics",
        metric: "48hr Turnaround",
        title: "3PL Prep & FNSKU Labeling",
        detail:
          "Full inspection, poly-bagging, bundle kitting, and Amazon FBA inbound shipments.",
      },
      {
        tag: "06 / Inventory",
        metric: "Zero Stockouts",
        title: "Restock & IPI Optimization",
        detail:
          "Automated reorder forecasting to prevent stockouts and storage overages.",
      },
      {
        tag: "07 / Buy Box",
        metric: "Max Buy Box %",
        title: "Repricing & Buy Box Share",
        detail:
          "Smart repricer rules that win the Buy Box without triggering price wars.",
      },
      {
        tag: "08 / Account",
        metric: "A+ Account Health",
        title: "Seller Central Management",
        detail:
          "Account health protection, suppressed listing fixes, and IP claim prevention.",
      },
      {
        tag: "09 / Analytics",
        metric: "Weekly Reports",
        title: "Weekly P&L & ROI Reporting",
        detail:
          "Transparent unit economics, Amazon payout tracking, and capital scaling plan.",
      },
    ],
  },
  faqs: {
    heading: "Clear answers, direct process.",
    subtext:
      "Everything you need to know about wholesale sourcing, Amazon FBA management, and getting started.",
    items: [
      {
        number: "01",
        question: "How do you source authorized Amazon Wholesale brands?",
        answer:
          "We partner directly with verified US, UK, and EU brand owners and authorized wholesale distributors. Every SKU comes with clean commercial invoices and Letters of Authorization (LOAs) suitable for Amazon brand and category ungating.",
      },
      {
        number: "02",
        question: "What is the minimum capital or MOQ to start?",
        answer:
          "Catalog wholesale orders start from 12–36 units depending on the product tier. For full Done-For-You Amazon FBA Wholesale store management, most partners begin with a comfortable inventory budget that supports multi-brand diversification.",
      },
      {
        number: "03",
        question: "Do you handle 3PL prep, FNSKU labeling, and FBA inbound?",
        answer:
          "Yes. All inventory is received at our 3PL prep facility, inspected for quality, poly-bagged or bundled as needed, labeled with FNSKU barcodes, and shipped directly into Amazon FBA fulfillment centers within 48 hours.",
      },
      {
        number: "04",
        question: "What net ROI and Buy Box share can I expect?",
        answer:
          "We filter products using Keepa historical data, BSR velocity, and competition analysis—targeting 25%+ net ROI after Amazon referral fees, FBA fulfillment fees, prep, and inbound shipping.",
      },
      {
        number: "05",
        question: "How do you protect Seller Central account health?",
        answer:
          "We only source from authorized supply chains, monitor Buy Box pricing with smart repricing rules to avoid price wars, and proactively resolve suppressed listings or compliance requests.",
      },
      {
        number: "06",
        question: "Can I order samples or request a custom wholesale quote?",
        answer:
          "Yes—click any product card in the Wholesale Catalog above to inspect tiered pricing, add items to your Quote Bag, or request sample units before committing to bulk volume.",
      },
    ],
  },
};

const DEFAULT_WEBSITES: ManagedWebsite[] = [
  {
    slug: "ukhegloballlc",
    domain: "ukhegloballlc.com",
    name: "UKHE Global LLC",
    config: {
      companyName: "UKHE Global LLC",
      email: "info@ukhegloballlc.com",
      phonePrimary: "+966 50 9592864",
      heroTitle: "The skin remembers what the body forgets.",
      heroSubtitle:
        "Wholesale distribution and Amazon FBA management connecting verified brands and boutique retailers across US, UK, EU, and GCC markets.",
      aboutMission:
        "UKHE Global LLC is a wholesale distribution and Amazon FBA management partner connecting verified brands and boutique retailers across the US, UK, and GCC markets.",
      contactTagline:
        "Reach out for wholesale catalog pricing, Amazon FBA brand management, or distributor partnerships.",
      footerDescription:
        "Curated wholesale distribution & Amazon FBA management operated by UKHE Global LLC across US, UK, EU, and GCC markets.",
    },
    updatedAt: "2026-12-09T14:50:00.000Z",
  },
];

export const DEFAULT_STORE: AdminStore = {
  websites: DEFAULT_WEBSITES,
  inquiries: [
    {
      id: "inq-1001",
      name: "Tariq Al-Mansoor",
      email: "tariq@riyadhretail.sa",
      topic: "Amazon FBA Wholesale",
      message:
        "Interested in 50+ unit wholesale pricing and Brand LOAs for UK/GCC Amazon FBA.",
      status: "New",
      createdAt: "2026-12-09T10:15:00.000Z",
    },
    {
      id: "inq-1002",
      name: "Claire Bennett",
      email: "claire@northapothecary.co.uk",
      topic: "Bulk Product Catalog",
      message:
        "Looking to stock Thornfield Body Cream and Heritage Leather Watches for Q1.",
      status: "Reviewed",
      createdAt: "2026-12-08T16:40:00.000Z",
    },
  ],
  products: CATALOG_ITEMS,
  content: DEFAULT_CONTENT,
  settings: {
    companyName: "UKHE Global LLC",
    email: "info@ukhegloballlc.com",
    phone: "+966 50 9592864",
    aboutText:
      "UKHE Global LLC is a wholesale distribution and Amazon FBA management partner connecting verified brands and boutique retailers across the US, UK, and GCC markets.",
    footerDescription:
      "Curated wholesale distribution & Amazon FBA management operated by UKHE Global LLC across US, UK, EU, and GCC markets.",
    supabaseUrl: "",
    supabaseAnonKey: "",
  },
};

function normalizeStore(parsed: Partial<AdminStore>): AdminStore {
  return {
    websites: parsed.websites?.length ? parsed.websites : DEFAULT_WEBSITES,
    inquiries: parsed.inquiries ?? DEFAULT_STORE.inquiries,
    products: parsed.products ?? CATALOG_ITEMS,
    content: parsed.content ?? DEFAULT_CONTENT,
    settings: { ...DEFAULT_STORE.settings, ...(parsed.settings ?? {}) },
  };
}

export async function readStore(): Promise<AdminStore> {
  // Try /tmp first (serverless runtime writes), then project data/store.json
  for (const candidate of [TMP_STORE_PATH, STORE_PATH]) {
    try {
      const raw = await fs.readFile(candidate, "utf-8");
      return normalizeStore(JSON.parse(raw) as Partial<AdminStore>);
    } catch {
      // Continue to next candidate
    }
  }

  // Try seeding local data/store.json; ignore EROFS on read-only serverless hosts
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2));
  } catch {
    // Ignore read-only filesystem errors
  }
  return DEFAULT_STORE;
}

export async function writeStore(store: AdminStore): Promise<void> {
  const payload = JSON.stringify(store, null, 2);
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, payload);
  } catch {
    // Fallback to /tmp on read-only serverless platforms (e.g. Vercel)
    try {
      await fs.writeFile(TMP_STORE_PATH, payload);
    } catch {
      // Never throw 500 on write failure
    }
  }
}
