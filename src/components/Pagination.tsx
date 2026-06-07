import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Numeric pagination. Previous arrow only when not on page 1.
 * Next arrow only when not on the last page. No surrounding rectangle.
 */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (n: number) => void;
}) {
  if (totalPages <= 1) return null;

  // Build list: 1 … (page-1) page (page+1) … last
  const pages: (number | "…")[] = [];
  const push = (n: number) => {
    if (!pages.includes(n)) pages.push(n);
  };
  push(1);
  if (page - 1 > 2) pages.push("…");
  if (page - 1 > 1) push(page - 1);
  if (page !== 1 && page !== totalPages) push(page);
  if (page + 1 < totalPages) push(page + 1);
  if (page + 1 < totalPages - 1) pages.push("…");
  if (totalPages > 1) push(totalPages);

  return (
    <nav className="flex items-center justify-center gap-1 py-8" aria-label="Pagination">
      {page > 1 && (
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
          className="p-1.5 text-black hover:opacity-70"
        >
          <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      )}

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-[#9E9E9E] select-none">
            …
          </span>
        ) : p === page ? (
          <span
            key={p}
            className="h-8 w-8 rounded-full bg-black text-white text-sm font-semibold flex items-center justify-center"
          >
            {p}
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className="px-2.5 py-1.5 text-[15px] text-[#6E6E73] hover:text-black"
          >
            {p}
          </button>
        ),
      )}

      {page < totalPages && (
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
          className="p-1.5 text-black hover:opacity-70"
        >
          <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      )}
    </nav>
  );
}
