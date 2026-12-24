"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const UKURAN = 40; // diameter tetesan (px)
const BIAS = 45; // kekuatan pembiasan, 0 = kaca rata
const LEMBUT = 0.25; // 1 = nempel di mouse, kecil = makin ngambang
const KENYAL = 0.2; // 1 = ekor nempel terus, kecil = ekor makin panjang
const MAKS_EKOR = 160; // panjang ekor paling jauh (px)

const bulat = (n) => n.toFixed(1);

// satu kontur utuh: dua lingkaran disambung garis singgung, kayak tetesan.
// pas diem (panjang 0) otomatis jadi lingkaran sempurna
function bentukAir(hx, hy, tx, ty, R) {
  const panjang = Math.hypot(tx - hx, ty - hy);
  const ux = panjang > 0.01 ? (tx - hx) / panjang : 1;
  const uy = panjang > 0.01 ? (ty - hy) / panjang : 0;
  // makin molor, ujungnya makin kecil
  const rt = Math.max(R * 0.15, R - panjang * 0.3);
  const s = panjang > 0.01 ? Math.min(0.9, (R - rt) / panjang) : 0;
  const c = Math.sqrt(1 - s * s);
  // titik di tepi lingkaran (pusat x,y), sisi = 1 atau -1
  const t = (x, y, r, sisi) =>
    `${bulat(x + (ux * s - uy * c * sisi) * r)} ${bulat(y + (uy * s + ux * c * sisi) * r)}`;
  return (
    `M${t(hx, hy, R, 1)}` +
    `L${t(tx, ty, rt, 1)}` +
    `A${bulat(rt)} ${bulat(rt)} 0 0 0 ${t(tx, ty, rt, -1)}` +
    `L${t(hx, hy, R, -1)}` +
    `A${R} ${R} 0 1 0 ${t(hx, hy, R, 1)}Z`
  );
}

