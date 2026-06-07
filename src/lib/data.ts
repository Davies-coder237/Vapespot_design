import type {
  BrandEntry,
  CatalogueMeta,
  CategoryMeta,
  LeafFile,
  Product,
  SearchEntry,
  SubCategoryMeta,
  SubSubCategoryMeta,
} from "./types";

const BASE = "/data";

const FALLBACK_IMAGE = "/placeholder.svg";

// ----- Caching -----
let metaPromise: Promise<CatalogueMeta> | null = null;
const leafPromises = new Map<string, Promise<LeafFile | null>>();
let searchPromise: Promise<SearchEntry[]> | null = null;

async function safeFetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url);
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function loadMeta(): Promise<CatalogueMeta> {
  if (!metaPromise) {
    metaPromise = safeFetchJson<CatalogueMeta>(`${BASE}/meta.json`, { categories: [] });
  }
  return metaPromise;
}

/** Load a leaf file by its meta `file` value (e.g. "e-cigarettes/disposables.json"). */
export async function loadLeafFile(file: string): Promise<LeafFile | null> {
  if (!file) return null;
  if (!leafPromises.has(file)) {
    leafPromises.set(
      file,
      safeFetchJson<LeafFile | null>(`${BASE}/${file}`, null).then((raw) => {
        if (!raw) return null;
        const [cat, sub, subsub] = raw.path;
        const products = (raw.products ?? []).map((p) => ({
          ...p,
          category: cat,
          subcategory: sub,
          subsubcategory: subsub,
        }));
        return { ...raw, products };
      }),
    );
  }
  return leafPromises.get(file)!;
}

export async function loadSearchIndex(): Promise<SearchEntry[]> {
  if (!searchPromise) {
    searchPromise = safeFetchJson<SearchEntry[]>(`${BASE}/search.json`, []);
  }
  return searchPromise;
}

export async function searchProducts(query: string, limit = 20): Promise<SearchEntry[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const index = await loadSearchIndex();
  const out: SearchEntry[] = [];
  for (const item of index) {
    const hay =
      item.name.toLowerCase() +
      " " +
      (item.brand ?? "").toLowerCase() +
      " " +
      (item.series ?? "").toLowerCase();
    if (hay.includes(q)) {
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}

/** Find a product by id — uses search.json to locate the owning leaf file. */
export async function findProduct(id: string): Promise<Product | null> {
  const index = await loadSearchIndex();
  const hit = index.find((s) => s.id === id);
  if (!hit) return null;
  const leaf = await loadLeafFile(hit.file);
  return leaf?.products.find((p) => p.id === id) ?? null;
}

// ----- Navigation helpers -----

export type NavAction = "load" | "expand";

export interface NavNode {
  slug: string;
  label: string;
  count: number;
  file?: string;
  action: NavAction;
  children: NavNode[];
}

export function buildNavTree(meta: CatalogueMeta): NavNode[] {
  return meta.categories.map((cat) => categoryToNav(cat));
}

function categoryToNav(cat: CategoryMeta): NavNode {
  if ((!cat.subcategories || cat.subcategories.length === 0) && cat.file) {
    return {
      slug: cat.slug,
      label: cat.label,
      count: cat.count ?? 0,
      file: cat.file,
      action: "load",
      children: [],
    };
  }
  return {
    slug: cat.slug,
    label: cat.label,
    count: cat.count ?? 0,
    action: "expand",
    children: (cat.subcategories ?? []).map((s) => subToNav(s)),
  };
}

function subToNav(sub: SubCategoryMeta): NavNode {
  if ((!sub.sub_subcategories || sub.sub_subcategories.length === 0) && sub.file) {
    return {
      slug: sub.slug,
      label: sub.label,
      count: sub.count,
      file: sub.file,
      action: "load",
      children: [],
    };
  }
  return {
    slug: sub.slug,
    label: sub.label,
    count: sub.count,
    action: "expand",
    children: (sub.sub_subcategories ?? []).map((ss) => subSubToNav(ss)),
  };
}

function subSubToNav(ss: SubSubCategoryMeta): NavNode {
  return {
    slug: ss.slug,
    label: ss.label,
    count: ss.count,
    file: ss.file,
    action: "load",
    children: [],
  };
}

/** Resolve a leaf within a category from `sub` / `subsub` slugs. */
export function resolveLeaf(
  cat: CategoryMeta | undefined,
  sub?: string,
  subsub?: string,
): { file: string; label: string } | null {
  if (!cat) return null;
  if (!sub) {
    if (cat.file) return { file: cat.file, label: cat.label };
    return null;
  }
  const s = cat.subcategories.find((x) => x.slug === sub);
  if (!s) return null;
  if (!subsub) {
    if (s.file) return { file: s.file, label: s.label };
    return null;
  }
  const ss = s.sub_subcategories.find((x) => x.slug === subsub);
  if (ss?.file) return { file: ss.file, label: ss.label };
  return null;
}

// ----- Image helpers -----

const CATEGORY_IMAGE_ALIASES: Record<string, string> = { tabac: "tobacco" };

export function categoryImage(slug: string): string {
  const name = CATEGORY_IMAGE_ALIASES[slug] ?? slug;
  return `/images/cat/cat-${name}.webp`;
}

export function subcategoryImage(slug: string): string {
  return `/images/cat/sub-${slug}.webp`;
}

/** Sub-sub images don't exist yet — fall back to parent sub or category. */
export function subSubImage(_categorySlug: string, subSlug: string): string {
  return `/images/cat/sub-${subSlug}.webp`;
}

export function brandImage(slug: string): string {
  return `/images/brand/brand-${slug}.webp`;
}

export function productThumb(product: Pick<Product, "image"> | undefined): string {
  return product?.image?.thumb || FALLBACK_IMAGE;
}

export function productCard(product: Pick<Product, "image"> | undefined): string {
  return product?.image?.card || product?.image?.thumb || FALLBACK_IMAGE;
}

export function onImageError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.src.endsWith(FALLBACK_IMAGE)) return;
  img.src = FALLBACK_IMAGE;
}

// Trending — best-effort, optional file. New schema embeds full products.
interface TrendingFile {
  generated_at?: string;
  count?: number;
  products?: Product[];
  trending?: string[]; // legacy
}
let trendingPromise: Promise<Product[]> | null = null;
export async function loadTrendingProducts(): Promise<Product[]> {
  if (!trendingPromise) {
    trendingPromise = safeFetchJson<TrendingFile>(`${BASE}/trending.json`, {}).then(
      (d) => (Array.isArray(d?.products) ? d.products! : []),
    );
  }
  return trendingPromise;
}
export async function loadTrendingIds(): Promise<string[]> {
  const list = await loadTrendingProducts();
  return list.map((p) => p.id);
}

export function formatPrice(price: number | null | undefined): string {
  if (price == null || Number.isNaN(price)) return "Price on request";
  return `A$ ${price.toFixed(2)}`;
}

// Re-export brand type
export type { BrandEntry };
