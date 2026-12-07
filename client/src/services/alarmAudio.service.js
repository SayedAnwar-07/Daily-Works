/* ==================================================
   DAILY LIFE TRACK - ALARM AUDIO SERVICE
================================================== */

const RINGTONES = {
  alarm: "/alarm-ringtone/alarm-clock.mp3",
  ticking: "/alarm-ringtone/ticking-clock.mp3",
};

const DEFAULT_VOLUME = 0.8;

let audio = null;
let currentRingtone = "alarm";
let audioUnlocked = false;
let currentVolume = DEFAULT_VOLUME;
let playbackVersion = 0;

// --------------------------------------------------
// GET AUDIO INSTANCE
// --------------------------------------------------

const getAudio = () => {
  if (typeof window === "undefined") {
    throw new Error("Audio is not available.");
  }

  if (!audio) {
    audio = new Audio(RINGTONES[currentRingtone]);

    audio.loop = true;
    audio.volume = currentVolume;
    audio.preload = "auto";
    audio.playsInline = true;
  }

  return audio;
};

// --------------------------------------------------
// UNLOCK AUDIO
// MUST BE CALLED FROM A USER CLICK
// --------------------------------------------------

export const unlockAlarmAudio = async () => {
  const player = getAudio();

  try {
    playbackVersion++;

    player.pause();
    player.currentTime = 0;
    player.muted = false;
    player.volume = currentVolume;

    // Must execute directly within the user interaction.
    await player.play();

    audioUnlocked = true;

    // Confirm that browser audio is working.
    await new Promise((resolve) => {
      window.setTimeout(resolve, 250);
    });

    player.pause();
    player.currentTime = 0;

    return true;
  } catch (error) {
    audioUnlocked = false;

    player.pause();

    console.error("Audio unlock failed:", error);

    throw new Error(
      "Browser blocked audio. Please click Enable Sound Alerts again.",
    );
  }
};

// --------------------------------------------------
// AUDIO STATUS
// --------------------------------------------------

export const isAudioUnlocked = () => audioUnlocked;

// --------------------------------------------------
// PRELOAD RINGTONES
// --------------------------------------------------

export const preloadAlarmAudio = () => {
  const player = getAudio();

  player.load();

  return player;
};

// --------------------------------------------------
// PLAY ALARM
// --------------------------------------------------

export const playAlarm = async (ringtone = currentRingtone) => {
  if (!RINGTONES[ringtone]) {
    throw new Error("Invalid ringtone selected.");
  }

  if (!audioUnlocked) {
    throw new Error(
      "Sound alerts are not enabled. Please click Enable Sound Alerts.",
    );
  }

  const player = getAudio();

  // Prevent duplicate playback.
  if (currentRingtone === ringtone && !player.paused && !player.ended) {
    return true;
  }

  const version = ++playbackVersion;

  if (currentRingtone !== ringtone) {
    player.pause();
    player.currentTime = 0;

    currentRingtone = ringtone;
    player.src = RINGTONES[ringtone];

    player.load();
  }

  player.loop = true;
  player.muted = false;
  player.volume = currentVolume;

  try {
    await player.play();

    // A stop request may have happened during playback startup.
    if (version !== playbackVersion) {
      player.pause();
      player.currentTime = 0;
      return false;
    }

    return true;
  } catch (error) {
    console.error("Alarm playback failed:", error);
    throw error;
  }
};

// --------------------------------------------------
// STOP ALARM
// --------------------------------------------------

export const stopAlarm = () => {
  playbackVersion++;

  if (!audio) return;

  audio.pause();
  audio.currentTime = 0;
};

// --------------------------------------------------
// CHANGE RINGTONE
// --------------------------------------------------

export const setAlarmRingtone = async (ringtone) => {
  if (!RINGTONES[ringtone]) {
    throw new Error("Invalid ringtone selected.");
  }

  const player = getAudio();
  const wasPlaying = !player.paused;

  playbackVersion++;

  player.pause();
  player.currentTime = 0;

  currentRingtone = ringtone;
  player.src = RINGTONES[ringtone];

  player.load();

  if (wasPlaying && audioUnlocked) {
    await playAlarm(ringtone);
  }
};

// --------------------------------------------------
// SET VOLUME
// VALUE: 0.0 - 1.0
// --------------------------------------------------

export const setAlarmVolume = (volume) => {
  if (typeof volume !== "number" || !Number.isFinite(volume)) {
    throw new Error("Volume must be a valid number.");
  }

  currentVolume = Math.max(0, Math.min(1, volume));

  if (audio) {
    audio.volume = currentVolume;
  }
};

// --------------------------------------------------
// ALARM STATUS
// --------------------------------------------------

export const isAlarmPlaying = () => {
  return audio ? !audio.paused && !audio.ended : false;
};

// --------------------------------------------------
// AVAILABLE RINGTONES
// --------------------------------------------------

export const getAvailableRingtones = () => {
  return Object.keys(RINGTONES).map((key) => ({
    id: key,
    name: key === "alarm" ? "Alarm Clock" : "Ticking Clock",
    path: RINGTONES[key],
  }));
};
