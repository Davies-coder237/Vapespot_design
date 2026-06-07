import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { categoryImage, loadMeta, onImageError } from "@/lib/data";
import type { CategoryMeta } from "@/lib/types";

export const Route = createFileRoute("/products/")({
  head: () => ({ meta: [{ title: "All Categories — VapeCat" }] }),
  component: ProductsIndex,
});

function ProductsIndex() {
  const [cats, setCats] = useState<CategoryMeta[]>([]);
  useEffect(() => {
    loadMeta().then((m) => setCats(m.categories));
  }, []);

  return (
    <div className="py-4 space-y-4 px-4">
      <h1 className="text-2xl font-bold">All Categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {cats.map((c) => (
          <Link
            key={c.slug}
            to="/products/$category"
            params={{ category: c.slug }}
            search={{}}
            className="rounded-xl bg-muted/40 overflow-hidden"
          >
            <div className="aspect-square bg-muted">
              <img
                src={categoryImage(c.slug)}
                alt={c.label}
                loading="lazy"
                onError={onImageError}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-2 py-2 text-sm font-medium capitalize text-center">
              {c.label}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
