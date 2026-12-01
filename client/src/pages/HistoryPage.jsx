import { useEffect, useState } from "react";
import { History, CheckCircle2, Clock3, CalendarDays } from "lucide-react";
import toast from "react-hot-toast";
import useApi from "@/hooks/useApi";
import { formatDate, formatDuration } from "@/lib/utils";
export default function HistoryPage() {
  const api = useApi();
  const [items, setItems] = useState([]),
    [summary, setSummary] = useState(null),
    [loading, setLoading] = useState(true);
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
  }, []);
  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm text-[#92958a]">
          A record of the work you've completed.
        </p>
        <h2 className="mt-2 text-3xl font-bold">Task history</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="w-fullmd border border-[#e0e1d8] bg-[#fafaf6] p-5">
          <div className="flex items-center gap-2 text-sm text-[#85887d]">
            <CheckCircle2 size={17} /> Completed tasks
          </div>
          <p className="mt-3 text-3xl font-bold">
            {summary?.completedTasks ?? "—"}
          </p>
        </div>
        <div className="w-fullmd border border-[#e0e1d8] bg-[#fafaf6] p-5">
          <div className="flex items-center gap-2 text-sm text-[#85887d]">
            <Clock3 size={17} /> Total tracked time
          </div>
          <p className="mt-3 text-3xl font-bold">
            {summary ? formatDuration(summary.totalWorkingSeconds) : "—"}
          </p>
        </div>
      </div>
      {loading ? (
        <p className="py-14 text-center text-sm text-[#85887d]">
          Loading history…
        </p>
      ) : items.length === 0 ? (
        <div className="w-fullmd border border-dashed border-[#d6d8cc] p-14 text-center">
          <History className="mx-auto text-[#a2a498]" size={30} />
          <h3 className="mt-4 font-semibold">Nothing completed yet</h3>
          <p className="mt-1 text-sm text-[#85887d]">
            Completed tasks will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden w-fullmd border border-[#e0e1d8] bg-[#fafaf6]">
          <div className="border-b border-[#e6e7de] px-5 py-4 font-semibold">
            Recently completed
          </div>
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-3 border-b border-[#ecece5] px-5 py-4 last:border-0 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 w-fullfull bg-[#e8efcf] p-2 text-[#687b2e]">
                  <CheckCircle2 size={17} />
                </div>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  {item.description && (
                    <p className="mt-1 line-clamp-1 text-sm text-[#85887d]">
                      {item.description}
                    </p>
                  )}
                  <p className="mt-2 flex items-center gap-1 text-xs text-[#999c91]">
                    <CalendarDays size={13} />
                    {formatDate(item.completedAt, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#687b2e]">
                {formatDuration(item.totalDurationSeconds)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
