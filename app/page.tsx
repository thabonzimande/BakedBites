import { HeroSection } from "@/components/hero-section";
import { OccasionSection } from "@/components/occasion-section";
import { ShopPreviewSection } from "@/components/shop-preview-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { HomeBottomCta } from "@/components/home-bottom-cta";
import { getShopProducts } from "@/lib/get-shop-products";
import { getHeroBackgroundSrc, getYolandaPortraitSrc } from "@/lib/public-assets";

const SHOP_PREVIEW_COUNT = 8;

export default async function HomePage(): Promise<React.ReactNode> {
  const { products } = await getShopProducts();
  const previewProducts = products.slice(0, SHOP_PREVIEW_COUNT);
  const backgroundSrc = getHeroBackgroundSrc();
  const portraitSrc = getYolandaPortraitSrc();

  return (
    <>
      <HeroSection
        backgroundSrc={backgroundSrc}
        portraitSrc={portraitSrc}
      />
      <OccasionSection />
      <ShopPreviewSection products={previewProducts} />
      <TestimonialsSection />
      <HomeBottomCta />
    </>
  );
}
