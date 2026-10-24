import { HeroSection } from "@/components/hero-section";
import { OccasionSection } from "@/components/occasion-section";
import { ShopPreviewSection } from "@/components/shop-preview-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { HomeScrubCopy } from "@/components/home-scrub-copy";
import { HomeBottomCta } from "@/components/home-bottom-cta";
import { getShopProducts } from "@/lib/get-shop-products";
import { getHeroBackgroundSrc } from "@/lib/public-assets";

export const dynamic = "force-dynamic";

const SHOP_PREVIEW_COUNT = 8;

export default async function HomePage(): Promise<React.ReactNode> {
  const { products } = await getShopProducts({
    category: null,
    occasion: null,
    featuredOnly: true,
  });
  const previewProducts = products.slice(0, SHOP_PREVIEW_COUNT);
  const photoSrc = getHeroBackgroundSrc();

  return (
    <>
      <HeroSection photoSrc={photoSrc} />
      <ShopPreviewSection products={previewProducts} />
      <OccasionSection />
      <HomeScrubCopy />
      <TestimonialsSection />
      <HomeBottomCta />
    </>
  );
}
