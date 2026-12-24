"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const PUTARAN = 1; // berapa putaran tiap scroll setinggi 1 layar
const MIRING = 0.12; // nunduk dikit (radian)
const JARAK = 13; // makin kecil, logo makin gede
const ZOOM_LOGO = 18; // zoom terakhir, harus cukup buat nutupin layar
const JUMLAH = 7; // samain sama GarisSection
const RADIUS_TABUNG = 8; // dinding tabung yang dipantulin
const JARAK_GARIS = 1.5; // jarak antar garis di pantulan
const TEBAL_GARIS = 0.03; // tebal garis di pantulan
const SPOT = 180; // radius emas di sekitar kursor (px)
const JEJAK = 1400; // lama jejak emas sampai ilang (ms)

// titik logo (dari gambar 1000x1000)
const BENTUK = [
  [
    [249, 378],
    [400, 302],
    [400, 429],
    [600, 529],
    [600, 698],
    [400, 598],
    [249, 673],
  ],
  [
    [599, 302],
    [750, 378],
    [750, 605],
    [599, 529],
  ],
];

const VERT = `
attribute vec3 pos, nor;
uniform float ry, rx, jarak, aspek, skala, pusat;
varying vec3 vP, vN, vObj;
vec3 putar(vec3 p) {
  float c = cos(ry), s = sin(ry);
  p = vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x);
  c = cos(rx); s = sin(rx);
  return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z);
}
void main() {
  vObj = pos;
  vP = putar(pos);
  vN = putar(nor);
  float z = jarak - vP.z, f = 4.01; // fov 28
  gl_Position = vec4(vP.x*f*skala/aspek, (vP.y - pusat)*f*skala, 1.002*z - 0.2, z);
}`;

const FRAG = `
precision highp float;
uniform float jarak, balik, radius, sela, tebal, putih;
uniform vec2 res;
uniform sampler2D jejak;
uniform vec3 garis;
varying vec3 vP, vN, vObj;
void main() {
  vec3 v = normalize(vec3(0.0, 0.0, jarak) - vP);
  // muka dibikin agak cembung + riak tipis, jadi garisnya melengkung kayak tabung
  vec3 n = normalize(normalize(vN) + vec3(vP.x*0.07, vP.y*0.11, 0.0)
    + 0.02*vec3(sin(vObj.y*1.7), sin(vObj.x*1.5), 0.0));
  if (dot(n, v) < 0.0) n = reflect(n, v);
  vec3 r = reflect(-v, n);

  // tembak pantulan ke dinding dalam tabung
  float a = max(dot(r.xz, r.xz), 0.0001);
  float b = dot(vP.xz, r.xz);
  float t = (-b + sqrt(max(b*b - a*(dot(vP.xz, vP.xz) - radius*radius), 0.0))) / a;
  vec3 kena = vP + r*t;
  float sudut = atan(kena.x, kena.z);

  // garis di dinding, posisinya ikut scroll kayak garis background
  float d = abs(fract(kena.y/sela - balik*float(${JUMLAH - 1}) + 0.5) - 0.5) * sela;
  float diGaris = (1.0 - smoothstep(tebal*0.5, tebal, d)) * (1.0 - smoothstep(12.0, 24.0, abs(kena.y)));

  // chrome murni: dinding gelap ke terang + 2 lampu tegak
  float dasar = mix(0.03, 0.5, smoothstep(-5.0, 7.0, kena.y));
  float lampu = pow(max(cos(sudut*2.0 + 0.9), 0.0), 10.0);
  vec3 perak = vec3(dasar + lampu*0.9) * vec3(0.95, 0.98, 1.03);
  perak += pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.6;
  perak = mix(perak, garis, diGaris);

  vec3 polos = pow(clamp(perak, 0.0, 1.0), vec3(0.75));

  // versi emas: terang-gelapnya sama, warnanya diganti
  float e = 0.14 + 0.86*dot(polos, vec3(0.333));
  vec3 emas = e < 0.6
    ? mix(vec3(0.16, 0.09, 0.01), vec3(0.83, 0.62, 0.18), e/0.6)
    : mix(vec3(0.83, 0.62, 0.18), vec3(1.0, 0.95, 0.72), (e - 0.6)/0.4);

  // emas muncul di kursor + jejaknya
  float dekat = texture2D(jejak, gl_FragCoord.xy / res).r;
  gl_FragColor = vec4(mix(mix(polos, emas, dekat), vec3(1.0), putih), 1.0);
}`;

