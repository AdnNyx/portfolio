"use client";

import { useEffect, useRef } from "react";

const KEKUATAN = 8; // makin besar makin panjang blur
const MAX_JEJAK = 40; // panjang blur maksimal (px)
const LANGKAH = [0.5, 0.25, 0.125];

const batas = (n) => Math.max(-MAX_JEJAK, Math.min(MAX_JEJAK, n));

export default function MotionBlur() {
  const svgRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const svg = svgRef.current;
    const data = new Map();
    let frame;
    let hitung = 0;
    let nomor = 0;
    let terakhirScroll = -Infinity;

    const gulir = () => (terakhirScroll = performance.now());
    window.addEventListener("scroll", gulir, { passive: true });

    const buat = (tag, attr, induk) => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const k in attr) el.setAttribute(k, attr[k]);
      induk.appendChild(el);
      return el;
    };

    const daftarkan = (el) => {
      const id = `mblur-${nomor++}`;
      const filter = buat(
        "filter",
        {
          id,
          x: "-30%",
          y: "-30%",
          width: "160%",
          height: "160%",
          "color-interpolation-filters": "sRGB",
        },
        svg,
      );
      const offsets = LANGKAH.map((_, i) => {
        const asal = i ? `h${i - 1}` : "SourceGraphic";
        const o = buat("feOffset", { in: asal, result: `g${i}` }, filter);
        buat(
          "feComposite",
          {
            in: asal,
            in2: `g${i}`,
            operator: "arithmetic",
            k2: 0.5,
            k3: 0.5,
            result: `h${i}`,
          },
          filter,
        );
        return o;
      });
      data.set(el, { id, filter, offsets, lama: null, x: 0, y: 0 });
    };

    const cek = () => {
      if (hitung++ % 30 === 0) {
        document.querySelectorAll("[data-blur]").forEach((el) => {
          if (!data.has(el)) daftarkan(el);
        });
        data.forEach((d, el) => {
          if (el.isConnected) return;
          d.filter.remove();
          data.delete(el);
        });
      }

      // blur hanya aktif selama sedang di-scroll
      const digulir = performance.now() - terakhirScroll < 100;

      data.forEach((d, el) => {
        if (!digulir) {
          d.lama = null;
          d.x = d.y = 0;
          el.style.filter = "";
          return;
        }

        const r = el.getBoundingClientRect();
        let vx = d.lama ? r.left - d.lama.left : 0;
        let vy = d.lama ? r.top - d.lama.top : 0;
        d.lama = r;
        if (Math.abs(vx) > 150 || Math.abs(vy) > 150) vx = vy = 0;

        d.x += (batas(-vx * KEKUATAN) - d.x) * 0.3;
        d.y += (batas(-vy * KEKUATAN) - d.y) * 0.3;

        const diLuar = r.bottom < 0 || r.top > window.innerHeight;
        if (diLuar || Math.hypot(d.x, d.y) < 1) {
          el.style.filter = "";
          return;
        }
        d.offsets.forEach((o, i) => {
          o.setAttribute("dx", d.x * LANGKAH[i]);
          o.setAttribute("dy", d.y * LANGKAH[i]);
        });
        el.style.filter = `url(#${d.id})`;
      });

      frame = requestAnimationFrame(cek);
    };

    frame = requestAnimationFrame(cek);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", gulir);
      data.forEach((d, el) => {
        el.style.filter = "";
        d.filter.remove();
      });
    };
  }, []);

  return <svg ref={svgRef} className="absolute w-0 h-0" aria-hidden="true" />;
}
