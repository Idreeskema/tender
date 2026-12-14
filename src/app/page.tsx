import { MarketingHeader, MarketingFooter } from "@/components/marketing";
import { AnnouncementBar } from "@/components/marketing/AnnouncementBar";
import { Hero } from "@/components/marketing/Hero";
import { Stats } from "@/components/marketing/Stats";
import { Features } from "@/components/marketing/Features";
import { Testimonials } from "@/components/marketing/Testimonials";
import { ClosingCta } from "@/components/marketing/ClosingCta";

export default function Home() {
  return (
    <>
      <AnnouncementBar />
      <MarketingHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Stats />
        <Features />
        <Testimonials />
        <ClosingCta />
      </main>
      <MarketingFooter />
    </>
  );
}
