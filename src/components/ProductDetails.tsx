import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { QuantitySelector } from "./QuantitySelector";
import { SpecificationsTable } from "./SpecificationsTable";
import { ProductCard } from "./ProductCard";
import { useMyList } from "@/lib/storage";
import { toast } from "sonner";
import {
  formatPrice,
  loadLeafFile,
  loadSearchIndex,
  onImageError,
  productCard,
} from "@/lib/data";

export function ProductDetails({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const { add } = useMyList();
  const [related, setRelated] = useState<Product[]>([]);
  const [crumbs, setCrumbs] = useState<{ label: string; href?: string }[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const idx = await loadSearchIndex();
      const hit = idx.find((s) => s.id === product.id);
      if (!hit) return;
      const leaf = await loadLeafFile(hit.file);
      if (cancelled || !leaf) return;
      const all = leaf.products;
      const curIdx = all.findIndex((p) => p.id === product.id);
      const total = all.length;
      const seen = new Set<string>();
      const pool: Product[] = [];
      for (let i = 1; i <= 5; i++) {
        const b = all[((curIdx - i) + total) % total];
        const a = all[(curIdx + i) % total];
        if (b.id !== product.id && !seen.has(b.id)) { seen.add(b.id); pool.push(b); }
        if (a.id !== product.id && !seen.has(a.id)) { seen.add(a.id); pool.push(a); }
      }
      const shuffled = pool.sort(() => Math.random() - 0.5);
      setRelated(shuffled);
      setCrumbs(hit.path.map((p) => ({ label: p })));
    })();
    return () => { cancelled = true; };
  }, [product.id]);

  // Infinite scroll for "You May Also Like"
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || related.length === 0) return;
    const handleScroll = () => {
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) {
        el.scrollLeft -= half;
      }
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [related]);

  const doubledRelated = [...related, ...related];

  return (
    <article className="pb-8">
      <div className="w-full bg-white flex items-center justify-center" style={{ height: "min(60vw, 500px)", minHeight: 280 }}>
        <img
          src={productCard(product)}
          alt={product.name}
          onError={onImageError}
          className="max-h-full max-w-full object-contain p-6"
        />
      </div>

      <div className="px-4 md:px-6 space-y-6 pt-4">
        <nav className="flex items-center gap-1.5 text-xs text-[#6E6E73] capitalize flex-wrap">
          <Link to="/" className="text-[#7C3AED] hover:underline">Home</Link>
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3 text-[#9E9E9E]" />
              <span className={i === crumbs.length - 1 ? "text-[#6E6E73]" : "text-[#7C3AED]"}>
                {c.label}
              </span>
            </span>
          ))}
        </nav>

        <header className="space-y-2">
          {product.brand && (
            <p className="text-[13px] font-bold uppercase tracking-[0.05em] text-[#7C3AED]">
              {product.brand}
              {product.series ? ` · ${product.series}` : ""}
            </p>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-black leading-tight">
            {product.name}
          </h1>
          <p className="text-[26px] font-bold text-black">
            {formatPrice(product.price_aud)}
          </p>
        </header>

        <div className="flex items-center gap-3">
          <QuantitySelector value={qty} onChange={(v) => setQty(Math.max(1, v))} min={1} />
          <button
            type="button"
            onClick={() => {
              add(product.id, qty);
              toast.success(`Added ${qty} × ${product.name} to your list`);
            }}
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 bg-black text-white text-[15px] font-semibold rounded-none hover:opacity-90"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add to My List
          </button>
        </div>

        <section className="space-y-4">
          <div>
            <h2 className="text-3xl font-bold text-black tracking-tight">Specifications</h2>
            <p className="text-[15px] text-[#9E9E9E] mt-1">Technical details</p>
          </div>
          <SpecificationsTable specs={product.specs} />
        </section>

        {related.length > 0 && (
          <section className="space-y-3 -mx-4 md:-mx-6">
            <h2 className="text-lg font-bold text-black px-4 md:px-6">You May Also Like</h2>
            <div
              ref={scrollerRef}
              className="flex gap-4 overflow-x-auto px-4 md:px-6 pb-4"
              style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
            >
              {doubledRelated.map((p, i) => (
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
        )}
      </div>
    </article>
  );
}
