import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

export const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);

    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push("...");
    }
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-center gap-1.5 flex-wrap"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-sm font-medium bg-white dark:bg-[#141923] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40 disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        <ChevronLeftIcon className="w-4 h-4" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      {pages.map((p, idx) =>
        p === "..." ? (
          <span
            key={`ellipsis-${idx}`}
            className="px-2 text-sm text-slate-400 dark:text-slate-500 select-none"
          >
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`h-9 min-w-[36px] px-2.5 rounded-xl text-sm font-mono font-medium border transition-colors ${
              p === page
                ? "bg-cyan-500 text-white border-cyan-500 shadow-sm"
                : "bg-white dark:bg-[#141923] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40"
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-sm font-medium bg-white dark:bg-[#141923] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#222A3A] hover:border-cyan-500/40 disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRightIcon className="w-4 h-4" />
      </button>
    </nav>
  );
};
