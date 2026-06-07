/**
 * "Show more" pagination — keeps 100-per-page logic but displays
 * a progress bar + square "Show more" button instead of page numbers.
 */
export function Pagination({
  page,
  totalPages,
  onChange,
  totalItems,
  itemsPerPage,
}: {
  page: number;
  totalPages: number;
  onChange: (n: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
}) {
  if (totalPages <= 1) return null;

  const shown = Math.min((itemsPerPage ?? 100) * page, totalItems ?? page * (itemsPerPage ?? 100));
  const total = totalItems ?? totalPages * (itemsPerPage ?? 100);
  const progress = Math.round((shown / total) * 100);

  return (
    <div className="flex flex-col items-center gap-4 py-8 px-4">
      <p className="text-sm text-[#6E6E73]">
        Showing {shown} of {total}
      </p>

      <div className="w-full max-w-xs h-[3px] bg-[#E5E5E5] rounded-full overflow-hidden">
        <div
          className="h-full bg-black transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {page < totalPages && (
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          className="mt-1 px-12 py-3 border border-black text-black text-[15px] font-semibold rounded-none hover:bg-black hover:text-white transition-colors"
        >
          Show more
        </button>
      )}
    </div>
  );
}
