"use client";
import { useEffect, useRef } from "react";

/* =========================================================
   SETTINGS: atur efek jelly dari sini
   ========================================================= */
const SCROLL_GAIN = 0.012; // seberapa sensitif lengkung terhadap kecepatan scroll
const MAX_CURVE = 36; // px, kedalaman maksimal lengkung di tengah
const VELOCITY_SMOOTH = 0.25; // 0-1, makin kecil makin halus (kurangi gerak patah-patah)

const STIFFNESS = 240; // kekakuan pegas
const DAMPING = 11; // redaman (kecil = makin mantul/jelly, besar = makin kaku)

const REST_THRESHOLD = 0.05; // batas dianggap diam
/* ========================================================= */

// bikin path kotak rounded, sisi atas/bawah bisa melengkung ke dalam
const buildPath = (w, h, r, top, bot, inset) => {
  const x0 = inset;
  const y0 = inset;
  const x1 = w - inset;
  const y1 = h - inset;
  const rr = Math.max(Math.min(r, w / 2, h / 2) - inset, 0);
  const mx = w / 2;
  return [
    `M ${x0} ${y0 + rr}`,
    `A ${rr} ${rr} 0 0 1 ${x0 + rr} ${y0}`,
    `Q ${mx} ${y0 + 2 * top} ${x1 - rr} ${y0}`, // sisi atas
    `A ${rr} ${rr} 0 0 1 ${x1} ${y0 + rr}`,
    `L ${x1} ${y1 - rr}`,
    `A ${rr} ${rr} 0 0 1 ${x1 - rr} ${y1}`,
    `Q ${mx} ${y1 - 2 * bot} ${x0 + rr} ${y1}`, // sisi bawah
    `A ${rr} ${rr} 0 0 1 ${x0} ${y1 - rr}`,
    "Z",
  ].join(" ");
};

export default function RubberWrapper({ children, className = "" }) {
  const ref = useRef(null);
  const svgRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const svg = svgRef.current;
    const stroke = pathRef.current;
    if (!el || !svg || !stroke) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cs = getComputedStyle(el);
    if (cs.position === "static") el.style.position = "relative";

    // border asli kepotong clip-path, jadi digambar ulang pakai SVG
    const borderColor = cs.borderTopColor;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const radius = parseFloat(cs.borderTopLeftRadius) || 0;
    el.style.borderColor = "transparent";
    stroke.setAttribute("stroke", borderColor);
    stroke.setAttribute("stroke-width", String(bw));
    svg.style.left = `${-bw}px`;
    svg.style.top = `${-bw}px`;

    let w = 0;
    let h = 0;

    const draw = (curve) => {
      const top = Math.max(curve, 0); // scroll ke atas -> atas melengkung
      const bot = Math.max(-curve, 0); // scroll ke bawah -> bawah melengkung
      if (!w || !h) return;
      stroke.setAttribute("d", buildPath(w, h, radius, top, bot, bw / 2));
      if (top === 0 && bot === 0) {
        el.style.clipPath = "";
      } else {
        el.style.clipPath = `path("${buildPath(w, h, radius, top, bot, 0)}")`;
      }
    };

    const measure = () => {
      w = el.offsetWidth;
      h = el.offsetHeight;
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      draw(s.d);
    };

    const s = {
      d: 0, // lengkung saat ini (+ = atas, - = bawah)
      v: 0, // kecepatan pegas
      sv: 0, // kecepatan scroll (smoothed)
      lastY: window.scrollY,
      last: 0,
      raf: 0,
    };

    const tick = (now) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      if (dt <= 0) {
        s.raf = requestAnimationFrame(tick);
        return;
      }

      const y = window.scrollY;
      const rawV = (y - s.lastY) / dt; // px/detik, negatif = scroll ke atas
      s.lastY = y;
      s.sv += (rawV - s.sv) * VELOCITY_SMOOTH;

      const target = Math.max(
        -MAX_CURVE,
        Math.min(MAX_CURVE, -s.sv * SCROLL_GAIN),
      );

      s.v += (-STIFFNESS * (s.d - target) - DAMPING * s.v) * dt;
      s.d += s.v * dt;

      const settled =
        Math.abs(s.d) < REST_THRESHOLD &&
        Math.abs(s.v) < REST_THRESHOLD &&
        Math.abs(s.sv) < 1;

      if (settled) {
        s.d = 0;
        s.v = 0;
        s.sv = 0;
        s.raf = 0;
        draw(0);
        return;
      }

      draw(s.d);
      s.raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (s.raf) return;
      s.last = performance.now();
      s.lastY = window.scrollY;
      s.raf = requestAnimationFrame(tick);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      el.style.clipPath = "";
      el.style.borderColor = "";
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ willChange: "clip-path" }}>
      {children}
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="absolute pointer-events-none overflow-visible"
      >
        <path ref={pathRef} fill="none" />
      </svg>
    </div>
  );
}
