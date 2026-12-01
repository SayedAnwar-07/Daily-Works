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
  return (
    <section className="space-y-4">
      {/* FULL WIDTH SEARCH */}
      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title or description..."
          className="
            h-12 w-full rounded-md border border-border
            bg-card pl-11 pr-11 text-sm text-foreground
            shadow-sm outline-none transition-all
            placeholder:text-muted-foreground
            focus:border-[#89975d]
            focus:ring-4 focus:ring-[#89975d]/10
          "
        />

        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* STATUS FILTERS */}
      <div className="flex items-center justify-between gap-3">
        <div className="grid grid-cols-3 md:grid-cols-6 min-w-0 items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => onStatusChange(filter.value)}
              className={cn(
                "shrink-0 rounded-md px-4 py-2 text-sm font-medium transition-all border",
                status === filter.value
                  ? "bg-[#647746] text-white shadow-sm"
                  : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <span className="hidden shrink-0 text-xs font-medium text-muted-foreground sm:block">
          {total} tasks
        </span>
      </div>
    </section>
  );
}
