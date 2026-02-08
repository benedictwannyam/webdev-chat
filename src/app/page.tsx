import LandingHero from "@/components/landing/LandingHero";
import LandingAbout from "@/components/landing/LandingAbout";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import LandingFounder from "@/components/landing/LandingFounder";
import LandingPricing from "@/components/landing/LandingPricing";
import LandingFooter from "@/components/landing/LandingFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingHero />
      <LandingAbout />
      <LandingHowItWorks />
      <LandingPricing />
      <LandingFounder />
      <LandingFooter />
    </div>
  );
}
