"use client";

import { useEffect, useRef } from "react";
import Logo3D from "./logo-3d";
import TulisanService from "./tulisan-service";

// ===== ATUR DI SINI =====
const JUMLAH = 7; // banyak garis
const TEBAL = 1; // px
const KEDALAMAN = 0.5; // sama kayak selected work, makin gede makin melengkung
const RADIUS = 0.74; // x lebar layar
const RADIUS_HP = 1.7;
const BLUR_AWAL = 15; // px, pas baru masuk (sama kayak describe)
const BLUR_DIAM = 6; // px, sisa blur setelah nyampe (0 = jadi tajam)
const LEBAR_BLUR = "25%"; // lebar area blur di tiap pinggir
const LAYAR_ZOOM = 2; // lama zoom (x tinggi layar)
const LAYAR_TULIS = 1.5; // lama nulis "My Service" (x tinggi layar)
const LAYAR_DIAM = 0.8; // scroll tambahan setelah tulisan jadi
const ZOOM_GARIS = 4; // seberapa deket ke dinding garis
const TRANSISI = 0.7; // panjang scroll transisi ke Service (x layar)
const JEDA = 0.1;
// urutan giliran kolom, dikocok

export default function GarisSection() {
  const canvasRef = useRef(null);
  const putihRef = useRef(null);
  const isiRef = useRef(null);
  const tiraiRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    const gambar = () => {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        // kalau scroll-nya loncat, jangan sampe service masih kepotong
        if (rect.bottom < 0) {
          const service = document.getElementById("services");
          if (service) service.style.clipPath = "";
        }
        return;
      }
      const W = rect.width;
      const H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.scale(dpr, dpr);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      ctx.lineWidth = TEBAL;

      // 1 = section masih di bawah, 0 = udah nyampe atas
      const balik = Math.max(0, Math.min(1, rect.top / window.innerHeight));
      // 1 = section di 80% layar, 0 = di 10% (sama kayak describe)
      const t = Math.max(
        0,
        Math.min(1, (rect.top / window.innerHeight - 0.1) / 0.7),
      );
      canvas.parentElement.style.setProperty(
        "--blur",
        `${BLUR_DIAM + (BLUR_AWAL - BLUR_DIAM) * t}px`,
      );
      const R = W * (W < 768 ? RADIUS_HP : RADIUS);
      const c = 1 - KEDALAMAN;

      // seberapa "jauh" tiap titik x di permukaan tabung
      const lengkung = [];
      for (let i = 0; i <= 80; i++) {
        const x = (i / 80) * W;
        const X = x - W / 2;
        const a = Math.atan(X / R) + Math.asin((X * c) / Math.hypot(R, X));
        lengkung.push([x, (1 + c) / (Math.cos(a) + c) - 1]);
      }

      // sisain ruang atas & bawah seukuran lengkungan paling jauh
      const maks = Math.max(...lengkung.map(([, l]) => l));
      const tinggi = (H - 2 * TEBAL) / (1 + 2 * maks); // area garis pas lurus
      const atas = TEBAL + tinggi * maks;
      const datar = atas + balik * tinggi; // posisi garis yang lurus

      // 0 = baru nempel, 1 = zoom selesai
      const section = canvas.closest("section").getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -section.top / (LAYAR_ZOOM * H)));
      const zoom = Math.pow(ZOOM_GARIS, p); // makin deket, garis makin renggang
      const putih = Math.max(0, Math.min(1, (p - 0.75) / 0.17));
      putihRef.current.style.opacity = putih * putih * (3 - 2 * putih);

      for (let n = 0; n < JUMLAH; n++) {
        const y = atas + (n / Math.max(1, JUMLAH - 1)) * tinggi;
        ctx.beginPath();
        lengkung.forEach(([x, l]) => {
          const yy = y + (y - datar) * l;
          ctx.lineTo(W / 2 + (x - W / 2) * zoom, H / 2 + (yy - H / 2) * zoom);
        });
        ctx.stroke();
      }

      // transisi: tulisan naik kayak scroll biasa, kolom hitam naik lebih cepet
      const batas = H * TRANSISI;
      const naik = Math.max(
        0,
        Math.min(batas, H * (1 + TRANSISI) - section.bottom),
      );
      isiRef.current.style.transform = `translate3d(0, ${-naik}px, 0)`;

      const kolom = (Array.from(tiraiRef.current.children) as HTMLElement[]).filter(
        (el) => el.offsetWidth > 0, // di HP cuma 6 kolom
      );
      const pusat = (kolom.length - 1) / 2;
      const terakhir = Math.floor(pusat);
      kolom.forEach((el, i) => {
        const urutan = Math.floor(Math.abs(i - pusat));
        const q = Math.max(
          0,
          Math.min(1, (naik / batas - urutan * JEDA) / (1 - terakhir * JEDA)),
        );
        el.style.transform = `translateY(${(1 - q * q * (3 - 2 * q)) * 101}%)`;
      });
      // service cuma keliatan di dalam kolom hitam
      const service = document.getElementById("services");
      if (service) {
        if (naik >= batas) {
          service.style.clipPath = "";
        } else {
          const s = service.getBoundingClientRect();
          const bawah = H - s.top;
          const titik = kolom.map((el) => {
            const r = el.getBoundingClientRect();
            const y = Math.min(r.top, H) - s.top;
            return `${r.left}px ${y}px, ${r.right}px ${y}px`;
          });
          service.style.clipPath = `polygon(${titik.join(", ")}, ${W}px ${bawah}px, 0px ${bawah}px)`;
        }
      }
    };

    // gambar ulang cuma pas scroll / resize
    const minta = () => {
      if (!frame) frame = requestAnimationFrame(gambar);
    };
    minta();
    window.addEventListener("scroll", minta, { passive: true });
    window.addEventListener("resize", minta);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", minta);
      window.removeEventListener("resize", minta);
    };
  }, []);

  return (
    <section
      className="relative z-10 w-full"
      style={{
        height: `${(1 + LAYAR_ZOOM + LAYAR_TULIS + LAYAR_DIAM + TRANSISI) * 100}dvh`,
      }}
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full text-second3"
        />
        {["left", "right"].map((sisi) => {
          // pekat di pinggir, pudar ke tengah
          const mask = `linear-gradient(to ${sisi === "left" ? "right" : "left"}, black 30%, transparent)`;
          return (
            <div
              key={sisi}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                [sisi]: 0,
                width: LEBAR_BLUR,
                backdropFilter: `blur(var(--blur, ${BLUR_AWAL}px))`,
                WebkitBackdropFilter: `blur(var(--blur, ${BLUR_AWAL}px))`,
                maskImage: mask,
                WebkitMaskImage: mask,
              }}
            />
          );
        })}
        <Logo3D
          layarZoom={LAYAR_ZOOM}
          className="pointer-events-none absolute inset-0 h-full w-full text-second3"
        />
        <div
          ref={putihRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white opacity-0"
        />
        <div ref={isiRef} className="pointer-events-none absolute inset-0">
          <TulisanService layarZoom={LAYAR_ZOOM} layarTulis={LAYAR_TULIS} />
        </div>
        {/* kolom hitam, paling depan */}
        <div
          ref={tiraiRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-6 md:grid-cols-12 divide-x divide-second3/10"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={`bg-primary ${i > 5 ? "hidden md:block" : ""}`}
              style={{ transform: "translateY(101%)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
