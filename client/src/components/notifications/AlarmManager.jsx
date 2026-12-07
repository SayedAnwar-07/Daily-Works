import {
  AlarmClock,
  BellRing,
  Volume2,
  VolumeX,
  Square,
  Clock3,
  XCircle,
} from "lucide-react";

import useAlarmNotification from "@/hooks/useAlarmNotification";

export default function AlarmManager() {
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

  // Shared responsive positioning
  const positionClasses = `
    fixed right-3 sm:right-5
    bottom-[calc(76px+env(safe-area-inset-bottom))]
    sm:bottom-5
    z-[100]
    w-[min(360px,calc(100vw-1.5rem))]
  `;

  // --------------------------------------------------
  // SOUND SETUP
  // --------------------------------------------------

  if (!activeAlarm && !soundEnabled) {
    return (
      <section
        aria-label="Sound notification settings"
        className={`
          ${positionClasses}
          rounded-2xl border border-[#e6e7de]
          bg-white p-3.5
          shadow-[0_12px_40px_rgba(0,0,0,0.13)]
          animate-in slide-in-from-bottom-3 fade-in duration-300
        `}
      >
        <div className="flex items-center gap-3">
          <div
            className="
            grid size-11 shrink-0 place-items-center
            rounded-xl bg-[#eef0e2] text-[#647746]
          "
          >
            <VolumeX size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#303128]">
              Sound alerts are disabled
            </p>

            <p className="mt-0.5 text-xs leading-relaxed text-[#92958a]">
              Enable sound to hear your task reminders.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={enableSound}
          className="
            mt-3 flex min-h-11 w-full items-center
            justify-center gap-2 rounded-xl
            bg-[#647746] px-4 py-2.5
            text-sm font-semibold text-white
            shadow-sm transition-all duration-200
            hover:bg-[#52643a]
            active:scale-[0.98]
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-[#B9F500]
            focus-visible:ring-offset-2
          "
        >
          <Volume2 size={17} />
          Enable Sound Alerts
        </button>
      </section>
    );
  }

  // --------------------------------------------------
  // HIDE WHEN NO ACTIVE ALARM
  // --------------------------------------------------

  if (!activeAlarm) {
    return null;
  }

  // --------------------------------------------------
  // ACTIVE ALARM PANEL
  // --------------------------------------------------

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={`
        ${positionClasses}
        overflow-hidden rounded-2xl
        border border-[#e6e7de]
        bg-white
        shadow-[0_16px_50px_rgba(0,0,0,0.16)]
        animate-in slide-in-from-bottom-3
        fade-in duration-300
      `}
    >
      {/* HEADER */}

      <div
        className="
        flex items-center gap-3
        border-b border-[#eeeeea]
        bg-[#fafbf7] px-4 py-3.5
      "
      >
        <div
          className={`
          grid size-11 shrink-0 place-items-center
          rounded-xl transition-colors duration-300
          ${
            isRinging
              ? "animate-pulse bg-[#647746] text-white"
              : "bg-[#eef0e2] text-[#647746]"
          }
        `}
        >
          {isRinging ? <BellRing size={21} /> : <AlarmClock size={21} />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#303128]">
            {isRinging ? "Your alarm is ringing!" : "Task Reminder"}
          </p>

          <p className="mt-0.5 text-xs text-[#92958a]">
            {isRinging
              ? "Your scheduled reminder is active."
              : "Your task reminder needs attention."}
          </p>
        </div>

        {isRinging && (
          <span
            className="
            flex shrink-0 items-center gap-1.5
            rounded-full bg-red-50 px-2.5 py-1
            text-[10px] font-bold text-red-600
          "
          >
            <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
            RINGING
          </span>
        )}
      </div>

      {/* TASK INFORMATION */}

      <div className="p-4">
        <div
          className="
          rounded-xl border border-[#eeeeea]
          bg-[#fafbf7] p-3
        "
        >
          <p className="wrap-break-word text-sm font-bold leading-relaxed text-[#303128]">
            {activeAlarm.title || "Upcoming task"}
          </p>

          {activeAlarm.body && (
            <p
              className="
              mt-1.5 wrap-break-word text-xs
              leading-relaxed text-[#777b6a]
            "
            >
              {activeAlarm.body}
            </p>
          )}
        </div>

        {/* AUDIO ERROR */}

        {audioError && (
          <div
            className="
            mt-3 rounded-xl border border-amber-200
            bg-amber-50 p-3
          "
          >
            <div className="flex items-start gap-2">
              <VolumeX size={16} className="mt-0.5 shrink-0 text-amber-700" />

              <p className="text-xs leading-relaxed text-amber-800">
                {audioError}
              </p>
            </div>

            {!isRinging && (
              <button
                type="button"
                onClick={enableSound}
                className="
                  mt-2 flex min-h-9 items-center gap-2
                  text-xs font-bold text-[#647746]
                  hover:text-[#52643a]
                "
              >
                <Volume2 size={15} />
                Enable sound and retry
              </button>
            )}
          </div>
        )}

        {/* STATUS INFORMATION */}

        <div
          className="
          mt-3 flex flex-wrap items-center
          justify-between gap-2
        "
        >
          <span
            className="
            flex items-center gap-1.5
            text-xs font-medium text-[#777b6a]
          "
          >
            {isRinging ? (
              <>
                <Volume2 size={14} className="text-[#647746]" />
                Sound playing
              </>
            ) : (
              <>
                <VolumeX size={14} />
                Sound not playing
              </>
            )}
          </span>

          <span
            className="
            flex items-center gap-1.5
            text-xs text-[#92958a]
          "
          >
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
            rounded-xl bg-[#647746]
            px-4 py-3 text-sm font-bold text-white
            shadow-sm transition-all duration-200
            hover:bg-[#52643a]
            active:scale-[0.98]
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-[#B9F500]
            focus-visible:ring-offset-2
          "
        >
          <Square size={14} fill="currentColor" />
          Stop Alarm
        </button>
      </div>
    </section>
  );
}
