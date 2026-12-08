import { useEffect, useMemo, useState } from "react";
import {
  History,
  CheckCircle2,
  Clock3,
  Search,
  List,
  Timer,
  ChevronDown,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import useApi from "@/hooks/useApi";
import { formatDate, formatDuration } from "@/lib/utils";

const TABS = [
  { id: "date", label: "By date", icon: List },
  { id: "time", label: "By time spent", icon: Timer },
];

function dayLabel(value) {
  const d = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const full = formatDate(value, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  if (d.toDateString() === today.toDateString()) return `Today - ${full}`;
  if (d.toDateString() === yesterday.toDateString())
    return `Yesterday - ${full}`;
  return full;
}

export default function HistoryPage() {
  const api = useApi();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("date");
  const [selected, setSelected] = useState(() => new Set());
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/tasks/history", {
          params: { page: 1, limit: 100 },
        });
        setItems(data.data.history || []);
        setSummary(data.data.summary || null);
      } catch (e) {
        toast.error(
          e.response?.data?.message || "Could not load task history.",
        );
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title?.toLowerCase().includes(q) ||
        i.description?.toLowerCase().includes(q),
    );
  }, [items, query]);

  // Sections: grouped by day, or one flat list sorted by time spent
  const sections = useMemo(() => {
    if (tab === "time") {
      const sorted = [...filtered].sort(
        (a, b) => (b.totalDurationSeconds || 0) - (a.totalDurationSeconds || 0),
      );
      return [{ key: "all", label: "Longest tasks first", tasks: sorted }];
    }
    const map = new Map();
    filtered.forEach((item) => {
      const key = new Date(item.completedAt).toDateString();
      if (!map.has(key))
        map.set(key, { key, label: dayLabel(item.completedAt), tasks: [] });
      map.get(key).tasks.push(item);
    });
    return Array.from(map.values());
  }, [filtered, tab]);

  const toggleOne = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleSection = (tasks) =>
    setSelected((prev) => {
      const next = new Set(prev);
      const all = tasks.every((t) => next.has(t._id));
      tasks.forEach((t) => (all ? next.delete(t._id) : next.add(t._id)));
      return next;
    });

  const selectedSeconds = items
    .filter((i) => selected.has(i._id))
    .reduce((sum, i) => sum + (i.totalDurationSeconds || 0), 0);

  return (
    <div className="mx-auto w-full space-y-5">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold">Task history</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A record of the work you&apos;ve completed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 font-medium">
            <CheckCircle2 size={15} className="text-brand" />
            {summary ? summary.completedTasks : "—"} completed
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 font-semibold text-ink">
            <Clock3 size={15} />
            {summary ? formatDuration(summary.totalWorkingSeconds) : "—"}{" "}
            tracked
          </span>
        </div>
      </div>

      {/* SEARCH / SELECTION BAR */}
      {selected.size > 0 ? (
        <div className="flex h-12 items-center justify-between rounded-full bg-ink px-5 text-sm text-white shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              aria-label="Clear selection"
              className="grid size-7 place-items-center rounded-full hover:bg-white/10"
            >
              <X size={16} />
            </button>
            <span className="font-semibold">{selected.size} selected</span>
          </div>
          <span className="text-white/70">
            {formatDuration(selectedSeconds)} total
          </span>
        </div>
      ) : (
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history"
            className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm shadow-[var(--shadow-soft)] transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/20"
          />
        </div>
      )}

      {/* TABS */}
      <div className="flex gap-2 border-b border-border">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition ${
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {label}
              {active && (
                <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-brand" />
              )}
            </button>
          );
        })}
      </div>

      {/* CONTENT */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Nothing completed yet"
          text="Finish a task and it will show up here."
        />
      ) : sections.every((s) => s.tasks.length === 0) ? (
        <EmptyState
          title="No matches"
          text={`No completed tasks match "${query}".`}
        />
      ) : (
        <div className="space-y-5">
          {sections.map((section) => {
            const allChecked = section.tasks.every((t) => selected.has(t._id));
            return (
              <section
                key={section.key}
                className="overflow-hidden rounded-lg border border-border bg-card shadow-[var(--shadow-card)]"
              >
                {/* Section header */}
                <div className="flex items-center gap-4 border-b border-border px-5 py-4">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => toggleSection(section.tasks)}
                    aria-label={`Select all: ${section.label}`}
                    className="size-4 shrink-0"
                  />
                  <h3 className="text-sm font-semibold sm:text-base">
                    {section.label}
                  </h3>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {section.tasks.length}{" "}
                    {section.tasks.length === 1 ? "task" : "tasks"}
                  </span>
                </div>

                {/* Rows */}
                <ul>
                  {section.tasks.map((item) => {
                    const isSelected = selected.has(item._id);
                    const isOpen = expanded === item._id;
                    return (
                      <li
                        key={item._id}
                        className={`border-b border-border last:border-0 transition-colors ${
                          isSelected ? "bg-brand-soft" : "hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center gap-3 px-5 py-3 sm:gap-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleOne(item._id)}
                            aria-label={`Select ${item.title}`}
                            className="size-4 shrink-0"
                          />

                          <span className="hidden w-[72px] shrink-0 text-xs text-muted-foreground sm:block">
                            {formatDate(item.completedAt, {
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </span>

                          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand text-ink">
                            <CheckCircle2 size={15} />
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setExpanded(isOpen ? null : item._id)
                            }
                            className="flex min-w-0 flex-1 items-baseline gap-2 text-left"
                          >
                            <span className="truncate text-sm font-semibold">
                              {item.title}
                            </span>
                            {item.description && (
                              <span className="hidden truncate text-xs text-muted-foreground md:inline">
                                {item.description}
                              </span>
                            )}
                          </button>

                          <span className="shrink-0 text-xs font-semibold tabular-nums">
                            {formatDuration(item.totalDurationSeconds)}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setExpanded(isOpen ? null : item._id)
                            }
                            aria-label={
                              isOpen ? "Hide details" : "Show details"
                            }
                            aria-expanded={isOpen}
                            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary"
                          >
                            <ChevronDown
                              size={16}
                              className={`transition-transform ${
                                isOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {/* Expanded details */}
                        {isOpen && (
                          <div className="space-y-2 px-5 pb-4 pl-[52px] text-sm sm:pl-[140px]">
                            <p className="text-muted-foreground">
                              {item.description || "No description added."}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Completed{" "}
                              {formatDate(item.completedAt, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyState({ title, text }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-14 text-center">
      <div className="icon-surface mx-auto rounded-full">
        <History size={20} />
      </div>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
