import {
  Nav,
  ClientLogos,
  IntelligenceLayer,
  Capabilities,
  ClientStories,
  TheMoment,
  Vision,
  Security,
  FinalCta,
  Footer,
} from "./sections";
import { Hero } from "./hero";
import { AnnouncementBar } from "./announcement-bar";

// Madison marketing landing — the "Platform Home 2a" design, built on-token.
// This prototype self-registers via import.meta.glob in App.tsx (route: /landing).
export default function LandingPrototype() {
  return (
    <div className="min-h-screen bg-app text-primary">
      <AnnouncementBar />
      {/* The bar sits above the fixed nav; --banner-offset slides the nav down
          while the bar is on screen and back to the top as it scrolls away. */}
      <Nav sectionAware className="top-[var(--banner-offset,0px)]" />
      <main>
        <Hero />
        <ClientLogos />
        <IntelligenceLayer />
        <Capabilities />
        <ClientStories />
        <TheMoment />
        <Vision />
        <Security />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
