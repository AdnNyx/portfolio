"use client";

import { useEffect, useRef } from "react";
import { work } from "../data/work";

// ===== ATUR DI SINI =====
const LEBAR = 1; // seberapa lebar kartu meluk tiang (radian)
const RADIUS = 0.35; // jari-jari tiang, x lebar layar
const RADIUS_HP = 0.65;
const LANGKAH = 1.1; // putaran antar anak tangga (radian, +- 100 derajat)
const TURUN = 0.6; // turun per anak tangga, x tinggi kartu
const PER_KARTU = 60; // panjang scroll per kartu (dvh)
const TAHAN = 0.4; // diam bentar di kartu terakhir, x tinggi layar
const TRANSISI = 0.7; // panjang scroll transisi (x layar). kecil = makin ngebut
const JEDA = 0.1;

const MASUK = 0.7; // HARUS sama kayak TRANSISI di garis-section
const MUNCUL = 3.5; // kartu pertama mulai dari berapa anak tangga di bawah
const GELAP = 0.3; // terang sisi belakang, 1 = sama kayak depan

const AREA_BLUR = 0.55; // blur kiri kanan, sama kayak selected work
const BLUR_DIAM = 18; // 0 = blur cuma pas scroll
const BLUR_MAX = 90;

const RIAK = 0.025; // kekuatan riak
const BUKA = 1.2; // lama src muncul (detik)
const TUTUP = 0.6; // lama balik ke src2 (detik)

const VERTEX = `
attribute vec2 p;
uniform vec2 layar;
uniform float R, D, sudut, lebar, tinggi, posY, lebih;
varying vec2 uv;
varying float depan;
void main() {
  // lembaran dilebarin dikit biar blur bisa keluar dari kartu
  float px = p.x * (1.0 + 2.0 * lebih) - lebih;
  uv = vec2(px, p.y);
  float a = sudut + px * lebar;
  float x = R * sin(a);
  float z = R * cos(a);
  float y = posY + (p.y - 0.5) * tinggi; // kartu tetep rata
  depan = cos(a);
  float w = D - z;
  gl_Position = vec4(x * 2.0 * D / layar.x, -y * 2.0 * D / layar.y, -z / (2.0 * R) * w, w);
}`;

