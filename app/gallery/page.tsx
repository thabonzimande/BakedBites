import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  getGalleryPageImages,
  galleryTitleFromFilename,
} from "@/lib/public-assets";

export default function GalleryPage(): React.ReactNode {
  const files = getGalleryPageImages();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="text-center">
        <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
          Gallery
        </h1>
        <p className="mt-4 font-serif text-lg text-muted-foreground">
          Cakes, cupcakes, and moments from our kitchen — celebrations, custom
          orders, and treats made with love.
        </p>
      </header>

      {files.length === 0 ? (
        <div className="glassmorphic-card mx-auto mt-12 max-w-lg p-8 text-center text-sm text-muted-foreground">
          <p>Gallery photos coming soon — check back shortly.</p>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((item) => (
            <figure
              key={item.id}
              className="card-3d overflow-hidden rounded-2xl border border-border/60 bg-white"
            >
              <div className="relative aspect-square w-full bg-soft-buttercream">
                <Image
                  src={item.src}
                  alt={galleryTitleFromFilename(item.filename)}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
              <figcaption className="p-4 text-center font-serif text-sm font-medium text-deep-chocolate">
                {galleryTitleFromFilename(item.filename)}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="mt-14 flex justify-center">
        <Button
          asChild
          className="btn-3d rounded-full bg-caramel-gold px-10 text-white hover:bg-caramel-gold/90"
        >
          <Link href="/shop">Shop the collection</Link>
        </Button>
      </div>
    </div>
  );
}
