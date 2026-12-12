import { useState } from "react";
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
  counts = {},
}) {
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

      {/* STATUS FILTERS */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter tasks by status"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          className="
            -mx-1 flex min-w-0 items-center gap-2
            overflow-x-auto px-1 py-1
            [&::-webkit-scrollbar]:hidden
          "
        >
          {filters.map((filter) => {
            const active = status === filter.value;
            const count = counts[filter.value] ?? 0;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onStatusChange(filter.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-all duration-200",
                  active
                    ? "border-transparent bg-foreground font-semibold text-background shadow-sm"
                    : "border-border bg-card font-medium text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <span>{filter.label}</span>

                <span
                  className={cn(
                    "text-xs",
                    active ? "text-background/60" : "text-muted-foreground/70",
                  )}
                >
                  ·
                </span>

                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    active ? "text-background" : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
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
