import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const filters = [
  { value: "all", label: "All" },
  { value: "scheduled", label: "Pending" },
  { value: "running", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "paused", label: "Paused" },
  { value: "delayed", label: "Rescheduled" },
];

export default function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  total,
}) {
  // Show the horizontal scrollbar only while the filters are being scrolled
  const [scrolling, setScrolling] = useState(false);
  const timer = useRef(null);

  const handleScroll = () => {
    setScrolling(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScrolling(false), 700);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section className="space-y-3">
      {/* SEARCH */}
      <div className="relative">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title or description"
          aria-label="Search tasks"
          className="
            h-12 w-full rounded-full border border-border
            bg-card pl-11 pr-12 text-sm text-foreground
            shadow-soft outline-none transition
            placeholder:text-muted-foreground
            focus:border-brand focus:ring-4 focus:ring-brand/20
            [&::-webkit-search-cancel-button]:appearance-none
          "
        />

        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* STATUS FILTERS: one scrollable row, scrollbar appears while scrolling */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter tasks by status"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          className="-mx-1 flex min-w-0 items-center gap-2 overflow-x-auto px-1 py-1 [&::-webkit-scrollbar]:hidden"
        >
          {filters.map((filter) => {
            const active = status === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onStatusChange(filter.value)}
                aria-pressed={active}
                className={cn(
                  "h-9 shrink-0 rounded-full border px-4 text-sm transition-colors",
                  active
                    ? "border-transparent bg-foreground font-semibold text-background"
                    : "border-border bg-card font-medium text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <span
          aria-live="polite"
          className="hidden shrink-0 text-xs font-medium text-muted-foreground sm:block"
        >
          <span className="font-semibold text-foreground">{total}</span>{" "}
          {total === 1 ? "task" : "tasks"}
        </span>
      </div>
    </section>
  );
}