// bikin mesh tebal + bevel bulat dari titik 2D
function bikinMesh() {
  const data = [];
  const TEBAL = 0.45,
    BT = 0.3,
    BL = 0.2,
    S = 10;
  const silang = (a, b, c) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

  for (const asli of BENTUK) {
    let p = asli.map(([x, y]) => [(x - 499.5) / 100, (500 - y) / 100]);
    const luas = p.reduce((t, a, i) => {
      const b = p[(i + 1) % p.length];
      return t + a[0] * b[1] - b[0] * a[1];
    }, 0);
    if (luas < 0) p = p.reverse();
    const N = p.length;

    // normal keluar tiap sisi & arah geser tiap sudut
    const luar = p.map((a, i) => {
      const b = p[(i + 1) % N];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        d = Math.hypot(dx, dy);
      return [dy / d, -dx / d];
    });
    const geser = luar.map((m, i) => {
      const s = luar[(i + N - 1) % N];
      const k = 1 + m[0] * s[0] + m[1] * s[1];
      return [-(m[0] + s[0]) / k, -(m[1] + s[1]) / k];
    });
    const titik = (i, inset, z) => [
      p[i][0] + geser[i][0] * inset,
      p[i][1] + geser[i][1] * inset,
      z,
    ];
    const segi4 = (a, na, b, nb, c, nc, d, nd) =>
      data.push(
        ...a,
        ...na,
        ...b,
        ...nb,
        ...c,
        ...nc,
        ...a,
        ...na,
        ...c,
        ...nc,
        ...d,
        ...nd,
      );

    for (const arah of [1, -1]) {
      // bevel
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N,
          m = luar[i];
        for (let k = 0; k < S; k++) {
          const ring = (q) => {
            const t = ((q / S) * Math.PI) / 2;
            const nx = Math.cos(t) / BL,
              nz = Math.sin(t) / BT,
              d = Math.hypot(nx, nz);
            return {
              inset: BL * (1 - Math.cos(t)),
              z: arah * (TEBAL + BT * Math.sin(t)),
              n: [(m[0] * nx) / d, (m[1] * nx) / d, (arah * nz) / d],
            };
          };
          const a = ring(k),
            b = ring(k + 1);
          segi4(
            titik(i, a.inset, a.z),
            a.n,
            titik(j, a.inset, a.z),
            a.n,
            titik(j, b.inset, b.z),
            b.n,
            titik(i, b.inset, b.z),
            b.n,
          );
        }
      }
      // tutup depan / belakang (ear clipping)
      const sisa = p.map((_, i) => i);
      const tutup = (i) => titik(i, BL, arah * (TEBAL + BT));
      while (sisa.length >= 3) {
        const len = sisa.length;
        let e = 0;
        for (; e < len; e++) {
          const [a, b, c] = [
            sisa[(e + len - 1) % len],
            sisa[e],
            sisa[(e + 1) % len],
          ];
          const [A, B, C] = [p[a], p[b], p[c]];
          if (silang(A, B, C) <= 0) continue;
          const isi = sisa.some(
            (q) =>
              q !== a &&
              q !== b &&
              q !== c &&
              silang(A, B, p[q]) >= 0 &&
              silang(B, C, p[q]) >= 0 &&
              silang(C, A, p[q]) >= 0,
          );
          if (!isi) break;
        }
        if (e === len) break;
        const n = [0, 0, arah];
        data.push(
          ...tutup(sisa[(e + len - 1) % len]),
          ...n,
          ...tutup(sisa[e]),
          ...n,
          ...tutup(sisa[(e + 1) % len]),
          ...n,
        );
        sisa.splice(e, 1);
      }
    }
    // dinding samping
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N,
        n = [luar[i][0], luar[i][1], 0];
      segi4(
        titik(i, 0, -TEBAL),
        n,
        titik(j, 0, -TEBAL),
        n,
        titik(j, 0, TEBAL),
        n,
        titik(i, 0, TEBAL),
        n,
      );
    }
  }
  return new Float32Array(data);
}

