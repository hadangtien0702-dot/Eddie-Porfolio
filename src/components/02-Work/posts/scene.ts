// ─── Cảnh 3D khu Design (WebGL2 thuần, không thư viện) ───
// Khoảng 2.000 ô ảnh, mỗi ô một bài đăng thật, đi qua 6 thế:
//   BAY (từ dưới bay lên) → TƯỜNG (lát kín màn hình) → CẦU (quanh dòng chữ) → HẦM (lao qua) → CHÂN DUNG (ghép ô) → ĐỐM LỬA
// `u` = quãng đã cuộn, đơn vị là chiều cao một màn hình. Mốc nằm ở MOC.
// B ô đầu là ô lớn, có mặt từ đầu. Các ô còn lại chỉ tách ra từ ô lớn khi ghép chân dung.
// Vị trí tính bằng JS mỗi khung rồi gửi lên card đồ hoạ một lần; mảng `D` giữ lại để biết chuột đang trỏ vào ô nào.

import { doan, kep, muot, tron } from "@/lib/gsap";

/** Số tấm trong ảnh ghép: 6 cột x 6 hàng. Số ô lớn phải là bội của SO để mỗi tấm xuất hiện đúng bằng nhau */
const COT = 6, SO = 36;
// Quả cầu xếp theo hàng vĩ tuyến như quả địa cầu nên các ô không đâm vào nhau (xếp xoắn ốc cũ làm góc ô này cắt lẹm ô kia)
const HANG_MAY = [4, 9, 14, 17, 20, 17, 14, 9, 4], HANG_DT = [4, 10, 14, 16, 14, 10, 4];

export const MOC = { phu: [0, 0.85], lui: [0.95, 1.6], ham: [2.15, 2.75], het: 3.1, ghep: [2.95, 3.65], tan: [4.12, 4.62], tong: 4.7 } as const;

const VS = `#version 300 es
layout(location=0) in vec2 q;
layout(location=1) in vec3 iP;
layout(location=2) in vec4 iR;
layout(location=3) in vec4 iU;
layout(location=4) in vec4 iC;
layout(location=5) in vec2 iO;
uniform mat4 vp; uniform vec2 cell; uniform float keo;
out vec2 vq; out vec2 vm; flat out float lop; out vec4 vc; out vec3 vn; out vec3 vw;
void main(){
  vec3 n = normalize(cross(iR.xyz, iU.xyz) + 1e-6);
  float co = length(iR.xyz);
  vec3 p = iP + iR.xyz*q.x + iU.xyz*q.y + n*(iR.w*co*(0.25 - q.x*q.x) );
  p.y += keo * (0.25 - q.x*q.x) * co * iC.x;
  vn = normalize(n + normalize(iR.xyz+1e-6)*(2.0*iR.w*q.x));
  vw = p; vq = q; vm = iO + (vec2(q.x, -q.y)+0.5)*cell; lop = iU.w; vc = iC;
  gl_Position = vp * vec4(p, 1.0);
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vq; in vec2 vm; flat in float lop; in vec4 vc; in vec3 vn; in vec3 vw;
uniform sampler2DArray bai; uniform sampler2D mat; uniform vec3 nen; uniform vec3 cam; uniform vec2 den; uniform float bo; uniform float tb[36];
out vec4 ra;
void main(){
  vec2 a = abs(vq) - (0.5 - vc.w);
  float d = length(max(a, 0.0)) + min(max(a.x, a.y), 0.0) - vc.w;
  float al = clamp(0.5 - d / max(fwidth(d), 1e-5), 0.0, 1.0);
  if (al < 0.02) discard;
  vec2 uv = vec2(gl_FrontFacing ? vq.x : -vq.x, -vq.y) + 0.5;
  vec3 c = texture(bai, vec3(uv, lop)).rgb;
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  vec3 m = texture(mat, vm).rgb;
  // Chia cho độ sáng trung bình của từng tấm: tấm nền đen và tấm nền trắng ghép vào chân dung vẫn đúng sáng tối
  vec3 g = m * (0.70 + 0.30 * clamp(l / max(tb[int(lop + 0.5)], 0.08), 0.0, 2.2)) + (c - l) * 0.08;
  c = mix(c, g, vc.y);
  vec3 n = normalize(gl_FrontFacing ? vn : -vn), v = normalize(cam - vw);
  float mt = max(dot(n, v), 0.0);
  vec3 h = normalize(v + normalize(vec3(den, 0.55)));
  float bong = pow(max(dot(n, h), 0.0), 42.0);
  c *= mix(0.42 + 0.66*mt, 1.0, bo);
  c += bong * 0.34 * (1.0 - bo) + vc.z * 0.12;
  if (!gl_FrontFacing) c *= 0.5;
  c = mix(nen, c, vc.x);
  ra = vec4(c * al, al);
}`;
// Dòng chữ và đốm lửa dùng chung một tấm phẳng
const VS2 = `#version 300 es
layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 p; uniform vec2 s; out vec2 vq;
void main(){ vq = q; gl_Position = vp * vec4(p + vec3(q*s, 0.0), 1.0); }`;
const FS2 = `#version 300 es
precision highp float; in vec2 vq; uniform sampler2D chu; uniform float mo; uniform float kieu; out vec4 ra;
void main(){
  if (kieu < 0.5) { ra = texture(chu, vec2(vq.x+0.5, 0.5-vq.y)) * mo; return; }
  float r = length(vq)*2.0;
  float loi = smoothstep(0.24, 0.0, r), quang = pow(max(1.0 - r, 0.0), 2.6);
  vec3 c = vec3(1.0,0.25,0.0)*quang*1.15 + vec3(1.0,0.78,0.5)*loi;
  float a = clamp(quang*0.95 + loi, 0.0, 1.0);
  ra = vec4(min(c, vec3(1.0)), a) * mo;
}`;

