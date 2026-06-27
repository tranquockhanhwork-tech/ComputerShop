"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

import { ProductCard } from "@/features/products/components/ProductCard";
import type {
  DatabaseProduct,
  Product,
} from "@/shared/types/product";

type FeaturedProductsCarouselProps = {
  products: Array<Product | DatabaseProduct>;
};

export function FeaturedProductsCarousel({
  products,
}: FeaturedProductsCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateCarouselState = useCallback(() => {
    if (!emblaApi) {
      return;
    }

    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  const refreshCarousel = useCallback(() => {
    if (!emblaApi) {
      return;
    }

    setScrollSnaps(emblaApi.scrollSnapList());
    updateCarouselState();
  }, [emblaApi, updateCarouselState]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  useEffect(() => {
    if (!emblaApi) {
      return;
    }

    const frame = window.requestAnimationFrame(refreshCarousel);
    emblaApi.on("select", updateCarouselState);
    emblaApi.on("reInit", refreshCarousel);

    return () => {
      window.cancelAnimationFrame(frame);
      emblaApi.off("select", updateCarouselState);
      emblaApi.off("reInit", refreshCarousel);
    };
  }, [emblaApi, refreshCarousel, updateCarouselState]);

  if (products.length === 0) {
    return (
      <div className="panel-soft p-6 text-sm leading-7 text-slate-300">
        Chưa có sản phẩm nổi bật để hiển thị.
      </div>
    );
  }

  const hasMultipleProducts = products.length > 1;
  const hasMultipleSnaps = scrollSnaps.length > 1;

  return (
    <div className="space-y-5">
      {hasMultipleProducts ? (
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="btn-secondary min-w-24 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label="Xem nhóm sản phẩm trước"
          >
            Trước
          </button>
          <button
            type="button"
            className="btn-secondary min-w-24 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label="Xem nhóm sản phẩm tiếp theo"
          >
            Sau
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="-ml-4 flex touch-pan-y">
          {products.map((product) => (
            <div
              key={product.slug}
              className="min-w-0 flex-[0_0_88%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
            >
              <div className="h-full">
                <ProductCard product={product} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {hasMultipleSnaps ? (
        <div className="flex items-center justify-center gap-2">
          {scrollSnaps.map((_, index) => {
            const isSelected = index === selectedIndex;

            return (
              <button
                key={index}
                type="button"
                className={`h-2.5 rounded-full transition ${
                  isSelected
                    ? "w-8 bg-teal-300"
                    : "w-2.5 bg-white/20 hover:bg-amber-300/70"
                }`}
                onClick={() => scrollTo(index)}
                aria-label={`Tới nhóm sản phẩm ${index + 1}`}
                aria-current={isSelected ? "true" : undefined}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
