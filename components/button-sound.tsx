/* ===== SETTINGS ===== */
const SOUND_SRC = "/assets/button.mp3"; // file di public/assets/button.mp3
const SOUND_VOLUME = 0.5; // 0 - 1
/* ==================== */

let audio = null;
let unlockBound = false;

const getAudio = () => {
  if (typeof window === "undefined") return null;
  if (!audio) {
    audio = new Audio(SOUND_SRC);
    audio.preload = "auto";
    audio.volume = SOUND_VOLUME;
  }
  return audio;
};

const UNLOCK_EVENTS = ["pointerdown", "keydown", "touchstart"];

// dipanggil di interaksi pertama user (klik / tap / keyboard) di mana aja
const unlock = () => {
  const a = getAudio();
  if (a) {
    a.muted = true;
    a.play()
      .then(() => {
        a.pause();
        a.currentTime = 0;
        a.muted = false;
      })
      .catch(() => {
        a.muted = false;
      });
  }
  UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock));
};

// panggil sekali per komponen, aman dipanggil berkali-kali
export const initButtonSound = () => {
  if (typeof window === "undefined" || unlockBound) return;
  unlockBound = true;
  getAudio();
  UNLOCK_EVENTS.forEach((ev) =>
    window.addEventListener(ev, unlock, { passive: true }),
  );
};

export const playButtonSound = (e) => {
  if (e?.pointerType === "touch") return; // hover di layar sentuh nggak usah bunyi
  const a = getAudio();
  if (!a) return;
  a.currentTime = 0;
  a.play().catch(() => {}); // diam kalau masih di-block browser
};