type V3 = [number, number, number];
const bam = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export interface TuyChon { nho: boolean; muc: 0 | 1 | 2; anh: string; mat: string; chu: string; font: string }
export interface Diem { x: number; y: number }

export class CanhBaiDang {
  gl: WebGL2RenderingContext;
  B: number; N: number;
  cot = 1; hang = 1;
  D: Float32Array; O: Float32Array;
  u = 0; aspect = 1.6; H = 10; W = 16;
  camZ = 14;
  yaw = 0; pitch = 0; vYaw = 0; vPitch = 0; keo = 0;
  chuot = { x: 0, y: 0, tx: 0, ty: 0, co: false };
  tro = -1;
  sang: Float32Array;
  san = false; huy = false;
  gio = 0;
  private p1!: WebGLProgram; private p2!: WebGLProgram;
  private L: Record<string, WebGLUniformLocation | null> = {}; private L2: Record<string, WebGLUniformLocation | null> = {};
  private vao!: WebGLVertexArrayObject; private vao2!: WebGLVertexArrayObject;
  private ib!: WebGLBuffer; private ob!: WebGLBuffer; private soChi = 0;
  private tex: WebGLTexture[] = []; private tiChu = 4;
  private vp = new Float32Array(16);
  private a = new Float32Array(16); private b = new Float32Array(16);
  private rai: Float32Array;

