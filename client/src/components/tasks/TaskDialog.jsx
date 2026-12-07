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

// Shared field style: soft grey well that lights up lime on focus
const inputClass =
  "w-full rounded-xl border border-input bg-secondary/60 px-3.5 py-2.5 text-sm text-foreground " +
  "outline-none transition placeholder:text-muted-foreground " +
  "focus-visible:border-brand focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-brand/20 " +
  "aria-invalid:border-destructive aria-invalid:ring-destructive/20";

// Small lime icon tile used beside section titles
const SectionIcon = ({ children }) => (
  <span className="icon-surface icon-brand size-7! rounded-lg!">
    {children}
  </span>
);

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
                className={inputClass}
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
                className={`${inputClass} min-h-24 resize-y`}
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
              <SectionIcon>
                <CalendarClock size={14} />
              </SectionIcon>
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
              className={inputClass}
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
              <SectionIcon>
                <Bell size={14} />
              </SectionIcon>
              Reminders
            </span>
          </FieldLegend>

          <FieldGroup>
            {/* Toggle card turns soft lime when reminders are on */}
            <Field
              orientation="horizontal"
              className={`items-start rounded-xl border p-4 transition-colors ${
                form.reminderEnabled
                  ? "border-brand bg-brand-soft"
                  : "border-border bg-card"
              }`}
            >
              <input
                id="reminder-enabled"
                type="checkbox"
                name="reminderEnabled"
                checked={form.reminderEnabled}
                onChange={change}
                className="mt-1 size-4 shrink-0 cursor-pointer accent-brand"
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
                  className={inputClass}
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
            className="h-10 rounded-full px-5 font-semibold shadow-none sm:min-w-24"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={saving}
            className="h-10 rounded-full bg-brand px-6 font-semibold text-ink shadow-none hover:bg-brand-hover sm:min-w-36"
          >
            {saving ? "Saving..." : task ? "Save changes" : "Create task"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
