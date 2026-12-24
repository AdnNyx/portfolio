"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const urut = (folder, n) =>
  Array.from({ length: n }, (_, i) => `/assets/${folder}/${i + 1}.webp`);
const FOTO_ABOUT = urut("about", 4);
const FOTO_CONTACT = urut("contact", 10);
const SISI = 60; // sisi terpanjang card (satuan Tailwind, 60 = 240px)
const KECEPATAN = 0.8; // geser berapa px tiap scroll 1px
const LENTUR = 3; // makin gede makin melengkung kayak kain
const MAKS_LENGKUNG = 70; // px, batas lengkungan
const TABUNG = 0.35; // efek tabung, 0 = rata
const BLUR = 36; // px, motion blur di pinggir (di HP setengah)
const LEBAR_BLUR = 0.25; // lebar area blur di tiap sisi
// bentuk sementara selama foto belum kebaca
const UKURAN = [
  { w: 60, h: 46 },
  { w: 46, h: 60 },
  { w: 60, h: 46 },
  { w: 46, h: 60 },
];
const URUTAN = [0, 0.27, 0.49, 0.77]; // jarak antar card (0..1)

const VERT = `
attribute vec2 p;
uniform vec2 layar, pos, ukuran;
uniform float tarik, blur, tabung;
varying vec2 uv;
void main() {
  float px = p.x*(ukuran.x + 2.0*blur) - blur;
  uv = vec2(px/ukuran.x, p.y);
  float x = pos.x + px + tarik*sin(3.14159*p.y);
  float y = pos.y + p.y*ukuran.y;
  float nx = x/layar.x*2.0 - 1.0;
  float tinggi = 1.0 - tabung*(1.0 - min(nx*nx, 1.4));
  y = layar.y*0.5 + (y - layar.y*0.5)*tinggi;
  gl_Position = vec4(x/layar.x*2.0 - 1.0, 1.0 - y/layar.y*2.0, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D foto, foto2;
uniform vec2 skala2;
uniform float lipat, lebarCanvas, seret, batas;
varying vec2 uv;
void main() {
  float sisi = abs(gl_FragCoord.x/lebarCanvas*2.0 - 1.0);
  float kuat = smoothstep(1.0 - ${(LEBAR_BLUR * 2).toFixed(3)}, 1.0, sisi);
  // di bawah garis batas = udah masuk ruang contact
  bool bawah = gl_FragCoord.y < batas;

  vec4 c = vec4(0.0);
  float total = 0.0;
  for (int i = -12; i <= 12; i++) {
    float t = float(i)/12.0;
    float bobot = 1.0 - 0.7*abs(t);
    float u = uv.x + t*seret*kuat;
    vec2 k = vec2(u, uv.y);
    vec4 warna;
    if (bawah) warna = texture2D(foto2, (k - 0.5)*skala2 + 0.5);
    else warna = texture2D(foto, k);
    c += warna * step(0.0, u) * step(u, 1.0) * bobot;
    total += bobot;
  }
  c /= total;
  c.rgb *= 1.0 - 0.22*abs(lipat)*(0.5 + 0.5*cos(3.14159*uv.y*sign(lipat)));
  gl_FragColor = c;
}`;

const acak = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mod = (a, n) => ((a % n) + n) % n;