  constructor(public cv: HTMLCanvasElement, public o: TuyChon) {
    const gl = cv.getContext("webgl2", { alpha: true, antialias: o.muc === 0, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("khong co webgl2");
    this.gl = gl;
    this.B = o.nho ? 72 : 108;
    this.N = o.nho ? (o.muc ? 720 : 1000) : [2400, 1500, 900][o.muc];
    this.diem = this.tran();
    this.D = new Float32Array(this.N * 15);
    this.O = new Float32Array(this.N * 2);
    this.sang = new Float32Array(this.B);
    // Số ngẫu nhiên cố định, mỗi ô 6 số: lần nào cũng bay giống nhau
    this.rai = new Float32Array(this.N * 6);
    for (let i = 0; i < this.N * 6; i++) this.rai[i] = bam((i / 6) | 0, i % 6);
    this.xepCau();
    this.dung();
  }

  // ── Sức máy: số điểm ảnh phải vẽ. Bắt đầu theo mức đã đoán, vẽ không kịp thì tự giảm dần độ nét ──
  private diem = 2.6e6;
  private tran() { return this.o.nho ? [1.6e6, 0.9e6, 0.45e6][this.o.muc] : [2.6e6, 1.15e6, 0.5e6][this.o.muc]; }
  private cham = 0; private dem = 0; private w0 = 1; private h0 = 1;
  haMuc(m: 0 | 1 | 2) { this.o.muc = m; this.diem = Math.min(this.diem, this.tran()); this.datCo(); }
  /** Gọi mỗi khung hình với khoảng cách thật giữa hai khung (ms) */
  doNhip(ms: number) {
    if (ms > 400) return;
    this.dem++; if (ms > 21) this.cham++;
    if (this.dem < 24) return;
    if (this.cham > 9 && this.diem > 0.32e6) { this.diem = Math.max(0.32e6, this.diem * 0.66); this.datCo(); }
    this.dem = this.cham = 0;
  }
  private datCo() {
    const m = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(m, Math.sqrt(this.diem / Math.max(1, this.w0 * this.h0)));
    const w = Math.round(this.w0 * k), h = Math.round(this.h0 * k);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
  }

  // ── Chỗ của từng ô trên quả cầu: [vĩ độ sin, kinh độ] ──
  private cho = new Float32Array(0);
  /** Chia tấm cho các chỗ sao cho hai bản của cùng một tấm nằm xa nhau nhất có thể */
  private xepCau() {
    const hang = this.o.nho ? HANG_DT : HANG_MAY, n = this.B, moi = n / SO, P: V3[] = [], G: [number, number][] = [];
    const buoc = this.o.nho ? 25 : 20;
    hang.forEach((k, h) => { const v = ((h - (hang.length - 1) / 2) * buoc * Math.PI) / 180; for (let i = 0; i < k; i++) { const g = ((i + (h % 2) * 0.5) / k) * 6.28318 + h * 0.21; G.push([Math.sin(v), g]); P.push([Math.cos(v) * Math.cos(g), Math.sin(v), Math.cos(v) * Math.sin(g)]); } });
    const gan = (a: number, b: number) => P[a][0] * P[b][0] + P[a][1] * P[b][1] + P[a][2] * P[b][2]; // 1 = trùng chỗ, -1 = đối diện
    // Bắt đầu: đi lần lượt, mỗi chỗ một tấm. Rồi đổi chỗ từng cặp, giữ lại lần đổi nào làm các bản trùng xa nhau hơn
    const T = Array.from({ length: n }, (_, i) => i % SO), O2: number[][] = Array.from({ length: SO }, () => []);
    T.forEach((t, i) => O2[t].push(i));
    const xau = (t: number, bo: number, them: number) => { let m = 0; const d = O2[t].filter((x) => x !== bo).concat(them); for (let a = 0; a < d.length; a++) for (let b = a + 1; b < d.length; b++) m += Math.exp(gan(d[a], d[b]) * 5); return m; };
    for (let k = 0; k < 2600; k++) {
      const a = Math.floor(bam(k, 1) * n), b = Math.floor(bam(k, 2) * n), x = T[a], y = T[b];
      if (x === y) continue;
      if (xau(x, a, b) + xau(y, b, a) < xau(x, a, a) + xau(y, b, b)) { O2[x][O2[x].indexOf(a)] = b; O2[y][O2[y].indexOf(b)] = a; T[a] = y; T[b] = x; }
    }
    this.cho = new Float32Array(n * 2);
    const da = new Array(SO).fill(0);
    for (let i = 0; i < n; i++) { const t = this.loai(i), c = O2[t][da[t]++ % moi]; this.cho[i * 2] = G[c][0]; this.cho[i * 2 + 1] = G[c][1]; }
  }

  private dung() {
    const { gl } = this;
    const taoP = (v: string, f: string) => {
      const p = gl.createProgram()!;
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
        const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x);
        if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || "shader");
        gl.attachShader(p, x);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
      return p;
    };
    this.p1 = taoP(VS, FS); this.p2 = taoP(VS2, FS2);
    for (const n of ["vp", "cell", "keo", "bai", "mat", "nen", "cam", "den", "bo", "tb"]) this.L[n] = gl.getUniformLocation(this.p1, n);
    for (const n of ["vp", "p", "s", "chu", "mo", "kieu"]) this.L2[n] = gl.getUniformLocation(this.p2, n);

    // Mỗi ô chia 6 dải theo chiều ngang để uốn cong được
    const d: number[] = [], c: number[] = [], k = 6;
    for (let x = 0; x <= k; x++) d.push(x / k - 0.5, -0.5, x / k - 0.5, 0.5);
    for (let x = 0; x < k; x++) { const i = x * 2; c.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    this.soChi = c.length;
    const buf = (t: number, v: BufferSource | number, use: number) => { const b = gl.createBuffer()!; gl.bindBuffer(t, b); gl.bufferData(t, v as BufferSource, use); return b; };
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao);
    buf(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(c), gl.STATIC_DRAW);
    this.ib = buf(gl.ARRAY_BUFFER, this.D.byteLength, gl.DYNAMIC_DRAW);
    let o = 0;
    for (const [l, n] of [[1, 3], [2, 4], [3, 4], [4, 4]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 60, o); gl.vertexAttribDivisor(l, 1); o += n * 4; }
    this.ob = buf(gl.ARRAY_BUFFER, this.O.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(5, 1);
    this.vao2 = gl.createVertexArray()!; gl.bindVertexArray(this.vao2);
    buf(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private tb = new Float32Array(SO).fill(0.5);
  /** Tải ảnh rồi chép dần lên card đồ hoạ, mỗi khung hình vài tấm để trang không khựng */
  async tai() {
    const { gl, o } = this;
    const lay = async (s: string) => { const i = new Image(); i.src = s; await i.decode(); return i; };
    const [tam, mat] = await Promise.all([lay(o.anh), lay(o.mat), document.fonts.load(`900 200px ${o.font}`, o.chu).catch(() => null)]);
    if (this.huy) return;
    const s = tam.naturalWidth / COT, muc = Math.floor(Math.log2(s)) + 1;
    const t = gl.createTexture()!; this.tex[0] = t;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, muc, gl.RGBA8, s, s, SO);
    const c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d", { willReadFrequently: true })!;
    const mot = document.createElement("canvas"); mot.width = mot.height = 1; const g1 = mot.getContext("2d", { willReadFrequently: true })!;
    for (let i = 0; i < SO; i++) {
      g.drawImage(tam, (i % COT) * s, Math.floor(i / COT) * s, s, s, 0, 0, s, s);
      g1.imageSmoothingQuality = "high"; g1.drawImage(c, 0, 0, 1, 1); const q = g1.getImageData(0, 0, 1, 1).data; this.tb[i] = (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11) / 255;
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, s, s, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
      if (i % 4 === 3) { await new Promise((r) => setTimeout(r, 16)); if (this.huy) return; }
    }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const ani = gl.getExtension("EXT_texture_filter_anisotropic");
    if (ani) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const phang = (i: number, anh: TexImageSource, nhan: boolean) => {
      const x = gl.createTexture()!; this.tex[i] = x; gl.bindTexture(gl.TEXTURE_2D, x);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, nhan);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, anh);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    };
    phang(1, mat, false);
    phang(2, this.veChu(), true);
    this.san = true;
  }

