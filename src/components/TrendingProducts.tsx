import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { loadTrendingProducts } from "@/lib/data";
import { ProductCard } from "./ProductCard";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function TrendingProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTrendingProducts()
      .then((list) => setItems(shuffle(list)))
      .catch(() => setItems([]));
  }, []);

  // Seamless infinite scroll: duplicate items, silently reset when passing midpoint
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || items.length === 0) return;

    const handleScroll = () => {
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) {
        el.scrollLeft -= half;
      }
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [items]);

  if (items.length === 0) return null;

  const doubled = [...items, ...items];

  return (
    <section className="space-y-4">
      <h2 className="text-xl md:text-2xl font-bold text-black px-4 md:px-6">
        Trending Products
      </h2>
      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto px-4 md:px-6 pb-4 scrollbar-none"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        {doubled.map((p, i) => (
          <div
            key={`${p.id}-${i}`}
            className="shrink-0 w-[85vw] max-w-[420px]"
            style={{ scrollSnapAlign: "start" }}
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
