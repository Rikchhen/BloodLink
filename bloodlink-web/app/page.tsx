import { SiteHeader } from "@/shared/components/layout/site-header";
import { SiteFooter } from "@/shared/components/layout/site-footer";
import {
  CallToAction,
  Facts,
  FeatureGrid,
  Hero,
  HowItWorks,
  Problem,
} from "@/features/landing";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <Problem />
        <HowItWorks />
        <FeatureGrid />
        <Facts />
        <CallToAction />
      </main>
      <SiteFooter />
    </>
  );
}