  private veChu() {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, dong = this.o.chu.split("\n"), px = this.o.nho ? 190 : 330;
    const f = `900 ${px}px ${this.o.font}`;
    g.font = f; g.letterSpacing = `${-0.05 * px}px`;
    const w = Math.max(...dong.map((x) => g.measureText(x).width));
    c.width = Math.ceil(w + px * 0.14); c.height = Math.ceil(dong.length * px * 0.86 + px * 0.24);
    g.font = f; g.letterSpacing = `${-0.05 * px}px`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
    dong.forEach((x, i) => g.fillText(x, px * 0.06, px * (0.86 + i * 0.86)));
    this.tiChu = c.width / c.height;
    return c;
  }

  coLai(w: number, h: number) {
    this.w0 = w; this.h0 = h; this.datCo();
    this.aspect = w / h; this.W = this.H * this.aspect;
    // Lưới chân dung: ô vuông, phủ kín màn hình
    this.cot = Math.max(8, Math.floor(Math.sqrt(this.N * this.aspect)));
    this.hang = Math.min(Math.floor(this.N / this.cot), Math.ceil(this.cot / this.aspect));
    this.cot = Math.floor(this.N / this.hang);
    // Tấm chân dung phủ kiểu "cover"
    const at = this.o.nho ? 0.5 : 1.6, sx = Math.min(1, this.aspect / at), sy = Math.min(1, at / this.aspect);
    const { gl } = this;
    for (let i = 0; i < this.N; i++) {
      const j = this.oLuoi(i);
      this.O[i * 2] = (1 - sx) * (this.o.nho ? 0.5 : 0.72) + (j % this.cot) / this.cot * sx;
      this.O[i * 2 + 1] = (1 - sy) * 0.35 + Math.floor(j / this.cot) / this.hang * sy;
    }
    this.oUV = [sx / this.cot, sy / this.hang];
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ob); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.O);
  }
  private oUV: [number, number] = [0.02, 0.02];

  /** Ô lớn rải đều trên lưới chân dung chứ không dồn một góc */
  private oLuoi(i: number) { const t = this.cot * this.hang; return i >= t ? t : (i * this.buoc(t)) % t; }
  private buocNho = [0, 0];
  private buoc(t: number) {
    if (this.buocNho[0] === t) return this.buocNho[1];
    const uoc = (a: number, b: number): number => (b ? uoc(b, a % b) : a);
    let b = Math.floor(t * 0.618); while (uoc(b, t) !== 1) b++;
    this.buocNho = [t, b]; return b;
  }

  // Ghi một thế vào mảng: [0-2] vị trí, [3-5] hướng phải, [6-8] hướng lên, 9 rộng, 10 cong, 11 rõ (0 chìm vào nền), 12 bo góc
  private ghi(a: Float32Array, p: V3, r: V3, u: V3, co: number, cong: number, ro: number, bo: number) {
    a[0] = p[0]; a[1] = p[1]; a[2] = p[2]; a[3] = r[0]; a[4] = r[1]; a[5] = r[2]; a[6] = u[0]; a[7] = u[1]; a[8] = u[2]; a[9] = co; a[10] = cong; a[11] = ro; a[12] = bo;
  }
  private quay(x: number, y: number, z: number): [V3, V3] {
    const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    return [[cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz], [-cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz]];
  }
  /** Quay mặt ô về hướng n, đầu ô luôn hướng lên */
  private huong(n: V3): [V3, V3] {
    const l = Math.hypot(...n) || 1, x = n[0] / l, y = n[1] / l, z = n[2] / l;
    let ux = -y * x, uy = 1 - y * y, uz = -y * z; const k = Math.hypot(ux, uy, uz) || 1; ux /= k; uy /= k; uz /= k;
    return [[uy * z - uz * y, uz * x - ux * z, ux * y - uy * x], [ux, uy, uz]];
  }

  private tuong(i: number, a: Float32Array) {
    // Ba lớp tường chồng nhau; lớp trước lát kín màn hình
    const lop = 3, z = [2.2, -1.5, -5][i % lop], moi = Math.ceil(this.B / lop), j = Math.floor(i / lop);
    const f = (this.camZ - z) / this.camZ, w = this.W * f, h = this.H * f;
    let c = 1; while (Math.floor(moi / (c + 1)) * (w / (c + 1)) >= h * 1.01) c++;
    const co = w / c, r = Math.floor(moi / c), du = j >= c * r; // ô thừa ra ngoài lưới thì nấp phía sau
    this.ghi(a, [((j % c) + 0.5 - c / 2) * co, (r / 2 - 0.5 - (du ? j % r : Math.floor(j / c))) * co, du ? z - 2.5 : z], [1, 0, 0], [0, 1, 0], co * 1.02, 0, i % lop ? 0.8 : 1, 0.002);
  }
  private bay(i: number, a: Float32Array) {
    this.tuong(i, a); const q = this.rai, k = i * 6, d = i % 2 ? 1 : -1;
    const [r, u] = this.quay((q[k] - 0.5) * 5, (q[k + 1] - 0.5) * 6, (q[k + 2] - 0.5) * 4);
    this.ghi(a, [a[0] * 0.55 + d * q[k + 3] * 3, -this.H * (0.95 + q[k + 4] * 0.9) + a[1] * 0.2, a[2] - 6 + q[k + 5] * 13], r, u, a[9] * 0.62, 0.9 * (q[k] - 0.5), 1, 0.05);
  }
  private cau(i: number, a: Float32Array) {
    const y0 = this.cho[i * 2], r0 = Math.sqrt(1 - y0 * y0), g = this.cho[i * 2 + 1] + this.yaw;
    const x = Math.cos(g) * r0; let y = y0, z = Math.sin(g) * r0;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch), y1 = y * cp - z * sp; z = y * sp + z * cp; y = y1;
    const R = Math.min(this.H * (this.o.nho ? 0.28 : 0.405), this.W * 0.43), [r, u] = this.huong([x, y, z]);
    const h = this.sang[i], tx = this.o.nho ? 0 : this.W * 0.2, ty = this.o.nho ? tron(-0.06, -0.03, doan(this.H / this.W, 1.5, 2)) * this.H : -this.H * 0.02;
    this.ghi(a, [tx + x * R * (1 + h * 0.12), ty + y * R * (1 + h * 0.12), z * R * (1 + h * 0.12)], r, u, R * (this.o.nho ? 0.35 : 0.285) * (Math.abs(y0) > 0.95 ? 0.86 : 1) * (1 + h * 0.32), -0.16, 0.62 + 0.38 * kep(z + 0.55), 0.07);
  }
  private hamDay = 0;
  private ham(i: number, a: Float32Array) {
    const vg = this.o.nho ? 7 : 9, vong = Math.floor(i / vg), n = Math.ceil(this.B / vg), kc = 4.4, dai = n * kc;
    const goc = ((i % vg) / vg) * 6.2832 + vong * 0.33 + this.gio * 0.05;
    const z = this.camZ + 4 - ((vong * kc - this.hamDay * kc + (i % vg) * 0.31) % dai + dai) % dai;
    const R = this.o.nho ? 4.2 : 6.2, x = Math.cos(goc) * R, y = Math.sin(goc) * R * (this.o.nho ? 1.35 : 0.82);
    const [r, u] = this.huong([-x * 0.9, -y * 0.9, R * 0.62]);
    this.ghi(a, [x, y, z], r, u, this.o.nho ? 2.7 : 3.4, 0.22, kep(1 - (this.camZ - z) / (dai * 0.86)) * 0.98 + 0.02, 0.05);
  }
  private chanDung(i: number, a: Float32Array) {
    const j = this.oLuoi(i), t = this.cot * this.hang;
    const w = this.W / this.cot, h = this.H / this.hang, c = j % this.cot, d = Math.floor(j / this.cot);
    const x = (c + 0.5) * w - this.W / 2, y = this.H / 2 - (d + 0.5) * h;
    this.ghi(a, [x, y, 0], [1, 0, 0], [0, 1, 0], j >= t ? 0 : Math.max(w, h) * 0.985, 0, 1, 0.03);
    // Ô gần chuột nổi lên và nghiêng theo
    const dx = x - this.chuot.x * this.W / 2, dy = y - this.chuot.y * this.H / 2, k = Math.exp(-(dx * dx + dy * dy) / 1.5) * this.noi;
    // Sóng nhẹ chạy qua tấm tranh
    a[2] = k * 2.1 + Math.sin(x * 0.55 + y * 0.4 - this.gio * 1.1) * 0.07;
    if (k > 0.01) { const [r, u] = this.quay(dy * k * 0.8, -dx * k * 0.8, 0); a.set(r, 3); a.set(u, 6); a[9] *= 1 + k * 0.35; }
  }
  private noi = 0;
  /** Chỗ đốm lửa: hút về giữa tranh rồi rơi xuống đúng chỗ A.I Flow bắt đầu */
  lua(u: number): { p: V3; mo: number; co: number } {
    const t = doan(u, MOC.tan[0], MOC.tan[1]), r = doan(u, MOC.tan[1] - 0.12, MOC.tong), e = r * r;
    const x0 = this.o.nho ? 0 : this.W * 0.13, x1 = this.o.nho ? -this.W * 0.3 : -this.W * 0.385;
    return { p: [tron(x0, x1, muot(r)), tron(this.H * 0.08, -this.H * 0.56, e), 0.6], mo: doan(t, 0.18, 0.55), co: 1 + Math.sin(this.gio * 9) * 0.04 };
  }

  ve(u: number, dt: number) {
    const { gl, a, b, D, B, N, rai: q } = this;
    if (!this.san) return;
    this.u = u; this.gio += dt;
    const m = this.chuot, em = 1 - Math.exp(-dt * 7);
    m.x += (m.tx - m.x) * em; m.y += (m.ty - m.y) * em;
    this.noi += ((m.co && u > MOC.ghep[1] - 0.1 && u < MOC.tan[0] + 0.05 ? 1 : 0) - this.noi) * em;
    // Quả cầu tự xoay, cuộn nhanh thì xoay nhanh
    const nhanh = doan(u, MOC.lui[0], MOC.lui[1]);
    this.yaw += dt * (0.16 + (1 - nhanh) * 1.6) + this.vYaw * dt; this.pitch += this.vPitch * dt;
    this.vYaw *= Math.exp(-dt * 2.4); this.vPitch *= Math.exp(-dt * 2.4);
    this.pitch += (0.16 - this.pitch) * (1 - Math.exp(-dt * 0.9));
    this.keo += (0 - this.keo) * (1 - Math.exp(-dt * 6));
    const th = Math.max(0, u - MOC.ham[0]); this.hamDay = th * 9.5 + th * th * 3 + this.gio * 0.25;
    for (let i = 0; i < B; i++) this.sang[i] += ((i === this.tro ? 1 : 0) - this.sang[i]) * em;

    const [s, t, chong] =
      u < MOC.lui[0] ? [0, doan(u, MOC.phu[0], MOC.phu[1]), 0.5] :
      u < MOC.ham[0] ? [1, doan(u, MOC.lui[0], MOC.lui[1]), 0.42] :
      u < MOC.ghep[0] ? [2, doan(u, MOC.ham[0], MOC.ham[1]), 0.35] :
      u < MOC.tan[0] ? [3, doan(u, MOC.ghep[0], MOC.ghep[1]), 0.55] : [4, doan(u, MOC.tan[0], MOC.tan[1]), 0.5];
    const f = [this.bay, this.tuong, this.cau, this.ham, this.chanDung];
    const het = s < 3 ? B : Math.min(N, this.cot * this.hang), L = this.lua(u);
    let n = 0;
    for (let i = 0; i < het; i++) {
      const k = i * 6;
      // Thứ tự khởi hành của từng ô
      let tre = q[k + 5];
      const cha = i < B ? i : i % B;
      if (s === 4) this.chanDung(i, a); else f[s].call(this, cha, a);
      if (s < 4) f[s + 1].call(this, i, b);
      if (s === 0) tre = kep(0.5 - b[1] / this.H) * -0.75 + 0.75 + q[k + 5] * 0.25;
      else if (s === 3) tre = kep(0.5 + b[0] / this.W) * 0.45 + q[k + 5] * 0.4 + (i < B ? 0 : 0.15);
      else if (s === 4) { const dx = a[0] - L.p[0], dy = a[1] - L.p[1]; tre = 1 - kep(Math.hypot(dx, dy) / (this.W * 0.75)) * 0.8 - q[k + 5] * 0.2; }
      const e0 = doan(t, tre * chong, 1 - chong + tre * chong), e = s === 0 ? 1 - Math.pow(1 - e0, 3) : muot(e0), j = n * 15;
      let tint = 0;
      if (s === 4) {
        // Hút về đốm lửa theo đường xoáy
        const ee = Math.pow(e0, 2.4), dx = a[0] - L.p[0], dy = a[1] - L.p[1], g = ee * 2.6, c = Math.cos(g), d = Math.sin(g), z = 1 - ee;
        D[j] = L.p[0] + (dx * c - dy * d) * z; D[j + 1] = L.p[1] + (dx * d + dy * c) * z; D[j + 2] = a[2] + Math.sin(e0 * 3.1416) * (1.5 + q[k] * 4);
        const [r, uu] = this.quay(ee * (q[k + 1] - 0.5) * 14, ee * (q[k + 2] - 0.5) * 14, g);
        const co = a[9] * (1 - ee * 0.92); for (let x = 0; x < 3; x++) { D[j + 3 + x] = r[x] * co; D[j + 7 + x] = uu[x] * co; }
        D[j + 6] = 0; D[j + 11] = 1; D[j + 13] = ee * 5; D[j + 14] = a[12]; tint = 1;
        if (ee > 0.995) continue;
      } else {
        const cong = Math.sin(e * Math.PI);
        for (let x = 0; x < 3; x++) D[j + x] = tron(a[x], b[x], e);
        if (s === 1) D[j + 2] += cong * (q[k] - 0.35) * 5;
        if (s === 3) { D[j + 2] = tron(Math.min(a[2], 9), b[2], e) + cong * (1 + q[k] * 5); D[j] += cong * (q[k + 1] - 0.5) * 5; D[j + 1] += cong * (q[k + 2] - 0.5) * 4; }
        let rx = tron(a[3], b[3], e), ry = tron(a[4], b[4], e), rz = tron(a[5], b[5], e), l = Math.hypot(rx, ry, rz);
        if (l < 0.05) { rx = 0.05; l = 0.05; } rx /= l; ry /= l; rz /= l;
        let ux = tron(a[6], b[6], e), uy = tron(a[7], b[7], e), uz = tron(a[8], b[8], e); const d = ux * rx + uy * ry + uz * rz;
        ux -= d * rx; uy -= d * ry; uz -= d * rz; l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        // Ô con chỉ nở ra khi đã rời ô mẹ
        let co = tron(a[9], b[9], s === 3 ? Math.sqrt(e) : e); if (i >= B) co = b[9] * kep(e * 3);
        if (co <= 0.0005) continue;
        D[j + 3] = rx * co; D[j + 4] = ry * co; D[j + 5] = rz * co; D[j + 6] = tron(a[10], b[10], e) + (s === 0 ? cong * 0.5 * (q[k] - 0.5) : 0);
        D[j + 7] = ux * co; D[j + 8] = uy * co; D[j + 9] = uz * co; D[j + 11] = tron(a[11], b[11], e); D[j + 14] = tron(a[12], b[12], e);
        if (s === 3) tint = doan(e, 0.35, 0.95);
        D[j + 13] = i < B && (s === 1 || s === 2) ? this.sang[i] : 0;
      }
      D[j + 10] = this.loai(i); D[j + 12] = tint;
      this.idx[n] = i; n++;
    }
    this.so = n;

    // Vị trí chân dung theo ô gốc: khi có ô bị bỏ qua thì chép lại cho khớp
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ob);
    if (s >= 3 && n) { for (let i = 0; i < n; i++) { this.O2[i * 2] = this.O[this.idx[i] * 2]; this.O2[i * 2 + 1] = this.O[this.idx[i] * 2 + 1]; } gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.O2, 0, n * 2); }

    // Máy quay: nghiêng nhẹ theo chuột
    const nghieng = (s === 0 ? 0 : 1) * (1 - doan(u, MOC.ghep[0], MOC.ghep[1]) * 0.55), ex = m.x * 1.1 * nghieng, ey = m.y * 0.8 * nghieng;
    this.chieu(ex, ey);
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.p1); gl.bindVertexArray(this.vao);
    // length 0 nghĩa là "tới hết mảng", nên không còn ô nào thì đừng gửi
    if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, n * 15); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex[0]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex[1]);
    gl.uniform1i(this.L.bai, 0); gl.uniform1i(this.L.mat, 1); gl.uniform1fv(this.L.tb, this.tb);
    gl.uniformMatrix4fv(this.L.vp, false, this.vp); gl.uniform2f(this.L.cell, this.oUV[0], this.oUV[1]);
    gl.uniform1f(this.L.keo, this.keo); gl.uniform3f(this.L.nen, 0.031, 0.024, 0.022);
    gl.uniform3f(this.L.cam, ex, ey, this.camZ); gl.uniform2f(this.L.den, m.x * 0.9 + 0.25, m.y * 0.9 + 0.5);
    gl.uniform1f(this.L.bo, s === 0 ? doan(u, 0.3, 0.85) : s === 1 ? 1 - doan(t, 0, 0.6) : s === 2 ? doan(t, 0.3, 1) * 0.55 : s === 3 ? 0.55 + 0.45 * doan(t, 0.4, 1) : s === 4 ? 1 : 0);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.BLEND);
    if (n) gl.drawElementsInstanced(gl.TRIANGLES, this.soChi, gl.UNSIGNED_SHORT, 0, n);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.depthMask(false);

    gl.useProgram(this.p2); gl.bindVertexArray(this.vao2); gl.uniformMatrix4fv(this.L2.vp, false, this.vp); gl.uniform1i(this.L2.chu, 1);
    // Dòng chữ nằm giữa quả cầu: ô phía trước che chữ, chữ che ô phía sau. Rồi bay qua mặt người xem
    const hien = doan(u, MOC.lui[0] + 0.12, MOC.lui[0] + 0.3) * (1 - doan(u, MOC.ham[0] + 0.12, MOC.ham[0] + 0.34));
    if (hien > 0) {
      gl.bindTexture(gl.TEXTURE_2D, this.tex[2]);
      const w = this.o.nho ? Math.min(this.W * 0.94, this.H * 0.52) : Math.min(this.W * 0.47, this.H * 0.68 * this.tiChu), x = Math.pow(doan(u, MOC.ham[0], MOC.ham[0] + 0.36), 2);
      gl.uniform3f(this.L2.p, this.o.nho ? 0 : -this.W * 0.47 + w / 2, this.o.nho ? this.H * 0.29 : this.H * 0.07, x * 11); gl.uniform2f(this.L2.s, w, w / this.tiChu); gl.uniform1f(this.L2.mo, hien); gl.uniform1f(this.L2.kieu, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (s === 4 && L.mo > 0) {
      const no = this.H * (0.34 + 0.75 * Math.sin(doan(t, 0.55, 1) * Math.PI)) * L.co;
      gl.disable(gl.DEPTH_TEST);
      gl.uniform3f(this.L2.p, ...L.p); gl.uniform2f(this.L2.s, no, no); gl.uniform1f(this.L2.mo, L.mo); gl.uniform1f(this.L2.kieu, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST);
    }
    gl.depthMask(true); gl.bindVertexArray(null);
  }
  so = 0;
  /** Ô thứ i mang tấm nào. Lớp tường trước (i chia hết cho 3) có đủ mỗi tấm đúng một lần; hai lớp sau lệch đi 12 và 24 tấm */
  loai(i: number) { const k = i % this.B; return (Math.floor(k / 3) + (k % 3) * 12) % SO; }
  private idx = new Uint16Array(4096);
  private O2 = new Float32Array(8192);

  private chieu(ex: number, ey: number) {
    // Phối cảnh x nhìn từ (ex, ey, camZ) về gốc
    const f = this.camZ / (this.H / 2), n = 0.4, x = 90, z = Math.hypot(ex, ey, this.camZ);
    const zx = ex / z, zy = ey / z, zz = this.camZ / z; let ax = zz, az = -zx; const l = Math.hypot(ax, az); ax /= l; az /= l;
    const bx = zy * az, by = zz * ax - zx * az, bz = -zy * ax, p = [f / this.aspect, f, (x + n) / (n - x), (2 * x * n) / (n - x)];
    this.V = [ax, 0, az, bx, by, bz, zx, zy, zz, ex, ey, this.camZ];
    const t = [-(ax * ex + az * this.camZ), -(bx * ex + by * ey + bz * this.camZ), -(zx * ex + zy * ey + zz * this.camZ)];
    this.vp.set([ax * p[0], bx * p[1], zx * p[2], -zx, 0, by * p[1], zy * p[2], -zy, az * p[0], bz * p[1], zz * p[2], -zz, t[0] * p[0], t[1] * p[1], t[2] * p[2] + p[3], -t[2]]);
  }
  private V: number[] = [];

  /** Ô nào nằm dưới con trỏ (x, y từ -1 tới 1). Chỉ ô lớn, mặt đang hướng ra ngoài */
  tim(x: number, y: number) {
    const v = this.V, D = this.D; if (!v.length || !this.san) return -1;
    const k = this.H / 2 / this.camZ, dx = x * k * this.aspect, dy = y * k;
    const r: V3 = [v[0] * dx + v[3] * dy - v[6], v[4] * dy - v[7], v[2] * dx + v[5] * dy - v[8]];
    let gan = 1e9, ai = -1;
    for (let i = 0; i < Math.min(this.so, this.B); i++) {
      const j = i * 15, a = [D[j + 3], D[j + 4], D[j + 5]], b = [D[j + 7], D[j + 8], D[j + 9]];
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], m = n[0] * r[0] + n[1] * r[1] + n[2] * r[2];
      if (m >= -1e-6) continue;
      const o = [D[j] - v[9], D[j + 1] - v[10], D[j + 2] - v[11]], t = (n[0] * o[0] + n[1] * o[1] + n[2] * o[2]) / m;
      if (t <= 0 || t > gan) continue;
      const p = [r[0] * t - o[0], r[1] * t - o[1], r[2] * t - o[2]], c = a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
      if (Math.abs(p[0] * a[0] + p[1] * a[1] + p[2] * a[2]) < c / 2 && Math.abs(p[0] * b[0] + p[1] * b[1] + p[2] * b[2]) < c / 2) { gan = t; ai = this.idx[i]; }
    }
    return ai;
  }
  /** Khung của một ô trên màn hình, để ảnh lớn bung ra từ đúng chỗ đó */
  khung(ai: number, w: number, h: number) {
    let i = 0; while (i < this.so && this.idx[i] !== ai) i++;
    const D = this.D, m = this.vp, j = i * 15, x: number[] = [], y: number[] = [];
    for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
      const p = [0, 1, 2].map((k) => D[j + k] + D[j + 3 + k] * a + D[j + 7 + k] * b), c = [0, 1, 3].map((k) => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]);
      x.push((c[0] / c[2] + 1) / 2 * w); y.push((1 - c[1] / c[2]) / 2 * h);
    }
    const l = Math.min(...x), t = Math.min(...y); return { left: l, top: t, width: Math.max(...x) - l, height: Math.max(...y) - t };
  }

  xoa() {
    this.huy = true; const { gl } = this;
    this.tex.forEach((t) => gl.deleteTexture(t)); gl.deleteProgram(this.p1); gl.deleteProgram(this.p2);
    gl.deleteVertexArray(this.vao); gl.deleteVertexArray(this.vao2); gl.deleteBuffer(this.ib); gl.deleteBuffer(this.ob);
  }
}
