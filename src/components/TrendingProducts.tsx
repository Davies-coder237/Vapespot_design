import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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

  if (items.length === 0) return null;

  const scrollBy = (amount: number) =>
    scrollerRef.current?.scrollBy({ left: amount, behavior: "smooth" });

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-4 md:px-6">
        <h2 className="text-xl md:text-2xl font-bold text-black">Trending Products</h2>
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-320)}
            aria-label="Scroll left"
            className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-[#F5F5F7]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(320)}
            aria-label="Scroll right"
            className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-[#F5F5F7]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto px-4 md:px-6 pb-4"
        style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
      >
        {items.map((p) => (
          <div
            key={p.id}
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
