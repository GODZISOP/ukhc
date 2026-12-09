"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { AdminStore, ManagedWebsite } from "@/lib/store";
import type { CatalogProduct } from "@/data/products";
import "./admin.css";

type AdminTab =
  | "hero"
  | "orbit"
  | "products"
  | "services"
  | "faqs"
  | "contact"
  | "inquiries"
  | "websites";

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
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>("hero");
  const [store, setStore] = useState<AdminStore | null>(null);
  const [selectedSlug, setSelectedSlug] = useState("ukhegloballlc");
  const [draftSite, setDraftSite] = useState<ManagedWebsite | null>(null);

  const [showNewSite, setShowNewSite] = useState(false);
  const [newSiteName, setNewSiteName] = useState("");
  const [newSiteSlug, setNewSiteSlug] = useState("");
  const [newSiteDomain, setNewSiteDomain] = useState("");

  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>("");

  const flashNote = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2800);
  };

  useEffect(() => {
    if (!unlocked) return;
    fetch("/api/admin", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load");
        return res.json();
      })
      .then((data: AdminStore) => {
        setStore(data);
        const initialSite =
          data.websites?.find((w) => w.slug === "ukhegloballlc") ??
          data.websites?.[0] ??
          null;
        if (initialSite) {
          setSelectedSlug(initialSite.slug);
          setDraftSite(initialSite);
        }
      })
      .catch(() => {
        flashNote("Could not load remote store; check connection.");
      });
  }, [unlocked]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoginBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      if (res.ok) {
        setUnlocked(true);
      } else {
        const data = (await res.json()) as { error?: string };
        setAuthError(data.error || "Invalid email or password.");
      }
    } catch {
      setAuthError("Could not reach authentication server.");
    } finally {
      setLoginBusy(false);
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
      flashNote(`Saved ${label}.`);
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
      flashNote(`Saved "${prod.name}".`);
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
      flashNote("Saved Contact, Footer & Supabase settings.");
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
      flashNote(`Saved "${draftSite.name}".`);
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
      flashNote(`Created website "${website.name}".`);
    }
    setSavingId(null);
  };

  if (!unlocked) {
    return (
      <div className="adm-root">
        <div className="adm-login-wrap">
          <div className="adm-login-card">
            <div className="adm-login-header">
              <div className="adm-login-eyebrow">CENTRALIZED CMS</div>
              <h1 className="adm-login-title">Admin Console</h1>
              <p className="adm-login-subtitle">
                UKHE Global LLC — Multi-Website &amp; Catalog Management
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="info@ukhegloballlc.com"
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-900"
                />
              </div>

              {authError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full rounded-md bg-zinc-950 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
              >
                {loginBusy ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div className="adm-login-footer">
              <span>UKHE Global LLC</span>
              <Link href="/" className="font-medium text-zinc-900 underline">
                Back to Storefront
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-root">
      {/* Top Enterprise Header Bar */}
      <header className="adm-topbar">
        <div className="adm-topbar-left">
          <div className="adm-brand-block">
            <span className="adm-brand-title">UKHE Global CMS</span>
            <span className="adm-role-tag">SUPER ADMIN</span>
          </div>

          <div className="adm-divider-v" />

          <div className="adm-switcher-group">
            <select
              value={selectedSlug}
              onChange={(e) => {
                const slug = e.target.value;
                setSelectedSlug(slug);
                const found = store?.websites.find((w) => w.slug === slug);
                if (found) setDraftSite(found);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-900"
            >
              {(store?.websites ?? []).map((w) => (
                <option key={w.slug} value={w.slug}>
                  {w.name} ({w.domain})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {notice && (
            <span className="rounded border border-zinc-300 bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-900">
              {notice}
            </span>
          )}
          <Link
            href="/"
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50"
          >
            View Storefront
          </Link>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="rounded-md border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-200"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1200px] px-6 py-8">
        {/* Flat Monochrome Tabs */}
        <div className="mb-6 flex flex-wrap gap-1.5 border-b border-zinc-200 pb-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                tab === t.key
                  ? "border-zinc-950 bg-zinc-950 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {!store ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
            Loading CMS configuration...
          </div>
        ) : tab === "hero" ? (
          <div className="space-y-6">
            <div className="rounded-lg border border-zinc-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-zinc-950">
                    01. Header &amp; Hero Section
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Manage navbar brand, hero headline, subtext, and CTA button.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => saveContentSection("Hero & Reasons")}
                  className="rounded-md bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Save Changes
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-zinc-700">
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
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-zinc-700">
                    Hero CTA Label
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
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="mt-4 block">
                <span className="text-xs font-medium text-zinc-700">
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-xs font-medium text-zinc-700">
                  Hero Subtitle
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-6">
              <h2 className="mb-3 text-base font-semibold text-zinc-950">
                Section 2 — Why Buy Wholesale Cards
              </h2>
              <label className="mb-4 block">
                <span className="text-xs font-medium text-zinc-700">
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {store.content.reasons.items.map((item, idx) => (
                  <div
                    key={`reason-${idx}`}
                    className="rounded-md border border-zinc-200 bg-zinc-50 p-4"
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
                      className="w-full rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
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
                      className="mt-2 w-full rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === "orbit" ? (
          <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold">
                02. Wholesale Orbit &amp; Marquee Text
              </h2>
              <button
                type="button"
                onClick={() => saveContentSection("Orbit & Marquee")}
                className="rounded-md bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Save Changes
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Orbit Badge
                </span>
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Orbit Heading
                </span>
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-medium text-zinc-700">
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
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-700">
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
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        ) : tab === "products" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {store.products.map((prod, idx) => (
              <div
                key={prod.id}
                className="space-y-3 rounded-lg border border-zinc-200 bg-white p-5"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    {prod.category}
                  </span>
                  <button
                    type="button"
                    disabled={savingId === prod.id}
                    onClick={() => saveProduct(prod)}
                    className="rounded-md bg-zinc-950 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    {savingId === prod.id ? "Saving..." : "Save SKU"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-zinc-600">Name</span>
                    <input
                      type="text"
                      value={prod.name}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = { ...prod, name: e.target.value };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-zinc-600">MOQ</span>
                    <input
                      type="text"
                      value={prod.moq}
                      onChange={(e) => {
                        const next = [...store.products];
                        next[idx] = { ...prod, moq: e.target.value };
                        setStore({ ...store, products: next });
                      }}
                      className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-zinc-600">Wholesale ($)</span>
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
                      className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-zinc-600">MSRP ($)</span>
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
                      className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 text-sm"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs text-zinc-600">Description</span>
                  <textarea
                    rows={2}
                    value={prod.description}
                    onChange={(e) => {
                      const next = [...store.products];
                      next[idx] = { ...prod, description: e.target.value };
                      setStore({ ...store, products: next });
                    }}
                    className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                </label>
              </div>
            ))}
          </div>
        ) : tab === "services" ? (
          <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold">
                04. Amazon Wholesale Services (9 Cards)
              </h2>
              <button
                type="button"
                onClick={() => saveContentSection("Amazon Services")}
                className="rounded-md bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white"
              >
                Save All Services
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {store.content.services.items.map((srv, idx) => (
                <div
                  key={`srv-${idx}`}
                  className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-4"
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
                      className="w-1/2 rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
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
                      className="w-1/2 rounded border border-zinc-300 bg-white px-2 py-1 text-xs"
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
                    className="w-full rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-sm font-semibold"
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
                    className="w-full rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : tab === "faqs" ? (
          <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-base font-semibold">05. FAQs</h2>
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
                  className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium"
                >
                  + Add FAQ
                </button>
                <button
                  type="button"
                  onClick={() => saveContentSection("FAQs")}
                  className="rounded-md bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white"
                >
                  Save FAQs
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {store.content.faqs.items.map((faq, idx) => (
                <div
                  key={`faq-${idx}`}
                  className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50 p-4"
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
                      className="w-16 rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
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
                      className="flex-1 rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold"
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
                    className="w-full rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : tab === "contact" ? (
          <form
            onSubmit={saveSettings}
            className="max-w-[680px] space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
          >
            <h2 className="text-base font-semibold">
              06. Contact, Footer &amp; Supabase Connection
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Company Name
                </span>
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
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Direct Email
                </span>
                <input
                  type="email"
                  value={store.settings.email}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      settings: { ...store.settings, email: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-medium text-zinc-700">
                Phone / WhatsApp
              </span>
              <input
                type="text"
                value={store.settings.phone}
                onChange={(e) =>
                  setStore({
                    ...store,
                    settings: { ...store.settings, phone: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-zinc-700">
                About UKHE Global LLC
              </span>
              <textarea
                rows={3}
                value={store.settings.aboutText}
                onChange={(e) =>
                  setStore({
                    ...store,
                    settings: { ...store.settings, aboutText: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
            <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Supabase URL
                </span>
                <input
                  type="url"
                  placeholder="https://xxxx.supabase.co"
                  value={store.settings.supabaseUrl ?? ""}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      settings: {
                        ...store.settings,
                        supabaseUrl: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-zinc-700">
                  Supabase Anon Key
                </span>
                <input
                  type="password"
                  placeholder="eyJhbGciOi..."
                  value={store.settings.supabaseAnonKey ?? ""}
                  onChange={(e) =>
                    setStore({
                      ...store,
                      settings: {
                        ...store.settings,
                        supabaseAnonKey: e.target.value,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={savingId === "settings"}
              className="rounded-md bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              {savingId === "settings" ? "Saving..." : "Save Settings"}
            </button>
          </form>
        ) : tab === "inquiries" ? (
          <div className="space-y-3">
            {store.inquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-zinc-950">
                      {inq.name}
                    </span>
                    <span className="text-xs text-zinc-500">{inq.email}</span>
                    <span className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                      {inq.topic}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">
                    {inq.message || "No message provided."}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingId === inq.id}
                  onClick={() => toggleInquiryStatus(inq.id)}
                  className={`shrink-0 rounded-md border px-3 py-1 text-xs font-medium ${
                    inq.status === "New"
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-zinc-300 bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {inq.status}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Websites ({store.websites.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowNewSite((v) => !v)}
                  className="rounded-md bg-zinc-950 px-3 py-1 text-xs font-medium text-white"
                >
                  {showNewSite ? "Cancel" : "+ Add Website"}
                </button>
              </div>

              {showNewSite && (
                <form
                  onSubmit={addNewWebsite}
                  className="space-y-2.5 rounded-lg border border-zinc-200 bg-white p-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Company Name"
                    value={newSiteName}
                    onChange={(e) => setNewSiteName(e.target.value)}
                    className="w-full rounded border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Slug (e.g. rehmanglobal)"
                    value={newSiteSlug}
                    onChange={(e) => setNewSiteSlug(e.target.value)}
                    className="w-full rounded border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Domain (e.g. rehmanglobal.com)"
                    value={newSiteDomain}
                    onChange={(e) => setNewSiteDomain(e.target.value)}
                    className="w-full rounded border border-zinc-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-md bg-zinc-950 py-1.5 text-xs font-medium text-white"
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
                    className={`w-full rounded-lg border p-3.5 text-left ${
                      selectedSlug === w.slug
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-900"
                    }`}
                  >
                    <p className="text-sm font-semibold">{w.name}</p>
                    <p
                      className={`text-xs ${
                        selectedSlug === w.slug
                          ? "text-zinc-400"
                          : "text-zinc-500"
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
                className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <h2 className="text-base font-semibold">
                    {draftSite.name} ({draftSite.domain})
                  </h2>
                  <button
                    type="submit"
                    className="rounded-md bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white"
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
                    className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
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
                    className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
