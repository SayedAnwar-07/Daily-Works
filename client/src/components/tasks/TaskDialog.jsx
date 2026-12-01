import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CalendarClock, Bell, Clock3 } from "lucide-react";

import useApi from "@/hooks/useApi";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldSet,
  FieldLegend,
  FieldContent,
  FieldTitle,
} from "@/components/ui/form-field";

// Convert date to datetime-local format
const formatLocalDateTime = (date) => {
  if (!date) return "";

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return "";

  const offset = d.getTimezoneOffset() * 60000;

  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
};

export default function TaskDialog({ open, onClose, onSaved, task = null }) {
  const api = useApi();

  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    scheduledAt: "",
    reminderEnabled: true,
    remindBeforeMinutes: 5,
  });

  // INITIALIZE FORM
  useEffect(() => {
    if (!open) return;

    setForm({
      title: task?.title || "",
      description: task?.description || "",
      scheduledAt: task?.scheduledAt
        ? formatLocalDateTime(task.scheduledAt)
        : "",
      reminderEnabled: task?.reminderEnabled ?? true,
      remindBeforeMinutes: task?.remindBeforeMinutes ?? 5,
    });

    setTitleError("");
  }, [open, task]);

  // HANDLE INPUT CHANGES
  const change = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (name === "title") {
      setTitleError("");
    }
  };

  // SUBMIT FORM
  const submit = async (e) => {
    e.preventDefault();

    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      setTitleError("Please enter a task title.");
      return;
    }

    if (form.reminderEnabled) {
      const minutes = Number(form.remindBeforeMinutes);

      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
        toast.error("Reminder must be between 1 and 1440 minutes.");
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        title: trimmedTitle,
        scheduledAt: form.scheduledAt
          ? new Date(form.scheduledAt).toISOString()
          : null,
        remindBeforeMinutes: Number(form.remindBeforeMinutes),
      };

      if (task?._id) {
        await api.patch(`/tasks/${task._id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      toast.success(
        task?._id ? "Task updated successfully" : "Task created successfully",
      );

      onClose();
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save task.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? "Edit task" : "Create a task"}
    >
      <form onSubmit={submit} className="space-y-6">
        {/* TASK INFORMATION */}
        <FieldSet>
          <FieldLegend variant="label">Task information</FieldLegend>

          <FieldGroup>
            <Field data-invalid={!!titleError}>
              <FieldLabel htmlFor="task-title">
                Task title <span className="text-destructive">*</span>
              </FieldLabel>

              <input
                id="task-title"
                autoFocus
                name="title"
                value={form.title}
                onChange={change}
                placeholder="e.g. Plan daily priorities"
                maxLength={150}
                required
                aria-invalid={!!titleError}
                className="w-full w-fullmd border border-input bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />

              {titleError ? (
                <FieldError>{titleError}</FieldError>
              ) : (
                <FieldDescription>
                  Give your task a clear and meaningful title.
                </FieldDescription>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="task-description">Description</FieldLabel>

              <textarea
                id="task-description"
                name="description"
                value={form.description}
                onChange={change}
                placeholder="Add a few details about this task..."
                rows={4}
                className="min-h-24 w-full resize-y w-fullmd border border-input bg-background px-3 py-2 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />

              <FieldDescription>
                Add additional information to help you complete this task.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>

        {/* SCHEDULE */}
        <FieldSet>
          <FieldLegend variant="label">
            <span className="flex items-center gap-2">
              <CalendarClock size={16} className="text-brand-dark" />
              Schedule
            </span>
          </FieldLegend>

          <Field>
            <FieldLabel htmlFor="task-schedule">Date and time</FieldLabel>

            <input
              id="task-schedule"
              type="datetime-local"
              name="scheduledAt"
              value={form.scheduledAt}
              onChange={change}
              className="w-full w-fullmd border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />

            <FieldDescription>
              Leave empty if this task has no fixed schedule.
            </FieldDescription>
          </Field>
        </FieldSet>

        {/* REMINDERS */}
        <FieldSet>
          <FieldLegend variant="label">
            <span className="flex items-center gap-2">
              <Bell size={16} className="text-brand-dark" />
              Reminders
            </span>
          </FieldLegend>

          <FieldGroup>
            <Field
              orientation="horizontal"
              className="items-start w-fullmd border border-border bg-background p-4"
            >
              <input
                id="reminder-enabled"
                type="checkbox"
                name="reminderEnabled"
                checked={form.reminderEnabled}
                onChange={change}
                className="mt-1 size-4 shrink-0 cursor-pointer accent-[#a8bd4d]"
              />

              <FieldContent>
                <FieldLabel htmlFor="reminder-enabled">
                  <FieldTitle>Enable task reminder</FieldTitle>
                </FieldLabel>

                <FieldDescription>
                  Receive a reminder before your scheduled task.
                </FieldDescription>
              </FieldContent>
            </Field>

            {form.reminderEnabled && (
              <Field>
                <FieldLabel htmlFor="reminder-minutes">
                  <span className="flex items-center gap-2">
                    <Clock3 size={15} className="text-muted-foreground" />
                    Remind me before (minutes)
                  </span>
                </FieldLabel>

                <input
                  id="reminder-minutes"
                  type="number"
                  min="1"
                  max="1440"
                  name="remindBeforeMinutes"
                  value={form.remindBeforeMinutes}
                  onChange={change}
                  className="w-full w-fullmd border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />

                <FieldDescription>
                  Choose between 1 and 1440 minutes before the scheduled time.
                </FieldDescription>
              </Field>
            )}
          </FieldGroup>
        </FieldSet>

        {/* ACTION BUTTONS */}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={saving}
            className="sm:min-w-24"
          >
            Cancel
          </Button>

          <Button type="submit" disabled={saving} className="sm:min-w-36">
            {saving ? "Saving..." : task ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