// sisi belakang = tekstur yang sama dilihat dari balik, jadi otomatis kebalik
const FRAGMENT = `
precision mediump float;
varying vec2 uv;
varying float depan;
uniform sampler2D awal, hover;
uniform float t, buka;
uniform vec2 ukuran, skala;
uniform float blur, lebarPx;

vec4 ambil(vec2 k) {
  vec2 q = abs((k - 0.5) * ukuran) - ukuran * 0.5 + 12.0;
  float m = clamp(12.5 - length(max(q, 0.0)), 0.0, 1.0); // sudut membulat
  float r = buka * 0.85;
  float buletan = 1.0 - smoothstep(r - 0.1, r, length(k - 0.5));
  vec4 a = texture2D(awal, k);
  vec4 b = texture2D(hover, (k - 0.5) * skala + 0.5);
  return vec4(mix(a, b, buletan).rgb, 1.0) * m;
}

void main() {
  // riak dari tengah kartu
  vec2 p = uv - 0.5;
  float d = length(p);
  float s = d - t * 0.7;
  float g = sin(s * 45.0) * exp(-s * s * 90.0) * (1.0 - smoothstep(0.4, 1.6, t));
  vec2 pusat = uv + p / max(d, 0.001) * g * ${RIAK};

  float tepi = abs(gl_FragCoord.x / lebarPx * 2.0 - 1.0);
  float jarak = smoothstep(${(1 - AREA_BLUR).toFixed(2)}, 1.0, tepi) * blur;

  vec4 warna = vec4(0.0);
  if (jarak < 0.5) {
    warna = ambil(pusat);
  } else {
    for (int i = 0; i < 13; i++) {
      float o = float(i) / 6.0 - 1.0;
      warna += ambil(pusat + vec2(o * jarak / ukuran.x, 0.0));
    }
    warna /= 13.0;
  }
  warna.rgb *= mix(${GELAP.toFixed(2)}, 1.0, smoothstep(-0.3, 0.3, depan));
  warna.rgb += g * 0.08 * warna.a;
  gl_FragColor = warna;
}`;

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const panelRef = useRef(null);
  const tiraiRef = useRef(null);
  const isiRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const prog = gl.createProgram();
    ([
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as [number, string][]).forEach(([tipe, kode]) => {
      const s = gl.createShader(tipe);
      gl.shaderSource(s, kode);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    gl.useProgram(prog);

    // tiap kartu dipotong 24 bagian biar bisa melengkung
    const titik = [];
    for (let i = 0; i <= 24; i++) titik.push(i / 24, 0, i / 24, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(titik), gl.STATIC_DRAW);
    const lokasi = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(lokasi);
    gl.vertexAttribPointer(lokasi, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const u: Record<string, WebGLUniformLocation | null> = {};
    [
      "layar",
      "R",
      "D",
      "sudut",
      "lebar",
      "tinggi",
      "posY",
      "ukuran",
      "skala",
      "lebih",
      "blur",
      "lebarPx",
      "awal",
      "hover",
      "t",
      "buka",
    ].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));

    gl.uniform1i(u.awal, 0);
    gl.uniform1i(u.hover, 1);

    const muat = (sumber) => {
      const data = { tekstur: null, rasio: 1 };
      const img = new window.Image();
      img.onload = () => {
        const k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const kecil = document.createElement("canvas");
        kecil.width = img.width * k;
        kecil.height = img.height * k;
        kecil.getContext("2d").drawImage(img, 0, 0, kecil.width, kecil.height);

        data.rasio = img.width / img.height;
        data.tekstur = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, data.tekstur);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          kecil,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      };
      img.src = sumber.src ?? sumber;
      return data;
    };

    const foto = work.map((item) => ({
      awal: muat(item.src2),
      hover: muat(item.src),
    }));

    const buka = work.map(() => 0);
    let mouse = null;
    let aktif = -1;
    let mulai = -10000;
    let waktuLama = performance.now();
    const gerak = (e) => (mouse = { x: e.clientX, y: e.clientY });
    const pergi = () => (mouse = null);
    window.addEventListener("pointermove", gerak);
    window.addEventListener("pointerdown", gerak);
    document.documentElement.addEventListener("pointerleave", pergi);

    let halus = -MUNCUL;
    // urutan giliran kolom, dikocok sekali (6 di HP, 12 di desktop)

    let gulir = window.scrollY;
    let frame;

    const animasi = (waktu) => {
      frame = requestAnimationFrame(animasi);
      const dt = Math.max(0, Math.min((waktu - waktuLama) / 1000, 0.05));
      waktuLama = waktu;
      const luar = sectionRef.current.getBoundingClientRect();
      // keliatan cuma kalau udah nempel di atas layar
      sectionRef.current.style.opacity = luar.top <= 1 ? 1 : 0;
      if (luar.bottom < 0 || luar.top > window.innerHeight) {
        // kalau scroll-nya loncat, jangan sampe About masih kepotong
        if (luar.bottom < 0) {
          const about = document.getElementById("about");
          if (about) about.style.clipPath = "";
        }
        return;
      }
      const rect = canvas.getBoundingClientRect();

      const W = rect.width;
      const H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (
        canvas.width !== Math.round(W * dpr) ||
        canvas.height !== Math.round(H * dpr)
      ) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      const maju = Math.max(
        0,
        Math.min(
          1,
          (-luar.top - H * MASUK) /
            Math.max(1, luar.height - H * (1 + MASUK + TAHAN + TRANSISI)),
        ),
      );
      // selagi kolom hitam naik, kartu ikut naik dari bawah
      const masuk = Math.max(0, Math.min(1, -luar.top / (H * MASUK)));
      const tujuan = maju * (work.length - 1) - (1 - masuk) * MUNCUL;
      halus += (tujuan - halus) * 0.15;
      // latar hitam sendiri baru dipasang setelah kolom penuh
      panelRef.current.style.backgroundColor = masuk < 1 ? "transparent" : "";

      const blur = Math.min(
        BLUR_MAX,
        BLUR_DIAM + Math.abs(window.scrollY - gulir) * 0.5,
      );
      gulir += (window.scrollY - gulir) * 0.1;

      // kolom putih naik selagi service ikut ke-scroll ke atas
      // section masih nempel, jadi About belum keliatan sama sekali.
      // "naik"-nya service digerakin manual, secepat scroll biasa
      const batas = H * TRANSISI;
      const naik = Math.max(
        0,
        Math.min(batas, H * (1 + TRANSISI) - luar.bottom),
      );
      isiRef.current.style.transform = `translate3d(0, ${-naik}px, 0)`;
      const tirai = naik / batas;
      const kolom = (Array.from(tiraiRef.current.children) as HTMLElement[]).filter(
        (el) => el.offsetWidth > 0, // di HP cuma 6 kolom
      );
      const tengah = kolom.length / 2; // 3 di HP, 6 di desktop
      const pusat = (kolom.length - 1) / 2;
      const terakhir = Math.floor(pusat); // giliran paling akhir
      kolom.forEach((el, i) => {
        const urutan = Math.floor(Math.abs(i - pusat));
        const p = Math.max(
          0,
          Math.min(1, (tirai - urutan * JEDA) / (1 - terakhir * JEDA)),
        );
        const halusin = p * p * (3 - 2 * p);
        el.style.transform = `translateY(${(1 - halusin) * 101}%)`;
      });
      // About cuma keliatan di dalam kolom putih
      const about = document.getElementById("about");
      if (about) {
        if (tirai >= 1) {
          about.style.clipPath = "";
        } else {
          const a = about.getBoundingClientRect();
          const titik = kolom.map((el) => {
            const r = el.getBoundingClientRect();
            const y = Math.min(r.top, H) - a.top;
            return `${r.left - a.left}px ${y}px, ${r.right - a.left}px ${y}px`;
          });
          about.style.clipPath = `polygon(${titik.join(", ")}, ${a.width}px ${a.height}px, 0px ${a.height}px)`;
        }
      }
      // ganti teks di pertengahan kartu
      const app = halus > (work.length - 1) / 2;
      panelRef.current.dataset.app = app; // judul & paragraf ikut ganti

      // rata-rata rasio gambar, buat patokan jarak tangga
      const rata = foto.reduce((n, f) => n + f.awal.rasio, 0) / foto.length;
      // radius dibatasi biar kartu ga lebih tinggi dari layar
      const R = Math.min(
        W * (W < 768 ? RADIUS_HP : RADIUS),
        (H * 0.42 * rata) / LEBAR,
      );
      const lebarKartu = R * LEBAR; // px
      const tangga = lebarKartu / rata;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.layar, W, H);
      gl.uniform1f(u.R, R);
      gl.uniform1f(u.D, R * 3.5);
      gl.uniform1f(u.lebar, LEBAR);
      gl.uniform1f(u.blur, blur);
      gl.uniform1f(u.lebarPx, canvas.width);
      gl.uniform1f(u.lebih, blur / lebarKartu);

      // digambar dari yang paling belakang biar blur-nya numpuk bener
      const urutan = work
        .map((_, i) => i)
        .sort(
          (a, b) =>
            Math.cos((a - halus) * LANGKAH) - Math.cos((b - halus) * LANGKAH),
        );
      // cari kartu yang kena kursor, dicek dari yang paling depan
      let kena = -1;
      if (mouse) {
        const D = R * 3.5;
        const X = mouse.x - rect.left - W / 2;
        const Y = mouse.y - rect.top - H / 2;
        const q = (X * D) / (R * Math.hypot(D, X));
        if (Math.abs(q) <= 1) {
          const geser = Math.atan(X / D);
          // dua titik di tiang: sisi depan & sisi belakang
          const sudut = [Math.asin(q) - geser, Math.PI - Math.asin(q) - geser];
          for (const a of sudut) {
            const w = D - R * Math.cos(a);
            const ketemu = [...urutan].reverse().find((i) => {
              const k = i - halus;
              const beda = a - k * LANGKAH;
              const u0 = Math.atan2(Math.sin(beda), Math.cos(beda)) / LEBAR;
              const tinggi = lebarKartu / foto[i].awal.rasio;
              const v = ((Y * w) / D - k * tangga * TURUN) / tinggi;
              return Math.abs(u0) <= 0.5 && Math.abs(v) <= 0.5;
            });
            if (ketemu !== undefined) {
              kena = ketemu;
              break;
            }
          }
        }
      }
      if (kena !== -1 && kena !== aktif) mulai = waktu;
      aktif = kena;

      for (const i of urutan) {
        const data = foto[i];
        const rasio = data.awal.rasio;
        buka[i] = Math.max(
          0,
          Math.min(1, buka[i] + (kena === i ? dt / BUKA : -dt / TUTUP)),
        );
        if (!data.awal.tekstur) continue;
        // lebar sama, tinggi ngikutin ukuran asli gambar
        const tinggi = lebarKartu / rasio;
        const k = i - halus; // 0 = pas di depan
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, data.awal.tekstur);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, data.hover.tekstur ?? data.awal.tekstur);
        const r = data.hover.rasio;
        gl.uniform1f(u.buka, data.hover.tekstur ? buka[i] : 0);
        gl.uniform1f(u.t, kena === i ? (waktu - mulai) / 1000 : 10);
        gl.uniform1f(u.sudut, k * LANGKAH - LEBAR / 2);
        gl.uniform1f(u.posY, k * tangga * TURUN);
        gl.uniform1f(u.tinggi, tinggi);
        gl.uniform2f(u.ukuran, lebarKartu, tinggi);
        gl.uniform2f(u.skala, Math.min(1, rasio / r), Math.min(1, r / rasio));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, titik.length / 2);
      }
    };

    frame = requestAnimationFrame(animasi);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("pointerdown", gerak);
      document.documentElement.removeEventListener("pointerleave", pergi);
      foto.forEach((f) => {
        gl.deleteTexture(f.awal.tekstur);
        gl.deleteTexture(f.hover.tekstur);
      });
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      // numpuk di ujung GarisSection, nempel pas kolom hitam mulai naik
      className="relative z-20 w-full opacity-0"
      style={{
        marginTop: `-${(1 + MASUK) * 100}dvh`,
        height: `${100 + MASUK * 100 + (work.length - 1) * PER_KARTU + (TAHAN + TRANSISI) * 100}dvh`,
      }}
      id="services"
    >
      {/* semua yang di sini nempel di layar selama section di-scroll */}
      <div
        ref={panelRef}
        data-app="false"
        className="group sticky top-0 h-dvh w-full overflow-hidden bg-primary"
      >
        {/* garis vertikal, paling belakang */}
        <div
          aria-hidden="true"
          className="absolute inset-0 grid grid-cols-6 md:grid-cols-12 divide-x divide-second3/10"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className={i > 5 ? "hidden md:block" : ""} />
          ))}
        </div>
        {/* isi service, ikut naik pas transisi */}
        <div ref={isiRef} className="absolute inset-0">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          />
          <h2 className="pointer-events-none absolute left-15 bottom-15 grid place-items-center text-6xl md:text-[4rem] text-second3 font-aston mix-blend-difference">
            <span className="col-start-1 row-start-1 transition-opacity duration-500 group-data-[app=true]:opacity-0 mr-auto">
              Website
            </span>
            <span className="col-start-1 row-start-1 opacity-0 transition-opacity duration-500 group-data-[app=true]:opacity-100">
              Application
            </span>
          </h2>
          <div className="pointer-events-none absolute bottom-8 left-6 right-6 grid items-end font-poppins font-light md:bottom-15 md:right-15 md:left-auto md:max-w-md mix-blend-difference">
            <p className="col-start-1 row-start-1 transition-opacity duration-500 group-data-[app=true]:opacity-0">
              A professional online presence for your business. I design and
              develop modern, responsive websites that showcase your business,
              communicate your value, and help potential customers discover your
              products and services.
            </p>
            <p className="col-start-1 row-start-1 opacity-0 transition-opacity duration-500 group-data-[app=true]:opacity-100">
              Custom systems designed around your workflow. I build web
              applications that help businesses manage data, streamline
              operations, and handle everyday tasks through tailored digital
              solutions.
            </p>
          </div>
        </div>
        {/* tirai transisi, paling depan. kolomnya sama kayak garis */}
        <div
          ref={tiraiRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-6 md:grid-cols-12"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={`bg-second3 outline outline-1 outline-second3 ${i > 5 ? "hidden md:block" : ""}`}
              style={{ transform: "translateY(101%)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