// peta pembiasan: merah = geser x, hijau = geser y, 128 = ga geser
function petaLensa() {
  const c = document.createElement("canvas");
  c.width = c.height = UKURAN;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(UKURAN, UKURAN);
  for (let y = 0; y < UKURAN; y++) {
    for (let x = 0; x < UKURAN; x++) {
      const nx = ((x + 0.5) / UKURAN) * 2 - 1;
      const ny = ((y + 0.5) / UKURAN) * 2 - 1;
      const r = Math.hypot(nx, ny);
      // balik ke 0 di tepi, jadi ga ada garis lingkaran yang keliatan
      const kuat = r < 1 ? Math.sin(Math.PI * r * r) : 0;
      const i = (y * UKURAN + x) * 4;
      img.data[i] = 128 - (r ? nx / r : 0) * kuat * 127;
      img.data[i + 1] = 128 - (r ? ny / r : 0) * kuat * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export default function KursorAir() {
  const airRef = useRef(null);
  const svgRef = useRef(null);
  const garisRef = useRef(null);
  const petaRef = useRef(null);

  useEffect(() => {
    // cuma buat mouse, layar sentuh ga punya kursor
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const air = airRef.current;
    const svg = svgRef.current;
    const peta = petaRef.current;
    peta.setAttribute("href", petaLensa());

    const gaya = document.createElement("style");
    gaya.textContent =
      "*{cursor:none!important} input,textarea{cursor:text!important} select{cursor:pointer!important}";
    document.head.appendChild(gaya);

    const R = UKURAN / 2;
    const mouse = { x: 0, y: 0 };
    const kepala = { x: 0, y: 0 };
    const ekor = { x: 0, y: 0 };
    let frame = 0;
    let tampil = false;

    const gambar = () => {
      // kotak pembungkus seluruh bentuk
      const x0 = Math.floor(Math.min(kepala.x, ekor.x) - R) - 2;
      const y0 = Math.floor(Math.min(kepala.y, ekor.y) - R) - 2;
      const w = Math.ceil(Math.max(kepala.x, ekor.x) + R) + 2 - x0;
      const h = Math.ceil(Math.max(kepala.y, ekor.y) + R) + 2 - y0;
      const kx = kepala.x - x0;
      const ky = kepala.y - y0;
      const d = bentukAir(kx, ky, ekor.x - x0, ekor.y - y0, R);
      for (const el of [air, svg]) {
        el.style.transform = `translate3d(${x0}px, ${y0}px, 0)`;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
      }
      air.style.clipPath = `path("${d}")`;
      garisRef.current.setAttribute("d", d);
      // lensa melar ngikutin seluruh bentuk, jadi ga ada lingkaran di dalem
      peta.setAttribute("width", w);
      peta.setAttribute("height", h);
      air.style.background = `radial-gradient(circle at ${kx - R * 0.35}px ${ky - R * 0.45}px, rgba(255,255,255,0.75) 0 3px, transparent 11px), rgba(255,255,255,0.06)`;
    };

    const jalan = () => {
      kepala.x += (mouse.x - kepala.x) * LEMBUT;
      kepala.y += (mouse.y - kepala.y) * LEMBUT;
      ekor.x += (kepala.x - ekor.x) * KENYAL;
      ekor.y += (kepala.y - ekor.y) * KENYAL;
      const dx = ekor.x - kepala.x;
      const dy = ekor.y - kepala.y;
      const jauh = Math.hypot(dx, dy);
      if (jauh > MAKS_EKOR) {
        ekor.x = kepala.x + (dx / jauh) * MAKS_EKOR;
        ekor.y = kepala.y + (dy / jauh) * MAKS_EKOR;
      }
      gambar();
      const sisa = jauh + Math.hypot(mouse.x - kepala.x, mouse.y - kepala.y);
      frame = sisa > 0.2 ? requestAnimationFrame(jalan) : 0;
    };

    const gerak = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!tampil) {
        tampil = true;
        kepala.x = ekor.x = mouse.x;
        kepala.y = ekor.y = mouse.y;
        air.style.opacity = svg.style.opacity = 1;
      }
      if (!frame) frame = requestAnimationFrame(jalan);
    };
    const pergi = () => {
      tampil = false;
      air.style.opacity = svg.style.opacity = 0;
    };

    window.addEventListener("pointermove", gerak);
    document.documentElement.addEventListener("pointerleave", pergi);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", gerak);
      document.documentElement.removeEventListener("pointerleave", pergi);
      gaya.remove();
    };
  }, []);

  return (
    <>
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter
          id="tetes-air"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          {/* dasar netral, lensanya ditempel di posisi kepala */}
          <feFlood floodColor="rgba(128, 128, 128, 0)" result="netral" />
          <feImage
            ref={petaRef}
            x="0"
            y="0"
            preserveAspectRatio="none"
            result="lensa"
          />
          <feMerge result="peta">
            <feMergeNode in="netral" />
            <feMergeNode in="lensa" />
          </feMerge>
          <feDisplacementMap
            in="SourceGraphic"
            in2="peta"
            scale={BIAS}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        {/* pinggiran luar gabungan bentuk: kilap tipis + bayangan dalam */}
        <filter id="tepi-air" x="-10%" y="-10%" width="120%" height="120%">
          <feMorphology in="SourceAlpha" operator="erode" radius="5" />
          <feGaussianBlur stdDeviation="4" result="dalam" />
          <feComposite
            in="SourceAlpha"
            in2="dalam"
            operator="out"
            result="tepi"
          />
          <feFlood floodColor="#fff" floodOpacity="0" />
          <feComposite in2="tepi" operator="in" />
        </filter>
      </svg>
      <div
        ref={airRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9997] opacity-0"
        style={{ backdropFilter: "url(#tetes-air)" }}
      />
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] opacity-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)]"
      >
        <path ref={garisRef} filter="url(#tepi-air)" />
      </svg>
    </>
  );
}
