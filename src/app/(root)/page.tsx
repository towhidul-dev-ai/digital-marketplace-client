import ProductRecommendation from "@/components/ai/product-recommendation";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HeroSection from "@/components/home/HeroSection";
import HomeSections from "@/components/home/HomeSections";


export default function Home() {
  return (
  <>
   <HeroSection></HeroSection>
   <ProductRecommendation></ProductRecommendation>
   <FeaturedProducts></FeaturedProducts>
   <HomeSections></HomeSections>
   </>
  );
}
