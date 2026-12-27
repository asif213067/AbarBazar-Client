"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import type { ListingImage } from "@/types/marketplace";

interface ListingGalleryProps {
  title: string;
  images: ListingImage[];
}

export function ListingGallery({ title, images }: ListingGalleryProps) {
  const safeImages =
    images.length > 0
      ? images
      : [{ url: "/images/homepage-banner.png", fileId: null }];

  const [activeIndex, setActiveIndex] = useState(0);
  const current = safeImages[activeIndex] ?? safeImages[0];
  const hasMultiple = safeImages.length > 1;

  const showPrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? safeImages.length - 1 : prev - 1
    );
  };

  const showNext = () => {
    setActiveIndex((prev) =>
      prev === safeImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div>
      {/* Main Image */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-low">
          <MarketplaceImage
            src={current.url}
            alt={`${title} — image ${activeIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm transition-colors hover:bg-card hover:text-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next image"
                className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm transition-colors hover:bg-card hover:text-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Thumbnail Strip */}
      {hasMultiple && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {safeImages.map((img, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${img.url}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View image ${index + 1}`}
                aria-current={active ? "true" : undefined}
                className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-card p-0.5 transition-all duration-150 ${
                  active
                    ? "border-primary shadow-sm"
                    : "border-border opacity-80 hover:border-outline-variant hover:opacity-100"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-lg bg-surface-low">
                  <MarketplaceImage
                    src={img.url}
                    alt={`${title} thumbnail ${index + 1}`}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
