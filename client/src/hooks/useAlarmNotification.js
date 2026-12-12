import { useCallback, useEffect, useRef, useState } from "react";

import {
  playAlarm,
  stopAlarm as stopAlarmAudio,
  unlockAlarmAudio,
  isAlarmPlaying,
  preloadAlarmAudio,
} from "@/services/alarmAudio.service";

const AUTO_STOP_DURATION = 2 * 60 * 1000;
const SOUND_STORAGE_KEY = "alarmSoundEnabled";

export default function useAlarmNotification() {
  const [isRinging, setIsRinging] = useState(false);
  const [activeAlarm, setActiveAlarm] = useState(null);
  const [audioError, setAudioError] = useState(null);
  const [audioReady, setAudioReady] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const autoStopTimer = useRef(null);
  const mounted = useRef(false);
  const activeAlarmRef = useRef(null);
  const alarmVersionRef = useRef(0);

  // --------------------------------------------------
  // SAVE SOUND PREFERENCE
  // --------------------------------------------------

  const saveSoundPreference = useCallback((enabled) => {
    setSoundEnabled(enabled);

    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch (error) {
      console.warn("Could not save sound preference:", error);
    }
  }, []);

  // --------------------------------------------------
  // CLEAR TIMER
  // --------------------------------------------------

  const clearAutoStopTimer = useCallback(() => {
    if (autoStopTimer.current !== null) {
      window.clearTimeout(autoStopTimer.current);
      autoStopTimer.current = null;
    }
  }, []);

  // --------------------------------------------------
  // STOP ALARM
  // --------------------------------------------------

  const handleStopAlarm = useCallback(() => {
    alarmVersionRef.current += 1;
    clearAutoStopTimer();
    stopAlarmAudio();

    activeAlarmRef.current = null;

    if (mounted.current) {
      setIsRinging(false);
      setActiveAlarm(null);
      setAudioError(null);
    }
  }, [clearAutoStopTimer]);

  // --------------------------------------------------
  // AUTO STOP
  // --------------------------------------------------

  const startAutoStopTimer = useCallback(() => {
    clearAutoStopTimer();

    autoStopTimer.current = window.setTimeout(() => {
      alarmVersionRef.current += 1;
      stopAlarmAudio();

      activeAlarmRef.current = null;

      if (mounted.current) {
        setIsRinging(false);
        setActiveAlarm(null);
        setAudioError(null);
      }

      autoStopTimer.current = null;
    }, AUTO_STOP_DURATION);
  }, [clearAutoStopTimer]);

  // --------------------------------------------------
  // START ALARM AUTOMATICALLY
  // --------------------------------------------------

  const startAlarm = useCallback(async (alarmData, version) => {
    if (!alarmData) return false;

    try {
      setAudioError(null);

      const result = await playAlarm(alarmData.ringtone || "alarm");

      if (!mounted.current || version !== alarmVersionRef.current) {
        return false;
      }

      const playing = Boolean(result) && isAlarmPlaying();

      if (playing) {
        setIsRinging(true);
        setAudioError(null);
        return true;
      }

      setIsRinging(false);
      setAudioError(
        "Chrome blocked automatic sound. Click Enable sound and play alarm.",
      );

      return false;
    } catch (error) {
      console.error("Alarm playback failed:", error);

      if (mounted.current && version === alarmVersionRef.current) {
        setIsRinging(false);
        setAudioError(
          "Automatic sound could not start. Click Enable sound and play alarm.",
        );
      }

      return false;
    }
  }, []);

  // --------------------------------------------------
  // ENABLE SOUND FROM USER CLICK
  // --------------------------------------------------

  const enableSound = useCallback(async () => {
    try {
      setAudioError(null);

      // Must be invoked from a user interaction.
      await unlockAlarmAudio();

      if (!mounted.current) return false;

      setAudioReady(true);
      saveSoundPreference(true);

      const pendingAlarm = activeAlarmRef.current;

      if (pendingAlarm) {
        const version = alarmVersionRef.current;

        const started = await startAlarm(pendingAlarm, version);

        // Timer was already started when alarm arrived.
        return started;
      }

      return true;
    } catch (error) {
      console.error("Enable sound failed:", error);

      if (mounted.current) {
        setAudioReady(false);
        saveSoundPreference(false);
        setAudioError(error.message || "Unable to enable alarm sound.");
      }

      return false;
    }
  }, [saveSoundPreference, startAlarm]);

  // --------------------------------------------------
  // SERVICE WORKER MESSAGE LISTENER
  // --------------------------------------------------

  useEffect(() => {
    mounted.current = true;

    try {
      preloadAlarmAudio();
    } catch (error) {
      console.error("Audio preload failed:", error);
    }

    if (!("serviceWorker" in navigator)) {
      return () => {
        mounted.current = false;
      };
    }

    const handleServiceWorkerMessage = async (event) => {
      if (event.data?.type !== "TASK_ALARM_RECEIVED") {
        return;
      }

      const alarmData = event.data.payload;

      if (!alarmData) return;

      console.log("Task alarm received:", alarmData);

      // New alarm invalidates previous async results.
      const version = ++alarmVersionRef.current;

      stopAlarmAudio();

      activeAlarmRef.current = alarmData;

      setActiveAlarm(alarmData);
      setIsRinging(false);
      setAudioError(null);

      // Begin 2-minute auto-stop immediately.
      startAutoStopTimer();

      // Attempt automatic sound playback.
      // No need to click Enable Sound each time
      // if browser autoplay rules permit it.
      await startAlarm(alarmData, version);
    };

    navigator.serviceWorker.addEventListener(
      "message",
      handleServiceWorkerMessage,
    );

    return () => {
      mounted.current = false;

      alarmVersionRef.current += 1;

      navigator.serviceWorker.removeEventListener(
        "message",
        handleServiceWorkerMessage,
      );

      clearAutoStopTimer();
      stopAlarmAudio();
    };
  }, [clearAutoStopTimer, startAutoStopTimer, startAlarm]);

  // --------------------------------------------------
  // RETURN CONTROLS
  // --------------------------------------------------

  return {
    isRinging,
    activeAlarm,
    audioError,
    soundEnabled: soundEnabled && audioReady,

    enableSound,
    stopAlarm: handleStopAlarm,

    autoStopDuration: AUTO_STOP_DURATION,
  };
}
