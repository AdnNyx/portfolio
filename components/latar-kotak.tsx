"use client";

import { useEffect, useRef } from "react";

// ===== ATUR DI SINI =====
// baris & kolom di grid 6x5, x & y = arah gerak (dalam jumlah kotak)
// x negatif = ke kiri, x positif = ke kanan, y negatif = ke atas
const KOTAK = [
  { baris: 2, kolom: 3, x: 0, y: -2 }, // ke kiri
  { baris: 3, kolom: 6, x: -2, y: 0 }, // ke atas
  { baris: 4, kolom: 1, x: 2, y: 0 }, // ke kanan
  { baris: 4, kolom: 4, x: 0, y: 2.5 }, // ke atas
];
const WARNA = [1, 1, 1]; // RGB 0-1, samain sama second3
const AREA_BLUR = 0.45; // sama kayak selected work
const BLUR_DIAM = 18; // 0 = blur cuma pas scroll
const BLUR_MAX = 70;

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec4 kotak[${KOTAK.length}]; // x, y, lebar, tinggi (px)
uniform vec2 layar;
uniform float dpr, blur;

void main() {
  vec2 px = vec2(gl_FragCoord.x / dpr, layar.y - gl_FragCoord.y / dpr);
  float tepi = abs(px.x / layar.x * 2.0 - 1.0);
  float j = max(smoothstep(${(1 - AREA_BLUR).toFixed(2)}, 1.0, tepi) * blur, 0.5);

  float a = 0.0;
  for (int i = 0; i < ${KOTAK.length}; i++) {
    vec4 k = kotak[i];
    // blur horizontal: seberapa banyak rentang blur yang kena kotak
    float ax = clamp((min(px.x + j, k.x + k.z) - max(px.x - j, k.x)) / (2.0 * j), 0.0, 1.0);
    float ay = clamp(min(px.y - k.y, k.y + k.w - px.y) + 0.5, 0.0, 1.0);
    a = max(a, ax * ay);
  }
  gl_FragColor = vec4(vec3(${WARNA.map((n) => n.toFixed(3)).join(", ")}) * a, a);
}`;

export default function LatarKotak() {
  const canvasRef = useRef(null);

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

    // satu segitiga besar yang nutup seluruh canvas
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const lokasi = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(lokasi);
    gl.vertexAttribPointer(lokasi, 2, gl.FLOAT, false, 0, 0);

    const uKotak = gl.getUniformLocation(prog, "kotak");
    const uLayar = gl.getUniformLocation(prog, "layar");
    const uDpr = gl.getUniformLocation(prog, "dpr");
    const uBlur = gl.getUniformLocation(prog, "blur");

    const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const data = new Float32Array(KOTAK.length * 4);
    let halus = window.scrollY;
    let frame;

    const animasi = () => {
      frame = requestAnimationFrame(animasi);
      const rect = canvas.getBoundingClientRect();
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
        BLUR_DIAM + Math.abs(window.scrollY - halus) * 0.5,
      );
      halus += (window.scrollY - halus) * 0.1;

      // -1 = section baru muncul, 0 = di tengah, 1 = udah lewat
      const atas = rect.top + window.scrollY - halus;
      const p = diam
        ? 0
        : ((window.innerHeight - atas) / (window.innerHeight + H)) * 2 - 1;

      // grid dilebihin 40px tiap sisi (kayak -inset-10)
      const lebar = (W + 80) / 6;
      const tinggi = (H + 80) / 5;
      KOTAK.forEach((k, i) => {
        data[i * 4] = -40 + (k.kolom - 1 + k.x * p) * lebar;
        data[i * 4 + 1] = -40 + (k.baris - 1 + k.y * p) * tinggi;
        data[i * 4 + 2] = lebar;
        data[i * 4 + 3] = tinggi;
      });

      gl.uniform4fv(uKotak, data);
      gl.uniform2f(uLayar, W, H);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uBlur, blur);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    frame = requestAnimationFrame(animasi);
    return () => {
      cancelAnimationFrame(frame);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
