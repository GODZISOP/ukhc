"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { AdminStore, ManagedWebsite } from "@/lib/store";
import type { CatalogProduct } from "@/data/products";

type AdminTab =
  | "hero"
  | "orbit"
  | "products"
  | "services"
  | "faqs"
  | "contact"
  | "inquiries"
  | "websites";

const ADMIN_PASSCODE = "ukhe2026";

const TABS: { key: AdminTab; label: string }[] = [
  { key: "hero", label: "01. Hero & Reasons" },
  { key: "orbit", label: "02. Orbit & Marquee" },
  { key: "products", label: "03. Catalog Products" },
  { key: "services", label: "04. Amazon Services" },
  { key: "faqs", label: "05. FAQs" },
  { key: "contact", label: "06. Contact & Footer" },
  { key: "inquiries", label: "07. Inquiries" },
  { key: "websites", label: "08. All Websites" },
];

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("hero");
  const [store, setStore] = useState<AdminStore | null>(null);
  const [selectedSlug, setSelectedSlug] = useState("ukhegloballlc");
  const [draftSite, setDraftSite] = useState<ManagedWebsite | null>(null);

  const [showNewSite, setShowNewSite] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const [newSiteSlug, setNewSiteSlug] = useState("");
  const [newSiteDomain, setNewSiteDomain] = useState("");

  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState("");

  const flashNote = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(""), 2600);
  };

  useEffect(() => {
    if (!unlocked) return;
    fetch("/api/admin")
      .then((res) => res.json())
      .then((data: AdminStore) => {
        setStore(data);
        const initialSite =
          data.websites.find((w) => w.slug === "ukhegloballlc") ??
          data.websites[0] ??
          null;
        if (initialSite) {
          setSelectedSlug(initialSite.slug);
          setDraftSite(initialSite);
        }
      })
      .catch(() => {});
  }, [unlocked]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setAuthError("");
    } else {
      setAuthError("Incorrect passcode. Try ukhe2026");
    }
  };

  const saveContentSection = async (label: string) => {
    if (!store) return;
    setSavingId("content");
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_content", content: store.content }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
      flashNote(`${label} saved.`);
    }
    setSavingId(null);
  };

  const saveProduct = async (prod: CatalogProduct) => {
    setSavingId(prod.id);
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_product", product: prod }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
      flashNote(`Saved ${prod.name}`);
    }
    setSavingId(null);
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!store) return;
    setSavingId("settings");
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_settings",
        settings: store.settings,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
      flashNote("Contact & Footer settings saved.");
    }
    setSavingId(null);
  };

  const toggleInquiryStatus = async (inquiryId: string) => {
    setSavingId(inquiryId);
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_inquiry", inquiryId }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
    }
    setSavingId(null);
  };

  const saveWebsite = async (e: FormEvent) => {
    e.preventDefault();
    if (!draftSite) return;
    setSavingId("website");
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upsert_website", website: draftSite }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
      flashNote(`Saved ${draftSite.name}`);
    }
    setSavingId(null);
  };

  const addNewWebsite = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSiteName.trim() || !newSiteSlug.trim()) return;
    const cleanSlug = newSiteSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .trim();
    const website: ManagedWebsite = {
      slug: cleanSlug,
      domain: newSiteDomain.trim() || `${cleanSlug}.com`,
      name: newSiteName.trim(),
      config: {
        companyName: newSiteName.trim(),
        email: `info@${newSiteDomain.trim() || `${cleanSlug}.com`}`,
        phonePrimary: "+966 50 9592864",
        heroTitle: `${newSiteName.trim()} — Wholesale & Trading`,
        heroSubtitle:
          "Direct manufacturer sourcing and dependable wholesale distribution.",
        aboutMission: `${newSiteName.trim()} connects premier brands with retail and wholesale partners globally.`,
        contactTagline:
          "Reach out for wholesale catalog pricing or distributor partnerships.",
        footerDescription: `${newSiteName.trim()} global wholesale and distribution.`,
      },
      updatedAt: new Date().toISOString(),
    };
    setSavingId("new-site");
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upsert_website", website }),
    });
    if (res.ok) {
      const json = (await res.json()) as { store: AdminStore };
      setStore(json.store);
      setSelectedSlug(website.slug);
      setDraftSite(website);
      setShowNewSite(false);
      setNewSiteName("");
      setNewSiteSlug("");
      setNewSiteDomain("");
      flashNote(`Added ${website.name}`);
    }
    setSavingId(null);
  };

  if (!unlocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#DFDFDB] px-6">
        <div className="w-full max-w-[400px] rounded-[26px] border border-[#151513]/12 bg-[#EAEAE6] p-8 shadow-[0_20px_50px_rgba(21,21,19,0.08)]">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#54544E]">
            UKHE Global LLC · Admin CMS
          </span>
          <h1 className="mt-2 font-serif text-[2rem] italic font-normal text-[#151513]">
            Site Admin Panel
          </h1>
          <p className="mt-2 text-[12.5px] leading-[1.55] text-[#54544E]">
            Edit every section of your website—Hero, Orbit, Marquee, Products,
            Amazon Services, FAQs, Contact &amp; Footer.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Passcode (ukhe2026)"
              className="w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2.5 text-[13px] text-[#151513] outline-none focus:border-[#151513]"
            />
            {authError && (
              <p className="text-[12px] font-medium text-red-700">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-[#151513] py-2.5 text-[12.5px] font-medium text-[#F5F5F2] transition-opacity hover:opacity-85"
            >
              Sign In to Admin
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#151513]/10 pt-4 text-[11px] text-[#54544E]">
            <span>Demo code: ukhe2026</span>
            <Link href="/" className="font-medium text-[#151513] underline">
              ← Live Site
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#DFDFDB] text-[#151513]">
      <header className="border-b border-[#151513]/10 bg-[#E7E7E3]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#54544E]">
              UKHE Global LLC · Full Site Editor
            </span>
            <h1 className="text-[20px] font-semibold tracking-[-0.02em]">
              Thornfield &amp; Wholesale Admin
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {statusNote && (
              <span className="rounded-full bg-[#2F5220]/12 px-3 py-1 text-[11px] font-semibold text-[#2F5220]">
                {statusNote}
              </span>
            )}
            <Link
              href="/"
              className="rounded-full border border-[#151513]/18 bg-[#F2F2EE] px-4 py-1.5 text-[12px] font-medium text-[#151513] hover:bg-white"
            >
              ← View Live Website
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] px-6 py-8 sm:px-10">
        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#151513]/12 pb-4">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                tab === t.key
                  ? "bg-[#151513] text-[#F5F5F2]"
                  : "border border-[#151513]/14 bg-[#EAEAE6] text-[#151513] hover:bg-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {!store ? (
          <p className="mt-8 text-[13px] text-[#54544E]">
            Loading admin data...
          </p>
        ) : tab === "hero" ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6">
              <div className="flex items-center justify-between border-b border-[#151513]/10 pb-3">
                <h2 className="text-[16px] font-semibold">
                  Section 1 — Hero &amp; Brand
                </h2>
                <button
                  type="button"
                  onClick={() => saveContentSection("Hero & Reasons")}
                  className="rounded-full bg-[#151513] px-5 py-1.5 text-[12px] font-medium text-white"
                >
                  Save Hero &amp; Reasons
                </button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-medium text-[#3A3A36]">
                    Navbar Brand Wordmark
                  </span>
                  <input
                    type="text"
                    value={store.content.hero.brandName}
                    onChange={(e) =>
                      setStore({
                        ...store,
                        content: {
                          ...store.content,
                          hero: {
                            ...store.content.hero,
                            brandName: e.target.value,
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-[#3A3A36]">
                    CTA Button Label
                  </span>
                  <input
                    type="text"
                    value={store.content.hero.ctaLabel}
                    onChange={(e) =>
                      setStore({
                        ...store,
                        content: {
                          ...store.content,
                          hero: {
                            ...store.content.hero,
                            ctaLabel: e.target.value,
                          },
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                  />
                </label>
              </div>
              <label className="mt-4 block">
                <span className="text-[11px] font-medium text-[#3A3A36]">
                  Hero Headline
                </span>
                <input
                  type="text"
                  value={store.content.hero.headline}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        hero: {
                          ...store.content.hero,
                          headline: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[11px] font-medium text-[#3A3A36]">
                  Hero Subtext
                </span>
                <textarea
                  rows={2}
                  value={store.content.hero.subtext}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        hero: {
                          ...store.content.hero,
                          subtext: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6">
              <h2 className="text-[16px] font-semibold">
                Section 2 — Reasons Cards
              </h2>
              <label className="mt-3 block">
                <span className="text-[11px] font-medium text-[#3A3A36]">
                  Section Heading
                </span>
                <input
                  type="text"
                  value={store.content.reasons.heading}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        reasons: {
                          ...store.content.reasons,
                          heading: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                />
              </label>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {store.content.reasons.items.map((item, idx) => (
                  <div
                    key={`reason-${idx}`}
                    className="rounded-xl border border-[#151513]/10 bg-[#DFDFDB] p-4"
                  >
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...store.content.reasons.items];
                        next[idx] = { ...item, title: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            reasons: { ...store.content.reasons, items: next },
                          },
                        });
                      }}
                      className="w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12.5px] font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...store.content.reasons.items];
                        next[idx] = { ...item, description: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            reasons: { ...store.content.reasons, items: next },
                          },
                        });
                      }}
                      className="mt-2 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === "orbit" ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6">
            <div className="flex items-center justify-between border-b border-[#151513]/10 pb-3">
              <h2 className="text-[16px] font-semibold">
                Section 3 &amp; 4 — Wholesale Orbit &amp; Kinetic Marquee
              </h2>
              <button
                type="button"
                onClick={() => saveContentSection("Orbit & Marquee")}
                className="rounded-full bg-[#151513] px-5 py-1.5 text-[12px] font-medium text-white"
              >
                Save Orbit &amp; Marquee
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-medium">Orbit Badge</span>
                <input
                  type="text"
                  value={store.content.orbitAndMarquee.orbitBadge}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        orbitAndMarquee: {
                          ...store.content.orbitAndMarquee,
                          orbitBadge: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium">Orbit Heading</span>
                <input
                  type="text"
                  value={store.content.orbitAndMarquee.orbitHeading}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        orbitAndMarquee: {
                          ...store.content.orbitAndMarquee,
                          orbitHeading: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-medium">
                Marquee Row 1 (Scrolls Left)
              </span>
              <input
                type="text"
                value={store.content.orbitAndMarquee.marqueeRow1}
                onChange={(e) =>
                  setStore({
                    ...store,
                    content: {
                      ...store.content,
                      orbitAndMarquee: {
                        ...store.content.orbitAndMarquee,
                        marqueeRow1: e.target.value,
                      },
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium">
                Marquee Row 2 (Scrolls Right)
              </span>
              <input
                type="text"
                value={store.content.orbitAndMarquee.marqueeRow2}
                onChange={(e) =>
                  setStore({
                    ...store,
                    content: {
                      ...store.content,
                      orbitAndMarquee: {
                        ...store.content.orbitAndMarquee,
                        marqueeRow2: e.target.value,
                      },
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
              />
            </label>
          </div>
        ) : tab === "products" ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {store.products.map((prod, idx) => (
              <div
                key={prod.id}
                className="space-y-3 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#54544E]">
                    {prod.category}
                  </span>
                  <button
                    type="button"
                    disabled={savingId === prod.id}
                    onClick={() => saveProduct(prod)}
                    className="rounded-full bg-[#151513] px-4 py-1 text-[11px] font-medium text-white"
                  >
                    {savingId === prod.id ? "Saving..." : "Save SKU"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[10.5px] text-[#54544E]">Name</span>
                    <input
                      type="text"
                      value={prod.name}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = { ...prod, name: e.target.value };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10.5px] text-[#54544E]">MOQ</span>
                    <input
                      type="text"
                      value={prod.moq}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = { ...prod, moq: e.target.value };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10.5px] text-[#54544E]">
                      Wholesale ($)
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={prod.wholesalePrice}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = {
                          ...prod,
                          wholesalePrice: Number(e.target.value) || 0,
                        };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12.5px]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10.5px] text-[#54544E]">
                      MSRP ($)
                    </span>
                    <input
                      type="number"
                      step="1"
                      value={prod.msrp}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = {
                          ...prod,
                          msrp: Number(e.target.value) || 0,
                        };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12.5px]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10.5px] text-[#54544E]">
                    Detail Description
                  </span>
                  <textarea
                    rows={2}
                    value={prod.description}
                    onChange={(e) => {
                      const next = [...store.products];
                      next[idx] = { ...prod, description: e.target.value };
                      setStore({ ...store, products: next });
                    }}
                    className="mt-1 w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                  />
                </label>
              </div>
            ))}
          </div>
        ) : tab === "services" ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6">
            <div className="flex items-center justify-between border-b border-[#151513]/10 pb-3">
              <h2 className="text-[16px] font-semibold">
                Section 7 — Amazon FBA Wholesale Services (9 Cards)
              </h2>
              <button
                type="button"
                onClick={() => saveContentSection("Amazon Services")}
                className="rounded-full bg-[#151513] px-5 py-1.5 text-[12px] font-medium text-white"
              >
                Save All Services
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {store.content.services.items.map((srv, idx) => (
                <div
                  key={`srv-${idx}`}
                  className="space-y-2 rounded-xl border border-[#151513]/12 bg-[#111110] p-4 text-white"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={srv.tag}
                      onChange={(e) => {
                        const next = [...store.content.services.items];
                        next[idx] = { ...srv, tag: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            services: { ...store.content.services, items: next },
                          },
                        });
                      }}
                      className="w-1/2 rounded bg-white/10 px-2 py-1 text-[11px] text-white"
                    />
                    <input
                      type="text"
                      value={srv.metric}
                      onChange={(e) => {
                        const next = [...store.content.services.items];
                        next[idx] = { ...srv, metric: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            services: { ...store.content.services, items: next },
                          },
                        });
                      }}
                      className="w-1/2 rounded bg-white/10 px-2 py-1 text-[11px] text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={srv.title}
                    onChange={(e) => {
                      const next = [...store.content.services.items];
                      next[idx] = { ...srv, title: e.target.value };
                      setStore({
                        ...store,
                        content: {
                          ...store.content,
                          services: { ...store.content.services, items: next },
                        },
                      });
                    }}
                    className="w-full rounded bg-white/10 px-2.5 py-1.5 text-[13px] font-semibold text-white"
                  />
                  <textarea
                    rows={2}
                    value={srv.detail}
                    onChange={(e) => {
                      const next = [...store.content.services.items];
                      next[idx] = { ...srv, detail: e.target.value };
                      setStore({
                        ...store,
                        content: {
                          ...store.content,
                          services: { ...store.content.services, items: next },
                        },
                      });
                    }}
                    className="w-full rounded bg-white/10 px-2.5 py-1.5 text-[11.5px] text-white/85"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : tab === "faqs" ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6">
            <div className="flex items-center justify-between border-b border-[#151513]/10 pb-3">
              <h2 className="text-[16px] font-semibold">
                Section 8 — Vertical FAQs
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = String(
                      store.content.faqs.items.length + 1
                    ).padStart(2, "0");
                    setStore({
                      ...store,
                      content: {
                        ...store.content,
                        faqs: {
                          ...store.content.faqs,
                          items: [
                            ...store.content.faqs.items,
                            {
                              number: nextNum,
                              question: "New FAQ Question",
                              answer: "Answer details...",
                            },
                          ],
                        },
                      },
                    });
                  }}
                  className="rounded-full border border-[#151513]/20 px-4 py-1.5 text-[11.5px] font-medium"
                >
                  + Add FAQ
                </button>
                <button
                  type="button"
                  onClick={() => saveContentSection("FAQs")}
                  className="rounded-full bg-[#151513] px-5 py-1.5 text-[12px] font-medium text-white"
                >
                  Save FAQs
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {store.content.faqs.items.map((faq, idx) => (
                <div
                  key={`faq-${idx}`}
                  className="space-y-2 rounded-xl border border-[#151513]/10 bg-[#DFDFDB] p-4"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={faq.number}
                      onChange={(e) => {
                        const next = [...store.content.faqs.items];
                        next[idx] = { ...faq, number: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            faqs: { ...store.content.faqs, items: next },
                          },
                        });
                      }}
                      className="w-16 rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-2.5 py-1.5 text-[12px] font-semibold"
                    />
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...store.content.faqs.items];
                        next[idx] = { ...faq, question: e.target.value };
                        setStore({
                          ...store,
                          content: {
                            ...store.content,
                            faqs: { ...store.content.faqs, items: next },
                          },
                        });
                      }}
                      className="flex-1 rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[13px] font-semibold"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...store.content.faqs.items];
                      next[idx] = { ...faq, answer: e.target.value };
                      setStore({
                        ...store,
                        content: {
                          ...store.content,
                          faqs: { ...store.content.faqs, items: next },
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : tab === "contact" ? (
          <form
            onSubmit={saveSettings}
            className="mt-6 max-w-[640px] space-y-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6"
          >
            <h2 className="text-[16px] font-semibold">
              Section 9 — Contact, About &amp; Footer
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-medium">Company Name</span>
                <input
                  type="text"
                  value={store.settings.companyName}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      settings: {
                        ...store.settings,
                        companyName: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium">Direct Email</span>
                <input
                  type="email"
                  value={store.settings.email}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      settings: { ...store.settings, email: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2 text-[13px]"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] font-medium">Phone / WhatsApp</span>
              <input
                type="text"
                value={store.settings.phone}
                onChange={(e) =>
                  setStore({
                    ...store,
                    settings: { ...store.settings, phone: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium">About Company</span>
              <textarea
                rows={3}
                value={store.settings.aboutText}
                onChange={(e) =>
                  setStore({
                    ...store,
                    settings: { ...store.settings, aboutText: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2 text-[13px]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium">
                Footer Description
              </span>
              <textarea
                rows={2}
                value={store.settings.footerDescription}
                onChange={(e) =>
                  setStore({
                    ...store,
                    settings: {
                      ...store.settings,
                      footerDescription: e.target.value,
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-4 py-2 text-[13px]"
              />
            </label>
            <button
              type="submit"
              disabled={savingId === "settings"}
              className="rounded-full bg-[#151513] px-6 py-2.5 text-[12px] font-medium text-[#F5F5F2] hover:opacity-85"
            >
              {savingId === "settings"
                ? "Saving..."
                : "Save Contact & Footer"}
            </button>
          </form>
        ) : tab === "inquiries" ? (
          <div className="mt-6 space-y-3">
            {store.inquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[15px] font-semibold text-[#151513]">
                      {inq.name}
                    </span>
                    <span className="text-[12px] text-[#54544E]">
                      {inq.email}
                    </span>
                    <span className="rounded-full bg-[#151513]/8 px-2.5 py-0.5 text-[10px] font-semibold text-[#151513]">
                      {inq.topic}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-[#4A4A44]">
                    {inq.message || "No message provided."}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingId === inq.id}
                  onClick={() => toggleInquiryStatus(inq.id)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-[11px] font-semibold transition-colors ${
                    inq.status === "New"
                      ? "bg-[#111110] text-white"
                      : "bg-[#2F5220]/15 text-[#2F5220]"
                  }`}
                >
                  {inq.status}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#54544E]">
                  Websites ({store.websites.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewSite((v) => !v)}
                  className="rounded-full bg-[#151513] px-3 py-1 text-[11px] font-medium text-white"
                >
                  {showNewSite ? "Cancel" : "+ Add Website"}
                </button>
              </div>

              {showNewSite && (
                <form
                  onSubmit={addNewWebsite}
                  className="space-y-2.5 rounded-2xl border border-[#151513]/15 bg-[#EAEAE6] p-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Company Name"
                    value={newSiteName}
                    onChange={(e) => setNewSiteName(e.target.value)}
                    className="w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Slug (e.g. rehmanglobal)"
                    value={newSiteSlug}
                    onChange={(e) => setNewSiteSlug(e.target.value)}
                    className="w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                  />
                  <input
                    type="text"
                    placeholder="Domain (e.g. rehmanglobal.com)"
                    value={newSiteDomain}
                    onChange={(e) => setNewSiteDomain(e.target.value)}
                    className="w-full rounded-lg border border-[#151513]/15 bg-[#F5F5F2] px-3 py-1.5 text-[12px]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#2F5220] py-1.5 text-[11.5px] font-medium text-white"
                  >
                    Create Website
                  </button>
                </form>
              )}

              <div className="space-y-2">
                {store.websites.map((w) => (
                  <button
                    key={w.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(w.slug);
                      setDraftSite(w);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left ${
                      selectedSlug === w.slug
                        ? "border-[#111110] bg-[#111110] text-white"
                        : "border-[#151513]/10 bg-[#EAEAE6] text-[#151513]"
                    }`}
                  >
                    <p className="text-[14px] font-semibold">{w.name}</p>
                    <p
                      className={`text-[11px] ${
                        selectedSlug === w.slug
                          ? "text-white/65"
                          : "text-[#54544E]"
                      }`}
                    >
                      {w.domain} · /{w.slug}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {draftSite && (
              <form
                onSubmit={saveWebsite}
                className="space-y-4 rounded-2xl border border-[#151513]/10 bg-[#EAEAE6] p-6"
              >
                <div className="flex items-center justify-between border-b border-[#151513]/10 pb-3">
                  <h2 className="text-[16px] font-semibold">
                    {draftSite.name} ({draftSite.domain})
                  </h2>
                  <button
                    type="submit"
                    className="rounded-full bg-[#151513] px-5 py-1.5 text-[12px] font-medium text-white"
                  >
                    Save Website
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={draftSite.config.companyName}
                    onChange={(e) =>
                      setDraftSite({
                        ...draftSite,
                        name: e.target.value,
                        config: {
                          ...draftSite.config,
                          companyName: e.target.value,
                        },
                      })
                    }
                    className="rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                  />
                  <input
                    type="email"
                    value={draftSite.config.email}
                    onChange={(e) =>
                      setDraftSite({
                        ...draftSite,
                        config: { ...draftSite.config, email: e.target.value },
                      })
                    }
                    className="rounded-xl border border-[#151513]/15 bg-[#F5F5F2] px-3.5 py-2 text-[13px]"
                  />
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