// otomatis = px per detik buat jalan sendiri (0 = cuma ikut scroll)
export default function KartuMelayang({ otomatis = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const prog = gl.createProgram();
    const shader = [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ].map(([tipe, kode]) => {
      const s = gl.createShader(tipe);
      gl.shaderSource(s, kode);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const N = 24;
    const titik = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x0 = i / N,
          x1 = (i + 1) / N;
        const y0 = j / N,
          y1 = (j + 1) / N;
        titik.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
      }
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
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
      "pos",
      "ukuran",
      "tarik",
      "lipat",
      "tabung",
      "blur",
      "seret",
      "lebarCanvas",
      "foto",
      "foto2",
      "skala2",
      "batas",
    ].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
    gl.uniform1i(u.foto, 0);
    gl.uniform1i(u.foto2, 1);

    let frame = 0;
    const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const laj = diam ? 0 : otomatis;
    const posisi = () =>
      (window.scrollY + (performance.now() / 1000) * laj) * KECEPATAN;
    let halus = posisi();
    let tarik = 0;
    let laju = 0;

    const minta = () => {
      if (!frame) frame = requestAnimationFrame(gambar);
    };

    const kirim = (t, sumber) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sumber,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    };

    // kotak abu-abu selama foto belum kebaca
    const kosong = gl.createTexture();
    const abu = document.createElement("canvas");
    abu.width = abu.height = 2;
    const x2d = abu.getContext("2d");
    x2d.fillStyle = "rgba(0,0,0,0.1)";
    x2d.fillRect(0, 0, 2, 2);
    kirim(kosong, abu);

    const muat = (src) => {
      const data = { tekstur: null, w: 0, h: 0 };
      const img = new window.Image();
      img.onload = () => {
        const k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);

        data.tekstur = gl.createTexture();
        kirim(data.tekstur, c);

        const terpanjang = Math.max(img.width, img.height);
        data.w = (SISI * img.width) / terpanjang;
        data.h = (SISI * img.height) / terpanjang;
        minta();
      };
      img.src = src;
      return data;
    };
    const foto = FOTO_ABOUT.map(muat);
    const foto2 = FOTO_CONTACT.map(muat);

    const gambar = () => {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      const target = posisi();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        halus = target;
        tarik = laju = 0;
        return;
      }

      const W = rect.width,
        H = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(W * dpr) ||
        canvas.height !== Math.round(H * dpr)
      ) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);

      const lama = halus;
      halus += (target - halus) * 0.1;
      const mau = Math.max(
        -MAKS_LENGKUNG,
        Math.min(MAKS_LENGKUNG, (halus - lama) * LENTUR),
      );
      laju = (laju + (mau - tarik) * 0.12) * 0.78;
      tarik += laju;

      const skala = W < 768 ? 0.5 : 1;
      const lebarMaks = SISI * 4 * skala;
      const putaran = Math.max(W, lebarMaks * 4.4);

      // posisi tepi atas contact di layar
      const contact = document.getElementById("contact");
      const tepi = contact ? contact.getBoundingClientRect().top - rect.top : H;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.layar, W, H);
      gl.uniform1f(u.tabung, TABUNG);
      gl.uniform1f(u.blur, BLUR * skala);
      gl.uniform1f(u.lebarCanvas, canvas.width);
      gl.uniform1f(u.tarik, tarik * skala);
      gl.uniform1f(u.lipat, tarik / MAKS_LENGKUNG);
      gl.uniform1f(u.batas, (H - tepi) * dpr);

      UKURAN.forEach((bentuk, i) => {
        const jalan = URUTAN[i] * putaran - halus;
        const ke = Math.floor(jalan / putaran);
        [-1, 0, 1].forEach((m) => {
          const x = jalan - ke * putaran + m * putaran;
          const nomor = (ke - m) * UKURAN.length + i;
          const a = foto[mod(nomor, foto.length)];
          const b = foto2[mod(nomor, foto2.length)];
          const ukuran = a.tekstur ? a : bentuk;
          const w = ukuran.w * 4 * skala,
            h = ukuran.h * 4 * skala;
          if (x > W + MAKS_LENGKUNG + BLUR || x + w < -MAKS_LENGKUNG - BLUR)
            return;

          const y = acak(nomor) * Math.max(0, H - h);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, a.tekstur ?? kosong);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, b.tekstur ?? kosong);
          // foto contact di-crop tengah ngikutin bentuk card
          const bentukCard = w / h;
          const rasio = b.tekstur ? b.w / b.h : bentukCard;
          gl.uniform2f(
            u.skala2,
            Math.min(1, bentukCard / rasio),
            Math.min(1, rasio / bentukCard),
          );
          gl.uniform2f(u.pos, x, y);
          gl.uniform2f(u.ukuran, w, h);
          gl.uniform1f(u.seret, (BLUR * skala) / w);
          gl.drawArrays(gl.TRIANGLES, 0, titik.length / 2);
        });
      });
      gl.activeTexture(gl.TEXTURE0);

      if (
        laj ||
        Math.abs(target - halus) > 0.3 ||
        Math.abs(tarik) > 0.3 ||
        Math.abs(laju) > 0.3
      )
        minta();
    };

    minta();
    window.addEventListener("scroll", minta, { passive: true });
    window.addEventListener("resize", minta);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", minta);
      window.removeEventListener("resize", minta);
      [...foto, ...foto2].forEach((f) => gl.deleteTexture(f.tekstur));
      gl.deleteTexture(kosong);
      gl.deleteBuffer(buffer);
      shader.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(prog);
    };
  }, [otomatis]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-blur="kartu"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
