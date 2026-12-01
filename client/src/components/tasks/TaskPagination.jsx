import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TaskPagination({
  currentPage,
  totalPages,
  firstItem,
  lastItem,
  totalItems,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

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

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-md"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </Button>

        {pages.map((page) => (
          <Button
            key={page}
            variant={currentPage === page ? "default" : "outline"}
            size="icon"
            className={
              currentPage === page
                ? "size-9 rounded-md bg-[#647746] text-white hover:bg-[#53643a]"
                : "size-9 rounded-md"
            }
            onClick={() => onPageChange(page)}
            aria-label={`Page ${page}`}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </Button>
        ))}

        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-md"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </Button>
      </div>
    </div>
  );
}
