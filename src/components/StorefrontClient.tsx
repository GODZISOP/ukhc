"use client";

import { useEffect, useState } from "react";
import type { AdminStore } from "@/lib/store";
import { ContactSection } from "./ContactSection";
import { FaqSection } from "./FaqSection";
import { HorizontalServicesSection } from "./HorizontalServicesSection";
import { ScrollProductExperience } from "./ScrollProductExperience";
import { SiteFooter } from "./SiteFooter";
import { VideoRevealSection } from "./VideoRevealSection";
import { WholesaleCatalogSection } from "./WholesaleCatalogSection";

export function StorefrontClient() {
  const [store, setStore] = useState<AdminStore | null>(null);

  useEffect(() => {
    let active = true;

    const loadLatest = () => {
      fetch("/api/admin", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: AdminStore | null) => {
          if (active && data) setStore(data);
        })
        .catch(() => {});
    };

    loadLatest();
    window.addEventListener("focus", loadLatest);
    return () => {
      active = false;
      window.removeEventListener("focus", loadLatest);
    };
  }, []);

  return (
    <main className="w-full overflow-x-clip bg-[#DFDFDB]">
      <ScrollProductExperience content={store?.content} />
      <WholesaleCatalogSection products={store?.products} />
      <VideoRevealSection />
      <HorizontalServicesSection services={store?.content.services} />
      <FaqSection faqs={store?.content.faqs} />
      <ContactSection settings={store?.settings} />
      <SiteFooter settings={store?.settings} />
    </main>
  );
}
