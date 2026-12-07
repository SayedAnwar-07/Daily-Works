import {
  CalendarDays,
  CalendarClock,
  Clock,
  Timer,
  Pencil,
  Trash2,
  Play,
  Pause,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { formatDate, formatTime, formatDuration } from "@/lib/utils";
import { useState, useRef, useLayoutEffect } from "react";

// ============================================
// STATUS CONFIGURATION
// Uses the status-* utilities from your theme CSS
// ============================================

const statusClass = {
  completed: "status-completed",
  running: "status-ongoing",
  scheduled: "status-pending",
  paused: "status-paused",
  delayed: "status-rescheduled",
};

const statusLabels = {
  completed: "Completed",
  running: "Ongoing",
  scheduled: "Pending",
  paused: "Paused",
  delayed: "Rescheduled",
};

// ============================================
// COMPONENT
// ============================================

export default function TaskCard({ task, onAction, onEdit, onReschedule }) {
  const scheduledTime = task.delayedUntil || task.scheduledAt || null;

  const isCompleted = task.status === "completed";
  const isRunning = task.status === "running";

  const [deleteOpen, setDeleteOpen] = useState(false);

  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const descRef = useRef(null);

  useLayoutEffect(() => {
    const el = descRef.current;
    if (!el || expanded) return;

    const check = () => setIsClamped(el.scrollHeight > el.clientHeight + 1);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [task.description, expanded]);

  // A running task becomes the black "hero" card, like Quick Shop in the design.
  // Everything else stays a quiet white card.
  const subtle = isRunning ? "text-white/60" : "text-muted-foreground";
  const iconBtn = isRunning
    ? "size-9 rounded-full border-0 bg-white/10 text-white shadow-none hover:bg-white/20 hover:text-white"
    : "size-9 rounded-full border-0 bg-secondary text-secondary-foreground shadow-none hover:bg-accent hover:text-accent-foreground";

  return (
    <article
      className={`
        group w-full rounded-xl border p-4 sm:p-5
        transition-[box-shadow,border-color] duration-200
        ${
          isRunning
            ? "border-transparent bg-ink text-white shadow-card"
            : "border-border bg-card text-card-foreground shadow-soft hover:border-brand hover:shadow-hover"
        }
      `}
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        {/* =====================================
            TASK INFORMATION
        ===================================== */}

        <div className="min-w-0 flex-1">
          {/* TITLE + STATUS */}
          <div className="mb-3 flex flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-start lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:gap-3">
            <h3
              className={`min-w-0 wrap-break-word text-base font-semibold ${
                isRunning ? "text-white" : "text-foreground"
              }`}
            >
              {task.title}
            </h3>

            <span
              className={`
                inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full
                px-2.5 py-1 text-[11px] font-semibold
                ${isRunning ? "bg-brand text-ink" : statusClass[task.status] || statusClass.scheduled}
              `}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {statusLabels[task.status] || task.status}
            </span>
          </div>

          {/* DESCRIPTION */}
          {task.description && (
            <div className="mt-2 max-w-4xl">
              <p
                ref={descRef}
                className={`whitespace-pre-wrap wrap-break-word text-sm leading-relaxed ${subtle} ${
                  expanded ? "" : "line-clamp-2"
                }`}
              >
                {task.description}
              </p>

              {(isClamped || expanded) && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className={`mt-1 rounded text-xs font-semibold hover:underline ${
                    isRunning ? "text-brand" : "text-brand-dark"
                  }`}
                >
                  {expanded ? "See less" : "See full"}
                </button>
              )}
            </div>
          )}

          {/* TASK METADATA */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            {scheduledTime ? (
              <>
                <div className={`flex items-center gap-1.5 text-xs ${subtle}`}>
                  <CalendarDays size={14} className="shrink-0" />
                  <span>
                    {formatDate(scheduledTime, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className={`flex items-center gap-1.5 text-xs ${subtle}`}>
                  <Clock size={14} className="shrink-0" />
                  <span>{formatTime(scheduledTime)}</span>
                </div>
              </>
            ) : (
              <div className={`flex items-center gap-1.5 text-xs ${subtle}`}>
                <CalendarDays size={14} />
                <span>No fixed schedule</span>
              </div>
            )}

            <div className={`flex items-center gap-1.5 text-xs ${subtle}`}>
              <Timer size={14} />
              <span>{formatDuration(task.totalDurationSeconds)}</span>
            </div>
          </div>

          {/* RESCHEDULE INDICATOR */}
          {task.delayedUntil && (
            <div className="status-rescheduled mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
              <CalendarClock size={13} />
              Rescheduled
            </div>
          )}
        </div>

        {/* =====================================
            TASK ACTIONS
        ===================================== */}

        <div
          className={`
            flex flex-wrap items-center gap-2 border-t pt-3
            lg:justify-end lg:border-t-0 lg:pt-0
            ${isRunning ? "border-white/10" : "border-border"}
          `}
        >
          {/* START / PAUSE */}
          {isRunning ? (
            <Button
              size="sm"
              className="h-9 rounded-full border border-white/25 bg-transparent px-4 text-xs font-semibold text-white shadow-none hover:bg-white/10"
              onClick={() => onAction(task, "pause")}
            >
              <Pause size={13} />
              Pause
            </Button>
          ) : !isCompleted ? (
            <Button
              size="sm"
              className="h-9 rounded-full bg-brand px-4 text-xs font-semibold text-ink shadow-none hover:bg-brand-hover"
              onClick={() => onAction(task, "start")}
            >
              <Play size={13} />
              {task.startedAt ? "Resume" : "Start"}
            </Button>
          ) : null}

          {/* COMPLETE */}
          {!isCompleted && (
            <Button
              size="sm"
              variant="outline"
              className={
                isRunning
                  ? "h-9 rounded-full border-transparent bg-brand px-4 text-xs font-semibold text-ink shadow-none hover:bg-brand-hover hover:text-ink"
                  : "h-9 rounded-full px-4 text-xs font-semibold shadow-none"
              }
              onClick={() => onAction(task, "complete")}
            >
              <Check size={13} />
              Complete
            </Button>
          )}

          {/* RESCHEDULE */}
          {!isCompleted && (
            <Button
              size="icon"
              variant="outline"
              className={iconBtn}
              onClick={() => onReschedule(task)}
              title="Reschedule task"
              aria-label="Reschedule task"
            >
              <CalendarClock size={15} />
            </Button>
          )}

          {/* EDIT */}
          {!isCompleted && (
            <Button
              size="icon"
              variant="outline"
              className={iconBtn}
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label="Edit task"
            >
              <Pencil size={15} />
            </Button>
          )}

          {/* DELETE CONFIRMATION */}
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className={`size-9 rounded-full border-0 shadow-none transition-colors ${
                  isRunning
                    ? "bg-white/10 text-destructive hover:bg-destructive hover:text-white"
                    : "bg-secondary text-destructive hover:bg-destructive hover:text-white"
                }`}
                title="Delete task"
                aria-label="Delete task"
              >
                <Trash2 size={15} />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent className="max-w-100 rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <span className="icon-surface size-9! text-destructive">
                    <Trash2 size={16} />
                  </span>
                  Delete this task?
                </AlertDialogTitle>

                <AlertDialogDescription className="wrap-break-word">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">
                    "{task.title}"
                  </span>
                  ? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="mt-0 rounded-full">
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => onAction(task, "delete")}
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete task
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </article>
  );
}
