/* =========================================================
   SETTINGS: atur efek jelly dari sini
   ========================================================= */
export const MAX_CURVE = 28; // px, kedalaman lengkung. Harus <= K di rubber-card (32)
const SCROLL_GAIN = 0.012; // sensitivitas terhadap kecepatan scroll
const VELOCITY_SMOOTH = 0.25; // 0-1, makin kecil makin halus

const STIFFNESS = 240; // kekakuan pegas
const DAMPING = 11; // kecil = makin mantul/jelly, besar = makin kaku

const REST_THRESHOLD = 0.05;
/* ========================================================= */

const subs = new Set<(d: number) => void>();
const s = { d: 0, v: 0, sv: 0, lastY: 0, last: 0, raf: 0 };
// d > 0 = scroll ke bawah, d < 0 = scroll ke atas

const emit = (d) => subs.forEach((fn) => fn(d));

const tick = (now) => {
  const dt = Math.min((now - s.last) / 1000, 1 / 30);
  s.last = now;
  if (dt <= 0) {
    s.raf = requestAnimationFrame(tick);
    return;
  }

  const y = window.scrollY;
  const rawV = (y - s.lastY) / dt;
  s.lastY = y;
  s.sv += (rawV - s.sv) * VELOCITY_SMOOTH;

  const target = Math.max(-MAX_CURVE, Math.min(MAX_CURVE, s.sv * SCROLL_GAIN));
  s.v += (-STIFFNESS * (s.d - target) - DAMPING * s.v) * dt;
  s.d += s.v * dt;

  const settled =
    Math.abs(s.d) < REST_THRESHOLD &&
    Math.abs(s.v) < REST_THRESHOLD &&
    Math.abs(s.sv) < 1;

  if (settled) {
    s.d = s.v = s.sv = 0;
    s.raf = 0;
    emit(0);
    return;
  }

  emit(s.d);
  s.raf = requestAnimationFrame(tick);
};

const onScroll = () => {
  if (s.raf) return;
  s.last = performance.now();
  s.lastY = window.scrollY;
  s.raf = requestAnimationFrame(tick);
};

export function subscribeJelly(fn) {
  if (typeof window === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return () => {};
  }
  if (subs.size === 0) {
    s.lastY = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  subs.add(fn);
  return () => {
    subs.delete(fn);
    if (subs.size === 0) {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.d = s.v = s.sv = 0;
    }
  };
}
