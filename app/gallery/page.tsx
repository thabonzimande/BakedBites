import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GalleryGrid } from "@/components/gallery-grid";
import {
  getGalleryCategories,
  getGalleryFollowOnImages,
  galleryTitleFromFilename,
} from "@/lib/public-assets";

function photoCountLabel(count: number): string {
  return count === 1 ? "1 photo" : `${count} photos`;
}

export default function GalleryPage(): React.ReactNode {
  const categories = getGalleryCategories();
  const rest = getGalleryFollowOnImages();
  const hasPhotos = categories.length > 0 || rest.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">From our kitchen</p>
        <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
          Gallery
        </h1>
        <p className="mt-4 text-lede text-muted-foreground">
          Cakes, cupcakes, and moments from our kitchen — celebrations, custom
          orders, and treats made with love.
        </p>
      </header>

      {categories.length > 0 ? (
        <nav className="mt-8 flex flex-wrap gap-2" aria-label="Gallery categories">
          {categories.map((category) => (
            <a key={category.id} href={`#${category.id}`} className="filter-chip text-bb-ink">
              {category.title}
            </a>
          ))}
        </nav>
      ) : null}

      {hasPhotos ? (
        <div className="mt-12 flex flex-col gap-16">
          {categories.map((category) => (
            <section key={category.id} id={category.id} className="scroll-mt-24">
              <h2 className="font-heading text-display-md font-semibold text-bb-ink">
                {category.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {photoCountLabel(category.images.length)}
              </p>
              <GalleryGrid
                images={category.images.map((item) => ({
                  id: item.id,
                  src: item.src,
                  label: category.title,
                }))}
                showCaption={false}
              />
            </section>
          ))}
          {rest.length > 0 ? (
            <section id="more-from-the-kitchen" className="scroll-mt-24">
              <h2 className="font-heading text-display-md font-semibold text-bb-ink">
                More from the kitchen
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {photoCountLabel(rest.length)}
              </p>
              <GalleryGrid
                images={rest.map((item) => ({
                  id: item.id,
                  src: item.src,
                  label: galleryTitleFromFilename(item.filename),
                }))}
                showCaption={true}
              />
            </section>
          ) : null}
        </div>
      ) : (
        <Card className="mt-12 max-w-lg p-8 text-sm text-muted-foreground">
          <p>Gallery photos coming soon — check back shortly.</p>
        </Card>
      )}

      <div className="mt-14 flex">
        <Button asChild size="lg">
          <Link href="/shop">Shop the collection</Link>
        </Button>
      </div>
    </div>
  );
}
