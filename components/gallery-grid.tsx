"use client";

import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useLenisRef } from "@/components/motion/smooth-scroll";

interface GalleryPhoto {
  readonly id: string;
  readonly src: string;
  readonly label: string;
}

interface GalleryGridProps {
  images: readonly GalleryPhoto[];
  showCaption: boolean;
}

function neighborIndex(current: number, step: number, total: number): number {
  return (current + step + total) % total;
}

export function GalleryGrid({ images, showCaption }: GalleryGridProps): ReactNode {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lenisRef = useLenisRef();
  const open = activeIndex !== null;
  const active = activeIndex === null ? null : images[activeIndex] ?? null;

  useEffect(() => {
    if (!open) {
      return;
    }
    const instance = lenisRef.current;
    instance?.stop();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setActiveIndex(null);
        return;
      }
      if (images.length < 2) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((current) =>
          current === null ? current : neighborIndex(current, 1, images.length)
        );
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((current) =>
          current === null ? current : neighborIndex(current, -1, images.length)
        );
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      instance?.start();
    };
  }, [open, images.length, lenisRef]);

  return (
    <>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((item, index) => {
          const label = item.label;
          return (
            <figure
              key={item.id}
              className="card-lift overflow-hidden rounded-lg border border-border bg-card"
            >
              <button
                type="button"
                className="focus-ring block w-full cursor-zoom-in text-left"
                aria-label={`Expand ${label}`}
                onClick={() => setActiveIndex(index)}
              >
                <div className="relative aspect-square w-full bg-muted">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                </div>
                {showCaption ? (
                  <span className="block px-4 py-3 font-heading text-sm font-semibold text-bb-ink">
                    {label}
                  </span>
                ) : null}
              </button>
            </figure>
          );
        })}
      </div>

      {active !== null && activeIndex !== null ? (
        <GalleryLightbox
          image={active}
          label={active.label}
          index={activeIndex}
          total={images.length}
          closeRef={closeButtonRef}
          onClose={() => setActiveIndex(null)}
          onStep={(step) =>
            setActiveIndex((current) =>
              current === null ? current : neighborIndex(current, step, images.length)
            )
          }
        />
      ) : null}
    </>
  );
}

function GalleryLightbox({
  image,
  label,
  index,
  total,
  closeRef,
  onClose,
  onStep,
}: {
  image: GalleryPhoto;
  label: string;
  index: number;
  total: number;
  closeRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onStep: (step: number) => void;
}): ReactNode {
  const position = `${index + 1} of ${total}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8">
      <button
        type="button"
        className="absolute inset-0 bg-bb-ink/50"
        aria-label="Close photo"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        data-lenis-prevent=""
        className="relative z-10 w-full max-w-5xl"
      >
        <div className="relative overflow-hidden rounded-lg border-2 border-bb-ink bg-bb-cream shadow-hard">
          <div className="relative h-[min(78vh,860px)] w-full">
            <Image
              src={image.src}
              alt={label}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="focus-ring absolute right-3 top-3 rounded-full border-2 border-bb-ink bg-bb-cream p-2 text-bb-ink shadow-hard-sm"
            aria-label="Close photo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border-2 border-bb-ink bg-bb-cream px-3 py-2 text-bb-ink shadow-hard-sm">
          {total > 1 ? (
            <button
              type="button"
              className="focus-ring inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold text-bb-ink-pink"
              onClick={() => onStep(-1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              Previous
            </button>
          ) : (
            <span />
          )}
          <p className="text-center text-sm font-semibold">
            {label}
            <span className="mt-0.5 block text-xs font-medium text-muted-foreground">{position}</span>
          </p>
          {total > 1 ? (
            <button
              type="button"
              className="focus-ring inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-semibold text-bb-ink-pink"
              onClick={() => onStep(1)}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
}
