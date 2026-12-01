import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import toast from "react-hot-toast";

import useApi from "@/hooks/useApi";
import useCurrentUser from "@/hooks/useCurrentUser";

import { Button } from "@/components/ui/button";

import WelcomeSection from "@/components/dashboard/WelcomeSection";
import TaskFilters from "@/components/dashboard/TaskFilters";

import TaskCard from "@/components/tasks/TaskCard";
import TaskDialog from "@/components/tasks/TaskDialog";
import TaskPagination from "@/components/tasks/TaskPagination";
import TaskTableSkeleton from "@/components/tasks/TaskTableSkeleton";

import Modal from "@/components/ui/Modal";

import { formatDate, formatTime } from "@/lib/utils";

const PAGE_SIZE = 8;

const STATUS_PRIORITY = {
  running: 1, // Ongoing
  paused: 2, // Paused
  scheduled: 3, // Pending
  completed: 4, // Completed
  delayed: 5, // Rescheduled
};

// ============================================
// HELPERS
// ============================================

const formatLocalDateTime = (date) => {
  if (!date) return "";

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return "";

  const offset = d.getTimezoneOffset() * 60000;

  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
};

const getEffectiveSchedule = (task) => {
  return task.delayedUntil || task.scheduledAt || null;
};

// ============================================
// COMPONENT
// ============================================

