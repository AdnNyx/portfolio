// ===== ATUR DI SINI =====
const DURASI = 1.6; // detik
const KUAT = 0.025; // besar gelombang
const RAPAT = 45.0; // makin besar makin rapat

const VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = vec2(p.x + 1.0, 1.0 - p.y) / 2.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D a, b;
uniform vec2 sa, sb;
uniform float t;
void main() {
  vec2 p = uv - 0.5;
  float d = length(p);
  float s = d - t * 0.7;
  float g = sin(s * ${RAPAT.toFixed(1)}) * exp(-s * s * 90.0)
          * (1.0 - smoothstep(0.4, ${DURASI.toFixed(1)}, t));
  vec2 q = uv + p / max(d, 0.001) * g * ${KUAT};
  vec4 bawah = texture2D(a, (q - 0.5) * sa + 0.5);
  vec4 atas = texture2D(b, (q - 0.5) * sb + 0.5);
  gl_FragColor = atas + bawah * (1.0 - atas.a);
  gl_FragColor.rgb += g * 0.08 * gl_FragColor.a;
}`;

let alat;
let frame;

function siapkan() {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 w-full h-full pointer-events-none";
  const gl = canvas.getContext("webgl");
  if (!gl) return null;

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
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const tekstur = [0, 1].map((i) => {
    const tx = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return tx;
  });
  const u = (nama) => gl.getUniformLocation(prog, nama);
  gl.uniform1i(u("a"), 0);
  gl.uniform1i(u("b"), 1);

  return { canvas, gl, tekstur, t: u("t"), skala: [u("sa"), u("sb")] };
}

export function riak(kartu) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const gambar = [...kartu.querySelectorAll("img")];
  if (gambar.some((img) => !img.complete || !img.naturalWidth)) return;

  alat ??= siapkan();
  if (!alat) return;
  const { canvas, gl, tekstur, t, skala } = alat;

  cancelAnimationFrame(frame);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = kartu.clientWidth * dpr;
  canvas.height = kartu.clientHeight * dpr;
  gl.viewport(0, 0, canvas.width, canvas.height);

  const kotak = kartu.clientWidth / kartu.clientHeight;
  [0, 1].forEach((i) => {
    const img = gambar[i];
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tekstur[i]);

    if (!img) {
      // lapisan kedua diisi 1 piksel transparan
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(4),
      );
      return;
    }

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    const r = img.naturalWidth / img.naturalHeight;
    gl.uniform2f(skala[i], Math.min(1, kotak / r), Math.min(1, r / kotak));
  });

  const mulai = performance.now();
  const animasi = () => {
    const detik = (performance.now() - mulai) / 1000;
    if (detik > DURASI) return canvas.remove();
    gl.uniform1f(t, detik);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(animasi);
  };
  animasi();
  kartu.appendChild(canvas);
}
