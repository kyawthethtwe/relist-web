import CategoryStrip from "@/components/home/categoryStrip";
import FinalCta from "@/components/home/finalCta";
import FreshFinds from "@/components/home/freshFinds";
import HeroSection from "@/components/home/heroSection";
import ProcessSection from "@/components/home/processSection";
import TrustEco from "@/components/home/trustEco";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <CategoryStrip />
      <FreshFinds />
      <ProcessSection />
      <TrustEco />
      <FinalCta />
    </div>
  );
}
