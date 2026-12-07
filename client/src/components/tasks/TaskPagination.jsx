import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Builds the page list, collapsing long ranges into "…" (e.g. 1 … 4 5 6 … 20)
function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push("start-ellipsis");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < totalPages - 1) items.push("end-ellipsis");

  items.push(totalPages);
  return items;
}

export default function TaskPagination({
  currentPage,
  totalPages,
  firstItem,
  lastItem,
  totalItems,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const items = getPageItems(currentPage, totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-5 sm:flex-row">
      <p className="text-xs text-muted-foreground sm:text-sm">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {firstItem}–{lastItem}
        </span>{" "}
        of <span className="font-semibold text-foreground">{totalItems}</span>{" "}
        tasks
      </p>

      {/* Pill track, like the bottom nav in the design */}
      <nav
        aria-label="Pagination"
        className="flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-soft"
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-foreground hover:bg-secondary disabled:opacity-40"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </Button>

        {items.map((item) =>
          typeof item === "string" ? (
            <span
              key={item}
              aria-hidden="true"
              className="grid size-9 place-items-center text-sm text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              variant="ghost"
              size="icon"
              className={`size-9 rounded-full text-sm shadow-none ${
                currentPage === item
                  ? "bg-brand font-bold text-ink hover:bg-brand-hover hover:text-ink"
                  : "font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={currentPage === item ? "page" : undefined}
            >
              {item}
            </Button>
          ),
        )}

        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-foreground hover:bg-secondary disabled:opacity-40"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </Button>
      </nav>
    </div>
  );
}
