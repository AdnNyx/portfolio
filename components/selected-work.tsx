"use client";

import { useEffect, useRef } from "react";
import { work } from "../data/work";

// ===== ATUR DI SINI =====
const TAMPAK = 1.5;
const TAMPAK_HP = 1.5;
const MAX_TINGGI = 0.55;
const CELAH = 3; // derajat
const KEDALAMAN = 0.5;
const RADIUS = 0.74;
const RADIUS_HP = 1.7;
const SCROLL = 0.13; // derajat per px scroll
const RIAK = 0.025;
const BUKA = 1.2; // lama src muncul (detik)
const TUTUP = 0.6; // lama kembali ke src2 (detik)
const AREA_BLUR = 0.45;
const BLUR_DIAM = 18; // 0 = blur hanya saat scroll
const BLUR_MAX = 70;

const ULANG = Math.ceil(14 / work.length);
const KARTU = Array.from({ length: ULANG }, () => work).flat();
const RAD = Math.PI / 180;
const VERTEX = `
attribute vec2 p;
uniform vec2 layar, geser;
uniform float R, atas, tinggi, tengah, lebar, c, lebih, balik;
varying vec2 uv;
void main() {
  float px = p.x * (1.0 + 2.0 * lebih) - lebih;
  uv = vec2(px, p.y);
  float a = tengah + (px - 0.5) * lebar;
  float w = cos(a) + c;
  float x = 2.0 * (R * sin(a) + geser.x * w) / layar.x;
  // balik 1 = atas melengkung, 0 = bawah melengkung
  float jarakY = (atas + geser.y + balik * tinggi / (1.0 + c)) * w + (p.y - balik) * tinggi;
  float y = w - 2.0 * jarakY / layar.y;
  gl_Position = vec4(x, y, 0.0, w);
}`;
const FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D awal, hover;
uniform vec2 ukuran, skala;
uniform float t, buka, blur, lebarPx;

vec4 ambil(vec2 k) {
  vec2 q = abs((k - 0.5) * ukuran) - ukuran * 0.5 + 12.0;
  float sudut = clamp(12.5 - length(max(q, 0.0)), 0.0, 1.0);
  float r = buka * 0.85;
  float m = 1.0 - smoothstep(r - 0.1, r, length(k - 0.5));
  vec4 a = texture2D(awal, k);
  vec4 b = texture2D(hover, (k - 0.5) * skala + 0.5);
  return mix(a, b, m) * sudut;
}

