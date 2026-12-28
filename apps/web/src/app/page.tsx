import { Apps } from "@/components/landing/Apps";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Questions } from "@/components/landing/Questions";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { Start } from "@/components/landing/Start";
import { StructuredData } from "@/components/landing/StructuredData";

export default function LandingPage() {
  return (
    <div className="site bg-site-ink text-site-cream">
      <StructuredData />
      <SmoothScroll />
      <Hero />
      <main>
        <Apps />
        <Features />
        <HowItWorks />
        <Questions />
        <Start />
      </main>
      <Footer />
    </div>
  );
}
