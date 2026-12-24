"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const RADIUS = 100; // besar brush (px)
const KERAS = 0.00000001; // 0 = sangat lembut, 0.8 = tepi tegas
const TAHAN = 0.2; // lama diam sebelum memudar (detik)
const WAKTU_TUTUP = 0.5; // lama menutup (detik)

export default function FotoUlat({ src }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const img = new window.Image();
    let jejak = [];
    let mouse = null;
    let frame = 0;

    // brush cukup dibuat sekali
    const brush = document.createElement("canvas");
    brush.width = brush.height = RADIUS * 2;
    const b = brush.getContext("2d");
    const grad = b.createRadialGradient(
      RADIUS,
      RADIUS,
      RADIUS * KERAS,
      RADIUS,
      RADIUS,
      RADIUS,
    );
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.5, "rgba(0,0,0,0.6)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    b.fillStyle = grad;
    b.fillRect(0, 0, RADIUS * 2, RADIUS * 2);

    const gambar = (sekarang = performance.now()) => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      ctx.clearRect(0, 0, W, H);
      if (!img.naturalWidth) return;

      const skala = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * skala;
      const h = img.naturalHeight * skala;
      ctx.drawImage(img, (W - w) / 2, H - h, w, h);

      ctx.globalCompositeOperation = "destination-out";
      for (const j of jejak) {
        const umur = (sekarang - j.lahir) / 1000;
        ctx.globalAlpha = Math.max(
          0,
          Math.min(1, 1 - (umur - TAHAN) / WAKTU_TUTUP),
        );
        ctx.drawImage(brush, j.x - RADIUS, j.y - RADIUS);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const animasi = () => {
      const sekarang = performance.now();
      if (mouse) {
        for (const j of jejak) {
          if (Math.hypot(j.x - mouse.x, j.y - mouse.y) < RADIUS * 0.2)
            j.lahir = sekarang;
        }
      }
      jejak = jejak.filter(
        (j) => sekarang - j.lahir < (TAHAN + WAKTU_TUTUP) * 1000,
      );
      gambar(sekarang);
      frame = jejak.length ? requestAnimationFrame(animasi) : 0;
    };

    const gerak = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dari = mouse || { x, y };
      const langkah = Math.max(
        1,
        Math.ceil(Math.hypot(x - dari.x, y - dari.y) / (RADIUS * 0.15)),
      );

      for (let i = 1; i <= langkah; i++) {
        jejak.push({
          x: dari.x + ((x - dari.x) * i) / langkah,
          y: dari.y + ((y - dari.y) * i) / langkah,
          lahir: performance.now(),
        });
      }
      jejak = jejak.slice(-200);
      mouse = { x, y };
      if (!frame) frame = requestAnimationFrame(animasi);
    };

    const pergi = () => (mouse = null);
    const lepas = (e) => e.pointerType === "touch" && pergi();

    const ubahUkuran = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gambar();
    });

    img.onload = () => gambar();
    img.src = src;
    ubahUkuran.observe(canvas);
    window.addEventListener("pointermove", gerak);
    window.addEventListener("pointerup", lepas);
    window.addEventListener("pointercancel", pergi);
    document.documentElement.addEventListener("pointerleave", pergi);

    return () => {
      cancelAnimationFrame(frame);
      ubahUkuran.disconnect();
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("pointerup", lepas);
      window.removeEventListener("pointercancel", pergi);
      document.documentElement.removeEventListener("pointerleave", pergi);
    };
  }, [src]);

  return (
    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-10" />
  );
}
