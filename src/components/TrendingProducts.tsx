import { useEffect, useState } from "react";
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

  useEffect(() => {
    loadTrendingProducts()
      .then((list) => setItems(shuffle(list).slice(0, 6)))
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-xl md:text-2xl font-bold text-black px-4 md:px-6">
        Trending Products
      </h2>
      <div className="flex flex-col gap-3">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