export default function Logo3D({ className = "", layarZoom = 2 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) return;

    const program = gl.createProgram();
    const shader = [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ].map(([tipe, isi]) => {
      const s = gl.createShader(tipe);
      gl.shaderSource(s, isi);
      gl.compileShader(s);
      gl.attachShader(program, s);
      return s;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(shader.map((s) => gl.getShaderInfoLog(s)).join("\n"));
      return;
    }
    gl.useProgram(program);

    const data = bikinMesh();
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    ["pos", "nor"].forEach((nama, i) => {
      const loc = gl.getAttribLocation(program, nama);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
    });
    gl.enable(gl.DEPTH_TEST);
    const u = (nama) => gl.getUniformLocation(program, nama);
    const uRy = u("ry"),
      uRx = u("rx"),
      uJarak = u("jarak"),
      uAspek = u("aspek");
    const uSkala = u("skala"),
      uPusat = u("pusat"),
      uPutih = u("putih");
    const uBalik = u("balik"),
      uRes = u("res");
    gl.uniform1f(u("radius"), RADIUS_TABUNG);
    gl.uniform1f(u("sela"), JARAK_GARIS);
    gl.uniform1f(u("tebal"), TEBAL_GARIS);

    // warna garis diambil dari class text-... di canvas
    const titik = document.createElement("canvas").getContext("2d");
    titik.fillStyle = getComputedStyle(canvas).color;
    titik.fillRect(0, 0, 1, 1);
    const [r, g, b] = titik.getImageData(0, 0, 1, 1).data;
    gl.uniform3f(u("garis"), r / 255, g / 255, b / 255);

    // jejak kursor digambar di canvas kecil, dipakai shader sebagai "masker"
    const masker = document.createElement("canvas");
    const m = masker.getContext("2d");
    const tekstur = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tekstur);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    let kursor = null; // posisi kursor sekarang
    let titikJejak = []; // posisi-posisi sebelumnya

    const cat = (p, kuat, rect) => {
      const x = (p.x - rect.left) / 4;
      const y = (p.y - rect.top) / 4;
      const r = (SPOT / 4) * (0.5 + 0.5 * kuat); // ekornya makin kecil
      const g = m.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${kuat})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = g;
      m.fillRect(x - r, y - r, r * 2, r * 2);
    };

    let frame = 0;
    const gambar = () => {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);

      // 0 = logo pas di tengah layar (ngadep depan)
      const geser =
        (rect.top + rect.height / 2 - window.innerHeight / 2) /
        window.innerHeight;
      // scroll turun -> muter kiri, scroll naik -> muter kanan
      gl.uniform1f(uRy, geser * PUTARAN * Math.PI * 2);
      gl.uniform1f(uRx, MIRING);
      gl.uniform1f(uJarak, JARAK);
      gl.uniform1f(uAspek, w / h);

      // zoom ke batang tengah logo selama section nempel
      const section = canvas.closest("section").getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, -section.top / (layarZoom * rect.height)),
      );
      const maju = Math.min(1, p / 0.85);
      const ukuran =
        Math.min(rect.width * 0.8, rect.height * 0.6) / rect.height;
      gl.uniform1f(uSkala, ukuran * Math.pow(ZOOM_LOGO, maju));
      gl.uniform1f(uPusat, -0.73 * Math.min(1, maju * 2.5));
      gl.uniform1f(uPutih, Math.max(0, Math.min(1, (maju - 0.55) / 0.4)));

      const induk = canvas.parentElement.getBoundingClientRect();
      gl.uniform1f(
        uBalik,
        Math.max(0, Math.min(1, induk.top / window.innerHeight)),
      );

      // gambar ulang jejaknya (resolusi 1/4 udah cukup)
      masker.width = Math.max(1, Math.round(rect.width / 4));
      masker.height = Math.max(1, Math.round(rect.height / 4));
      m.fillStyle = "#000";
      m.fillRect(0, 0, masker.width, masker.height);
      m.globalCompositeOperation = "lighten";
      const kini = performance.now();
      titikJejak = titikJejak.filter((p) => kini - p.waktu < JEJAK);
      titikJejak.forEach((p) => {
        const sisa = 1 - (kini - p.waktu) / JEJAK;
        cat(p, sisa * sisa * (3 - 2 * sisa), rect);
      });
      if (kursor) cat(kursor, 1, rect);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        masker,
      );
      gl.uniform2f(uRes, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);

      // animasi jalan terus selama jejaknya masih ada
      if (titikJejak.length) minta();
    };

    const minta = () => {
      if (!frame) frame = requestAnimationFrame(gambar);
    };
    // isi titik di antara posisi lama & baru biar jejaknya nyambung
    const tinggalin = (dari, ke) => {
      const jarak = Math.hypot(ke.x - dari.x, ke.y - dari.y);
      const n = Math.min(20, Math.max(1, Math.ceil(jarak / (SPOT / 5))));
      const waktu = performance.now();
      for (let i = 0; i < n; i++) {
        titikJejak.push({
          x: dari.x + ((ke.x - dari.x) * i) / n,
          y: dari.y + ((ke.y - dari.y) * i) / n,
          waktu,
        });
      }
      if (titikJejak.length > 150) titikJejak = titikJejak.slice(-150);
    };
    const gerak = (e) => {
      const baru = { x: e.clientX, y: e.clientY };
      if (kursor) tinggalin(kursor, baru);
      kursor = baru;
      minta();
    };
    const lepas = (e) => {
      if (e.type === "pointerup" && e.pointerType === "mouse") return;
      if (kursor) tinggalin(kursor, kursor);
      kursor = null;
      minta();
    };
    const hilang = ["pointerup", "pointercancel"];
    window.addEventListener("pointermove", gerak);
    window.addEventListener("pointerdown", gerak);
    hilang.forEach((n) => window.addEventListener(n, lepas));
    document.documentElement.addEventListener("pointerleave", lepas);

    minta();
    window.addEventListener("scroll", minta, { passive: true });
    window.addEventListener("resize", minta);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", minta);
      window.removeEventListener("resize", minta);
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("pointerdown", gerak);
      hilang.forEach((n) => window.removeEventListener(n, lepas));
      document.documentElement.removeEventListener("pointerleave", lepas);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(tekstur);
      shader.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(program);
    };
  }, [layarZoom]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
