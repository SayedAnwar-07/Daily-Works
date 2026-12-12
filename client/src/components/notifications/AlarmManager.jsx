import {
  AlarmClock,
  BellRing,
  Volume2,
  VolumeX,
  Square,
  Clock3,
  Bell,
  ShieldCheck,
} from "lucide-react";

import { Switch } from "@/components/ui/switch";

import useAlarmNotification from "@/hooks/useAlarmNotification";
import usePushNotifications from "@/hooks/usePushNotifications";

export default function AlarmManager() {
  const push = usePushNotifications();

  const {
    isRinging,
    activeAlarm,
    audioError,
    soundEnabled,
    enableSound,
    stopAlarm,
    autoStopDuration,
  } = useAlarmNotification();

  const autoStopMinutes = Math.round(autoStopDuration / 60000);

  const positionClasses = `
    fixed right-3 sm:right-5
    bottom-[calc(76px+env(safe-area-inset-bottom))]
    sm:bottom-5
    z-[100]
    w-[min(360px,calc(100vw-1.5rem))]
  `;

  // =========================================
  // SOUND & NOTIFICATION SETUP
  // =========================================

  if (!activeAlarm && (!soundEnabled || !push.subscribed)) {
    return (
      <section
        aria-label="Notification settings"
        className={`
          ${positionClasses}
          overflow-hidden rounded-2xl
          border border-border
          bg-card text-card-foreground
          shadow-[var(--shadow-card)]
          animate-in slide-in-from-bottom-3 fade-in duration-300
        `}
      >
        {/* HEADER */}

        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-foreground">
            <BellRing size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold tracking-tight">
              Notification Settings
            </h3>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage your reminder preferences.
            </p>
          </div>

          <ShieldCheck size={17} className="shrink-0 text-success" />
        </div>

        <div className="space-y-3 p-3.5">
          {/* SOUND ALERTS */}

          {!soundEnabled && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-foreground">
                <VolumeX size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Sound Alerts</p>

                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Activate sound for your reminders.
                </p>
              </div>

              <Switch
                id="sound-alerts"
                checked={soundEnabled}
                onCheckedChange={(checked) => {
                  if (checked) enableSound();
                }}
                aria-label="Activate sound alerts"
              />
            </div>
          )}

          {/* BROWSER NOTIFICATIONS */}

          {!push.subscribed && (
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-foreground">
                  <Bell size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Browser Notifications</p>

                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Receive reminders even when Daily Works is closed.
                  </p>
                </div>
              </div>

              {push.error && (
                <p className="mt-2 text-xs leading-relaxed text-destructive">
                  {push.error}
                </p>
              )}

              <button
                type="button"
                disabled={
                  !push.supported ||
                  push.loading ||
                  push.permission === "denied"
                }
                onClick={push.enablePush}
                className="
                  mt-3 flex min-h-10 w-full items-center
                  justify-center gap-2 rounded-xl
                  bg-primary px-4 py-2
                  text-sm font-semibold text-primary-foreground
                  transition-all duration-200
                  hover:bg-brand-hover
                  active:scale-[0.98]
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                <Bell size={16} />

                {push.loading
                  ? "Enabling..."
                  : push.permission === "denied"
                    ? "Allow in Browser Settings"
                    : "Enable Browser Notifications"}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================
  // HIDE WHEN NO ACTIVE ALARM
  // =========================================

  if (!activeAlarm) {
    return null;
  }

  // =========================================
  // ACTIVE ALARM PANEL
  // =========================================

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={`
        ${positionClasses}
        overflow-hidden rounded-2xl
        border border-border
        bg-card text-card-foreground
        shadow-[var(--shadow-card)]
        animate-in slide-in-from-bottom-3
        fade-in duration-300
      `}
    >
      {/* HEADER */}

      <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-4 py-3.5">
        <div
          className={`
            grid size-11 shrink-0 place-items-center
            rounded-xl transition-colors duration-300
            ${
              isRinging
                ? "animate-pulse bg-primary text-primary-foreground"
                : "bg-primary/15 text-foreground"
            }
          `}
        >
          {isRinging ? <BellRing size={21} /> : <AlarmClock size={21} />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">
            {isRinging ? "Your alarm is ringing!" : "Task Reminder"}
          </p>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {isRinging
              ? "Your scheduled reminder is active."
              : "Your task reminder needs attention."}
          </p>
        </div>

        {isRinging && (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-[10px] font-bold text-destructive">
            <span className="size-1.5 animate-pulse rounded-full bg-destructive" />
            RINGING
          </span>
        )}
      </div>

      {/* TASK INFORMATION */}

      <div className="p-4">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="wrap-break-word text-sm font-bold leading-relaxed">
            {activeAlarm.title || "Upcoming task"}
          </p>

          {activeAlarm.body && (
            <p className="mt-1.5 wrap-break-word text-xs leading-relaxed text-muted-foreground">
              {activeAlarm.body}
            </p>
          )}
        </div>

        {/* AUDIO ERROR */}

        {audioError && (
          <div className="mt-3 rounded-xl border border-warning/30 bg-warning/10 p-3">
            <div className="flex items-start gap-2">
              <VolumeX size={16} className="mt-0.5 shrink-0 text-warning" />

              <p className="text-xs leading-relaxed">{audioError}</p>
            </div>

            {!isRinging && (
              <button
                type="button"
                onClick={enableSound}
                className="mt-2 flex min-h-9 items-center gap-2 text-xs font-bold text-brand hover:text-brand-hover"
              >
                <Volume2 size={15} />
                Enable sound and retry
              </button>
            )}
          </div>
        )}

        {/* STATUS INFORMATION */}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            {isRinging ? (
              <>
                <Volume2 size={14} className="text-success" />
                Sound playing
              </>
            ) : (
              <>
                <VolumeX size={14} />
                Sound not playing
              </>
            )}
          </span>

          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 size={13} />
            Auto-stop: {autoStopMinutes} min
          </span>
        </div>

        {/* STOP ALARM */}

        <button
          type="button"
          onClick={stopAlarm}
          className="
            mt-4 flex min-h-11 w-full
            items-center justify-center gap-2
            rounded-xl bg-primary
            px-4 py-3 text-sm font-bold
            text-primary-foreground
            shadow-sm transition-all duration-200
            hover:bg-brand-hover
            active:scale-[0.98]
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-ring
            focus-visible:ring-offset-2
            focus-visible:ring-offset-card
          "
        >
          <Square size={14} fill="currentColor" />
          Stop Alarm
        </button>
      </div>
    </section>
  );
}