export default function TasksPage() {
  const api = useApi();
  const { user } = useCurrentUser();

  // ============================================
  // STATES
  // ============================================

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  // Create / Edit
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState(null);

  // Reschedule
  const [delayTask, setDelayTask] = useState(null);
  const [delayAt, setDelayAt] = useState("");
  const [savingDelay, setSavingDelay] = useState(false);

  // ============================================
  // LOAD TASKS
  // ============================================

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await api.get("/tasks", {
        params: {
          limit: 100,
          sortBy: "scheduledAt",
          sortOrder: "asc",
          ...(status !== "all" ? { status } : {}),
        },
      });

      const responseData = data?.data;

      const taskList = Array.isArray(responseData)
        ? responseData
        : responseData?.tasks || [];

      setTasks(taskList);
    } catch (error) {
      console.error("Load tasks error:", error);

      toast.error(error.response?.data?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [api, status]);

  useEffect(() => {
    load();
  }, [load]);

  // ============================================
  // FILTER TASKS
  // ============================================

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks
      .filter((task) => {
        return (
          !query ||
          `${task.title || ""} ${task.description || ""}`
            .toLowerCase()
            .includes(query)
        );
      })
      .sort((a, b) => {
        const priorityA = STATUS_PRIORITY[a.status?.toLowerCase()] ?? 99;

        const priorityB = STATUS_PRIORITY[b.status?.toLowerCase()] ?? 99;

        return priorityA - priorityB;
      });
  }, [tasks, search]);

  // Reset pagination when search/status changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status]);

  // ============================================
  // PAGINATION
  // ============================================

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));

  // Keep page valid after deleting or filtering tasks
  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredTasks.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredTasks, currentPage]);

  const firstItem =
    filteredTasks.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(currentPage * PAGE_SIZE, filteredTasks.length);

  // ============================================
  // TASK ACTIONS
  // ============================================

  const action = async (task, kind) => {
    try {
      if (kind === "delete") {
        await api.delete(`/tasks/${task._id}`);
      } else {
        await api.patch(`/tasks/${task._id}/${kind}`);
      }

      const messages = {
        delete: "Task deleted successfully",
        start: "Task started",
        pause: "Task paused",
        complete: "Task completed",
      };

      toast.success(messages[kind] || "Task updated");

      await load();
    } catch (error) {
      console.error("Task action error:", error);

      toast.error(error.response?.data?.message || "Task action failed.");
    }
  };

  // ============================================
  // CREATE / EDIT
  // ============================================

  const openCreateDialog = () => {
    setEditing(null);
    setDialog(true);
  };

  const openEditDialog = (task) => {
    setEditing(task);
    setDialog(true);
  };

  const handleTaskSaved = async () => {
    setDialog(false);
    setEditing(null);
    setCurrentPage(1);

    await load();
  };

  // ============================================
  // RESCHEDULE
  // ============================================

  const openReschedule = (task) => {
    setDelayTask(task);
    setDelayAt(formatLocalDateTime(getEffectiveSchedule(task)));
  };

  const closeReschedule = () => {
    if (savingDelay) return;

    setDelayTask(null);
    setDelayAt("");
  };

  const saveDelay = async () => {
    if (!delayTask || !delayAt || savingDelay) return;

    const selectedDate = new Date(delayAt);

    if (Number.isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
      toast.error("Please select a future date and time.");
      return;
    }

    setSavingDelay(true);

    try {
      await api.patch(`/tasks/${delayTask._id}/delay`, {
        delayedUntil: selectedDate.toISOString(),
      });

      toast.success("Task rescheduled successfully!");

      setDelayTask(null);
      setDelayAt("");

      await load();
    } catch (error) {
      console.error("Reschedule error:", error);

      toast.error(
        error.response?.data?.message || "Could not reschedule task.",
      );
    } finally {
      setSavingDelay(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="w-full space-y-8">
      {/* 01. WELCOME */}
      <WelcomeSection user={user} onNewTask={openCreateDialog} />

      {/* 02. TASK WORKSPACE */}
      <section className="space-y-5">
        {/* SECTION TITLE */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight">All tasks</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Search, organize and manage your daily activities.
            </p>
          </div>

          <span className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold tabular-nums">
            {loading ? "—" : filteredTasks.length} tasks
          </span>
        </div>

        {/* 03. SEARCH AND STATUS FILTERS */}
        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          total={filteredTasks.length}
        />

        {/* 04. TASK LIST */}
        {loading ? (
          <TaskTableSkeleton />
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-md border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-md bg-secondary">
              <CalendarDays size={26} className="text-muted-foreground" />
            </div>

            <h3 className="mt-4 font-semibold text-foreground">
              No tasks found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {search || status !== "all"
                ? "Try another search or change your filters."
                : "You haven't created any tasks yet. Start by adding your first task."}
            </p>

            {search || status !== "all" ? (
              <Button
                variant="outline"
                size="sm"
                className="mt-5"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                size="sm"
                className="mt-5 bg-[#647746] text-white hover:bg-[#53643a]"
                onClick={openCreateDialog}
              >
                <Plus size={16} />
                Create your first task
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-3">
              {paginatedTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onAction={action}
                  onEdit={openEditDialog}
                  onReschedule={openReschedule}
                />
              ))}
            </div>

            {/* 05. PAGINATION */}
            <TaskPagination
              currentPage={currentPage}
              totalPages={totalPages}
              firstItem={firstItem}
              lastItem={lastItem}
              totalItems={filteredTasks.length}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </section>

      {/* 06. CREATE / EDIT TASK DIALOG */}
      <TaskDialog
        open={dialog}
        task={editing}
        onClose={() => {
          setDialog(false);
          setEditing(null);
        }}
        onSaved={handleTaskSaved}
      />

      {/* 07. RESCHEDULE MODAL */}
      <Modal
        open={Boolean(delayTask)}
        onClose={closeReschedule}
        title="Reschedule task"
      >
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold">{delayTask?.title}</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Choose a new date and time for this task.
            </p>
          </div>

          {/* CURRENT SCHEDULE */}
          {delayTask && getEffectiveSchedule(delayTask) && (
            <div className="rounded-md border border-border bg-secondary/40 p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Current scheduled time
              </p>

              <p className="mt-1 text-sm font-semibold">
                {formatDate(getEffectiveSchedule(delayTask), {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {formatTime(getEffectiveSchedule(delayTask))}
              </p>
            </div>
          )}

          {/* NEW SCHEDULE */}
          <div className="space-y-2">
            <label htmlFor="reschedule-date" className="text-sm font-medium">
              New date and time
            </label>

            <input
              id="reschedule-date"
              type="datetime-local"
              value={delayAt}
              min={formatLocalDateTime(new Date())}
              onChange={(e) => setDelayAt(e.target.value)}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-[#89975d] focus:ring-2 focus:ring-[#89975d]/20"
            />

            <p className="text-xs text-muted-foreground">
              Select a future date and time.
            </p>
          </div>

          {/* BUTTONS */}
          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={savingDelay}
              onClick={closeReschedule}
            >
              Cancel
            </Button>

            <Button
              disabled={
                savingDelay ||
                !delayAt ||
                Number.isNaN(new Date(delayAt).getTime()) ||
                new Date(delayAt) <= new Date()
              }
              onClick={saveDelay}
              className="bg-[#647746] text-white hover:bg-[#53643a]"
            >
              {savingDelay ? "Saving..." : "Save schedule"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