void main() {
  vec2 p = uv - 0.5;
  float d = length(p);
  float s = d - t * 0.7;
  float g = sin(s * 45.0) * exp(-s * s * 90.0) * (1.0 - smoothstep(0.4, 1.6, t));
  vec2 k = uv + p / max(d, 0.001) * g * ${RIAK};

  float tepi = abs(gl_FragCoord.x / lebarPx * 2.0 - 1.0);
  float jarak = smoothstep(${(1 - AREA_BLUR).toFixed(2)}, 1.0, tepi) * blur;

  vec4 warna = vec4(0.0);
  if (jarak < 0.5) {
    warna = ambil(k);
  } else {
    for (int i = 0; i < 13; i++) {
      float o = float(i) / 6.0 - 1.0;
      warna += ambil(k + vec2(o * jarak / ukuran.x, 0.0));
    }
    warna /= 13.0;
  }
  warna.rgb += g * 0.08 * warna.a;
  gl_FragColor = warna;
}`;

export default function SelectedWorkSection() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const judulRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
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

    const titik = [];
    for (let i = 0; i <= 24; i++) titik.push(i / 24, 0, i / 24, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(titik), gl.STATIC_DRAW);
    const lokasi = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(lokasi);
    gl.vertexAttribPointer(lokasi, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    const u: Record<string, WebGLUniformLocation | null> = {};
    [
      "layar",
      "geser",
      "R",
      "atas",
      "tinggi",
      "tengah",
      "lebar",
      "c",
      "lebih",
      "ukuran",
      "skala",
      "t",
      "buka",
      "blur",
      "lebarPx",
      "awal",
      "hover",
      "lebarPx",
      "balik",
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

    const buka = KARTU.map(() => 0);
    let mouse = null;
    let aktif = -1;
    let mulai = -10000;
    let frame;
    let waktuLama = performance.now();
    let putar = window.scrollY * SCROLL;
    const halus = { x: 0, y: 0, s: 0 };

    const gerak = (e) => (mouse = { x: e.clientX, y: e.clientY });
    const pergi = () => (mouse = null);
    window.addEventListener("pointermove", gerak);
    window.addEventListener("pointerdown", gerak);
    document.documentElement.addEventListener("pointerleave", pergi);

    const animasi = (waktu) => {
      frame = requestAnimationFrame(animasi);
      const dt = Math.max(0, Math.min((waktu - waktuLama) / 1000, 0.05));
      waktuLama = waktu;

      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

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

      const blur = Math.min(
        BLUR_MAX,
        BLUR_DIAM + Math.abs(window.scrollY * SCROLL - putar) * 4,
      );
      putar += (window.scrollY * SCROLL - putar) * 0.1;

      const mx = mouse ? (mouse.x / window.innerWidth) * 2 - 1 : 0;
      const my = mouse ? (mouse.y / window.innerHeight) * 2 - 1 : 0;
      halus.x += (mx - halus.x) * 0.08;
      halus.y += (my - halus.y) * 0.08;
      halus.s +=
        (Math.max(-1, Math.min(1, rect.top / window.innerHeight)) - halus.s) *
        0.1;
      const gx = halus.x * -20;
      const gy = halus.y * -12 + halus.s * 60;
      judulRef.current.style.transform = `translate3d(${halus.x * 35}px, ${halus.y * 18 - halus.s * 120}px, 0)`;

      const hp = W < 768;
      const R = W * (hp ? RADIUS_HP : RADIUS);
      const c = 1 - KEDALAMAN;
      const rasio = KARTU.map((_, i) => foto[i % work.length].awal.rasio);
      const rata = rasio.reduce((a, b) => a + b, 0) / rasio.length;
      const langkah = hp ? 49 / TAMPAK_HP : 101 / TAMPAK;
      const tinggi = Math.min(
        ((langkah - CELAH) * RAD * R) / rata,
        H * MAX_TINGGI,
      );
      const atas = Math.max(20, (H - tinggi * 0.875) / 2 - 50);
      const busur = rasio.map((r) => (tinggi * r) / R);
      const total = busur.reduce((a, b) => a + b + CELAH * RAD, 0);

      let sudutMouse = null;
      let yMouse = 0;
      if (mouse) {
        const X = mouse.x - rect.left - W / 2 - gx;
        sudutMouse = Math.atan(X / R) + Math.asin((X * c) / Math.hypot(R, X));
        yMouse = mouse.y - rect.top - atas - gy;
      }
      // 1 pas section masih di bawah, 0 pas udah nyampe atas
      const balik = Math.max(0, Math.min(1, rect.top / window.innerHeight));
      gl.uniform1f(u.balik, balik);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.layar, W, H);
      gl.uniform2f(u.geser, gx, gy);
      gl.uniform1f(u.R, R);
      gl.uniform1f(u.c, c);
      gl.uniform1f(u.atas, atas);
      gl.uniform1f(u.tinggi, tinggi);
      gl.uniform1f(u.blur, blur);
      gl.uniform1f(u.lebarPx, canvas.width);

      let posisi = 0;
      let kena = -1;
      KARTU.forEach((_, i) => {
        const pos = posisi + busur[i] / 2 - putar * RAD;
        posisi += busur[i] + CELAH * RAD;
        const tengah =
          ((((pos + total / 2) % total) + total) % total) - total / 2;
        const data = foto[i % work.length];

        if (
          sudutMouse !== null &&
          Math.abs(sudutMouse - tengah) < busur[i] / 2
        ) {
          const w = Math.cos(sudutMouse) + c;
          const v =
            balik + ((yMouse - (balik * tinggi) / (1 + c)) * w) / tinggi;
          if (v >= 0 && v <= 1) kena = i;
        }
        if (kena === i && aktif !== i) mulai = waktu;
        buka[i] = Math.max(
          0,
          Math.min(1, buka[i] + (kena === i ? dt / BUKA : -dt / TUTUP)),
        );

        if (!data.awal.tekstur || Math.abs(tengah) - busur[i] / 2 > 80 * RAD)
          return;

        const kartu = rasio[i];
        const r = data.hover.rasio;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, data.awal.tekstur);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, data.hover.tekstur ?? data.awal.tekstur);

        gl.uniform1f(u.tengah, tengah);
        gl.uniform1f(u.lebar, busur[i]);
        gl.uniform1f(u.lebih, blur / (tinggi * kartu));
        gl.uniform2f(u.ukuran, tinggi * kartu, tinggi);
        gl.uniform2f(u.skala, Math.min(1, kartu / r), Math.min(1, r / kartu));
        gl.uniform1f(u.buka, data.hover.tekstur ? buka[i] : 0);
        gl.uniform1f(u.t, kena === i ? (waktu - mulai) / 1000 : 10);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, titik.length / 2);
      });
      aktif = kena;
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
      id="selected-work"
      ref={sectionRef}
      className="relative w-full h-dvh overflow-hidden bg-primary"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div
        ref={judulRef}
        className="pointer-events-none absolute inset-x-0 bottom-30 flex justify-center"
      >
        <h2 className="text-6xl font-poppins text-second3 font-light">
          My <span className="font-aston text-8xl">Work</span>
        </h2>
      </div>
    </section>
  );
}
