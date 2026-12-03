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
import { Badge } from "@/components/ui/badge";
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
// ============================================

const statusStyles = {
  completed: "border-emerald-200 bg-emerald-600 text-white",

  running: "border-blue-200 bg-blue-700 text-white",

  scheduled: "border-slate-200 bg-slate-600 text-white",

  paused: "border-amber-200 bg-amber-500 text-white",

  delayed: "border-orange-200 bg-orange-600 text-white",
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

    // Re-check when the width changes (rotate phone, resize window)
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [task.description, expanded]);

  return (
    <article
      className="
        group w-full rounded-md border
        bg-card p-4 sm:p-5
        shadow-sm
        transition-all duration-300 ease-in-out
        hover:border-[#a4ff13]
        hover:shadow-lg
      "
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        {/* =====================================
            TASK INFORMATION
        ===================================== */}

        <div className="min-w-0 flex-1">
          {/* TITLE + STATUS */}
          <div className="mb-3 flex flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-start lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:gap-3">
            <h3 className="min-w-0 break-words text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {task.title}
            </h3>

            <Badge
              variant="outline"
              className={`
              w-fit shrink-0 rounded-md px-2 py-0.5 text-[11px]
              font-medium shadow-none
              ${statusStyles[task.status] || statusStyles.scheduled}
            `}
            >
              {statusLabels[task.status] || task.status}
            </Badge>
          </div>

          {/* DESCRIPTION */}
          {task.description && (
            <div className="mt-2 max-w-4xl">
              <p
                ref={descRef}
                className={`whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground ${
                  expanded ? "" : "line-clamp-2"
                }`}
              >
                {task.description}
              </p>

              {(isClamped || expanded) && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-1 text-xs font-medium text-blue-600 hover:underline focus:outline-none"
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
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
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

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock size={14} className="shrink-0" />

                  <span>{formatTime(scheduledTime)}</span>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays size={14} />
                <span>No fixed schedule</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Timer size={14} />
              <span>{formatDuration(task.totalDurationSeconds)}</span>
            </div>
          </div>

          {/* RESCHEDULE INDICATOR */}
          {task.delayedUntil && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2 py-1 text-[11px] font-medium text-orange-700">
              <CalendarClock size={13} />
              Rescheduled
            </div>
          )}
        </div>

        {/* =====================================
            TASK ACTIONS
        ===================================== */}

        <div
          className="
          flex flex-wrap items-center gap-1.5
          border-t border-border pt-3
          lg:justify-end lg:border-t-0 lg:pt-0
        "
        >
          {/* START / PAUSE */}
          {isRunning ? (
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-md border-blue-200 px-3 text-xs font-medium text-blue-700 hover:bg-blue-50"
              onClick={() => onAction(task, "pause")}
            >
              <Pause size={13} />
              Pause
            </Button>
          ) : !isCompleted ? (
            <Button
              size="sm"
              className="h-8 rounded-md bg-[#647746] px-3 text-xs font-medium text-white shadow-none hover:bg-[#53643a]"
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
              className="h-8 rounded-md px-3 text-xs font-medium shadow-none"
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
              className="size-8 rounded-md shadow-none"
              onClick={() => onReschedule(task)}
              title="Reschedule task"
              aria-label="Reschedule task"
            >
              <CalendarClock size={14} />
            </Button>
          )}

          {/* EDIT */}
          {!isCompleted && (
            <Button
              size="icon"
              variant="outline"
              className="size-8 rounded-md shadow-none"
              onClick={() => onEdit(task)}
              title="Edit task"
              aria-label="Edit task"
            >
              <Pencil size={14} />
            </Button>
          )}

          {/* DELETE CONFIRMATION */}
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <AlertDialogTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="size-8 rounded-md border-red-200 text-red-600 shadow-none transition-all duration-200 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                title="Delete task"
                aria-label="Delete task"
              >
                <Trash2 size={14} />
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent className="max-w-[400px] rounded-lg">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <Trash2 size={18} className="text-red-600" />
                  Delete this task?
                </AlertDialogTitle>

                <AlertDialogDescription className="break-words">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">
                    "{task.title}"
                  </span>
                  ? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel className="mt-0">Cancel</AlertDialogCancel>

                <AlertDialogAction
                  className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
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
