"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const FONT_MY = "var(--font-poppins), Poppins, sans-serif";
const FONT_SERVICE = "var(--font-aston), 'Aston Script', Aston, cursive";
const UKURAN = 170; // jalur di bawah dibuat buat ukuran ini

// jalur kuas [path, tebal], urut sesuai urutan nulis (viewBox 1000x360)
const JALUR: [string, number][] = [
  ["M 2 233 V 108", 20],
  ["M 1 110 L 54 228", 24],
  ["M 54 228 L 106 110", 24],
  ["M 106 108 V 233", 20],
  ["M 133 135 L 173 232", 22],
  ["M 210 135 L 149 277", 22],
  [
    "M 236 287 C 310 282 375 258 440 222 C 480 202 520 177 555 148 C 575 132 588 122 600 112",
    19,
  ],
  ["M 600 112 C 620 93 638 72 640 62 C 642 48 636 43 626 43", 21],
  ["M 626 43 C 610 43 598 64 589 89", 20],
  ["M 589 89 C 578 118 572 145 558 180", 28],
  ["M 558 180 C 515 264 450 285 365 285", 52],
  ["M 420 268 C 400 280 385 285 365 285 C 320 285 266 260 266 198", 22],
  ["M 266 198 C 266 135 325 82 420 78", 16],
  ["M 420 78 C 465 78 486 105 486 132", 26],
  ["M 486 132 C 486 150 478 168 462 183", 30],
  ["M 468 176 Q 458 188 450 193", 20],
  ["M 597 189 C 620 188 645 172 655 160 C 665 148 656 142 645 144", 12],
  ["M 645 144 C 625 148 605 168 590 190", 24],
  ["M 590 190 C 575 212 570 228 586 229", 28],
  ["M 586 229 C 610 232 632 215 657 186", 14],
  ["M 657 186 L 692 141", 12],
  ["M 694 126 C 682 130 681 140 692 141", 18],
  ["M 692 141 C 710 148 708 162 696 180", 27],
  ["M 696 180 C 684 198 670 212 668 222", 28],
  ["M 668 222 C 668 231 676 231 684 228", 24],
  ["M 684 228 C 697 222 708 210 723 190", 14],
  ["M 723 190 C 738 172 752 148 762 147", 13],
  ["M 762 147 C 775 148 760 172 748 188", 24],
  ["M 748 188 C 728 218 724 232 737 229", 28],
  ["M 737 229 C 748 227 765 216 778 204", 14],
  ["M 810 148 C 806 165 795 188 776 205", 30],
  ["M 778 204 C 777 220 783 218 790 216 C 800 212 812 202 823 188", 13],
  ["M 823 188 L 868 135", 20],
  ["M 872 143 C 860 165 840 190 830 215", 36],
  ["M 830 215 C 826 230 835 231 842 228", 24],
  ["M 842 228 C 855 222 868 208 884 188", 14],
  ["M 884 188 C 900 165 925 143 941 144", 14],
  ["M 941 144 C 952 146 945 160 935 171", 14],
  ["M 944 156 Q 933 160 923 182", 20],
  ["M 938 146 C 915 150 890 185 878 205", 24],
  ["M 878 205 C 866 225 873 231 886 229", 30],
  ["M 886 229 C 905 228 925 212 947 186", 14],
  ["M 948 189 C 972 190 1000 175 1012 160 C 1020 148 1012 142 1000 144", 15],
  ["M 1000 144 C 980 148 960 168 945 190", 36],
  ["M 945 190 C 930 212 925 229 941 230", 42],
  ["M 941 230 C 968 232 995 210 1022 176", 17],
  ["M 881 118 v 2", 24],
];
const jepit = (v) => Math.max(0, Math.min(1, v));

export default function TulisanService({ layarZoom, layarTulis }) {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const teks = svg.querySelector("text");
    const kuas = [...svg.querySelectorAll("[data-kuas]")];
    const panjang = kuas.map((el) => el.getTotalLength());
    const total = panjang.reduce((a, b) => a + b, 0);
    let frame = 0;

    const gambar = () => {
      frame = 0;
      const section = svg.closest("section").getBoundingClientRect();
      const H = svg.parentElement.clientHeight;
      // mulai nulis setelah zoom selesai
      const q = jepit((-section.top / H - layarZoom) / layarTulis);

      let sisa = q * total; // panjang garis yang udah ditulis
      kuas.forEach((el, i) => {
        const t = jepit(sisa / panjang[i]);
        sisa -= panjang[i];
        el.style.strokeDashoffset = 1 - t;
        el.style.opacity = t > 0 ? 1 : 0;
      });

      // udah selesai: lepas mask biar hurufnya pasti utuh
      if (q === 1) teks.removeAttribute("mask");
      else teks.setAttribute("mask", "url(#kuas-service)");
    };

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
  }, [layarZoom, layarTulis]);

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-black">
      <svg
        ref={svgRef}
        viewBox="0 0 1000 360"
        className="w-[min(90vw,900px)] overflow-visible"
        role="img"
        aria-label="My Service"
      >
        <mask
          id="kuas-service"
          maskUnits="userSpaceOnUse"
          x="-100"
          y="-100"
          width="1200"
          height="560"
        >
          {JALUR.map(([d, tebal]) => (
            <path
              key={d}
              data-kuas
              d={d}
              pathLength="1"
              fill="none"
              stroke="white"
              strokeWidth={tebal}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: "1 2",
                strokeDashoffset: 1,
                opacity: 0,
              }}
            />
          ))}
        </mask>
        <text
          x="500"
          y="230"
          textAnchor="middle"
          fontSize={UKURAN}
          fill="currentColor"
          mask="url(#kuas-service)"
          aria-hidden="true"
        >
          <tspan style={{ fontFamily: FONT_MY, fontWeight: 300 }}>My </tspan>
          <tspan style={{ fontFamily: FONT_SERVICE }}>Service</tspan>
        </text>
      </svg>
    </div>
  );
}
