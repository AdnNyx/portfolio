"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
const WARNA = [1, 1, 1]; // warna kotak (RGB 0-1), samakan dengan second3
const KUAT = 4; // geseran riak (px)
const DURASI = 10; // umur riak (detik)
const JARAK = 45; // jarak kursor antar riak (px)

// [kolom, baris] di grid 6x5

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision mediump float;
uniform float tinggi, dpr;
uniform vec4 kotak[8];
uniform float muncul[8];
uniform vec3 tetes[8], warna;

void main() {
  vec2 p = vec2(gl_FragCoord.x, tinggi - gl_FragCoord.y) / dpr;
  vec2 q = p;
  float cahaya = 0.0;
  for (int i = 0; i < 8; i++) {
    float t = tetes[i].z;
    if (t < 0.0 || t > ${DURASI.toFixed(2)}) continue;
    vec2 v = p - tetes[i].xy;
    float d = length(v);
    float s = d - t * 220.0;
    float g = sin(s * 0.11) * exp(-s * s / 1400.0) * (1.0 - t / ${DURASI.toFixed(2)});
    q += v / max(d, 1.0) * g * ${KUAT.toFixed(1)};
    cahaya += g;
  }
  float a = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 j = kotak[i].zw - abs(q - kotak[i].xy) + 1.0;
    a = max(a, clamp(min(j.x, j.y), 0.0, 1.0) * muncul[i]);
  }
  float kilau = max(cahaya, 0.0) * 0.12;
  vec3 isi = warna * (1.0 - abs(cahaya) * 0.18) * a;
  gl_FragColor = vec4(isi + warna * kilau * (1.0 - a), a + kilau * (1.0 - a));
}`;

export default function LatarRiak({ siap, mulai = 0.2, jeda = 0.1, KOTAK }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl");
    if (!gl) return;
    const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const lokasi = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(lokasi);
    gl.vertexAttribPointer(lokasi, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const U = {
      tinggi: u("tinggi"),
      dpr: u("dpr"),
      warna: u("warna"),
      kotak: u("kotak[0]"),
      muncul: u("muncul[0]"),
      tetes: u("tetes[0]"),
    };

    const awal = performance.now();
    let tetes = [];
    let frame = 0;

    const gambar = () => {
      frame = 0;
      const kini = performance.now();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (
        canvas.width !== Math.round(W * dpr) ||
        canvas.height !== Math.round(H * dpr)
      ) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }

      // animasi intro
      let intro = false;
      const kotak = [];
      const muncul = KOTAK.map(([kolom, baris], i) => {
        const x = diam
          ? 1
          : siap
            ? Math.max(
                0,
                Math.min(1, ((kini - awal) / 1000 - mulai - i * jeda) / 0.5),
              )
            : 0;
        if (siap && x < 1) intro = true;
        const e = 1 - (1 - x) ** 3;
        const skala = 0.6 + 0.4 * e;
        kotak.push(
          ((kolom - 0.5) * W) / 6,
          ((baris - 0.5) * H) / 5,
          (W / 12) * skala,
          (H / 10) * skala,
        );
        return e;
      });

      tetes = tetes.filter((t) => kini - t.lahir < DURASI * 1000);
      const data = new Float32Array(24).fill(-1);
      tetes.forEach((t, i) =>
        data.set([t.x, t.y, (kini - t.lahir) / 1000], i * 3),
      );

      gl.uniform1f(U.tinggi, canvas.height);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform3fv(U.warna, WARNA);
      gl.uniform4fv(U.kotak, kotak);
      gl.uniform1fv(U.muncul, muncul);
      gl.uniform3fv(U.tetes, data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (intro || tetes.length) jalan();
    };
    const jalan = () => {
      if (!frame) frame = requestAnimationFrame(gambar);
    };

    let lama = null;
    const gerak = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (diam || y < 0 || y > r.height) return;
      if (lama && Math.hypot(x - lama.x, y - lama.y) < JARAK) return;
      lama = { x, y };
      tetes = [...tetes.slice(-7), { x, y, lahir: performance.now() }];
      jalan();
    };

    const ukuran = new ResizeObserver(jalan);
    ukuran.observe(canvas);
    window.addEventListener("pointermove", gerak);
    jalan();

    return () => {
      cancelAnimationFrame(frame);
      ukuran.disconnect();
      window.removeEventListener("pointermove", gerak);
      gl.deleteProgram(prog);
    };
  }, [siap, mulai, jeda]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}
