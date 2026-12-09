import { ContactSection } from "@/components/ContactSection";
import { FaqSection } from "@/components/FaqSection";
import { HorizontalServicesSection } from "@/components/HorizontalServicesSection";
import { ScrollProductExperience } from "@/components/ScrollProductExperience";
import { SiteFooter } from "@/components/SiteFooter";
import { VideoRevealSection } from "@/components/VideoRevealSection";
import { WholesaleCatalogSection } from "@/components/WholesaleCatalogSection";

export default function Home() {
  return (
    <main className="w-full overflow-x-clip bg-[#DFDFDB]">
      <ScrollProductExperience />
      <WholesaleCatalogSection />
      <VideoRevealSection />
      <HorizontalServicesSection />
      <FaqSection />
      <ContactSection />
      <SiteFooter />
    </main>
  );
}
