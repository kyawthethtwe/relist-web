import CategoriesGrid from "@/components/home/categoryGrid";
import FreshFinds from "@/components/home/freshFinds";
import HeroV2 from "@/components/home/hero-v2";
import ProcessSection from "@/components/home/processSection";
// import TrendingItems from "@/components/home/trending-products"
import Testimonials from "@/components/home/Testimonials";
import TrustEco from "@/components/home/trustEco";
import MainPadding from "@/components/theme/MainPadding";

export default function Home() {
  return (
    <div>
      <HeroV2 />
      <MainPadding>
        <CategoriesGrid />
      </MainPadding>
      <ProcessSection />
      <FreshFinds />
      <TrustEco />
      <Testimonials />
      {/* <MainPadding>
        <TrendingItems />
      </MainPadding> */}
    </div>
  );
}
