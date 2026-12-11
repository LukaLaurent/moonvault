MV.Pu3 = (cv, id) => {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const A = MV.PuArt, th = A.TH[id], PU = MM.PU, TEX = 512;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const lookAt = (e, t, u) => { const z = norm(e.map((v, i) => v - t[i])), x = norm(cross(u, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
  const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
  const ortho = (l, r, b, t, n, f) => new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
  const EYE = [0, 700, 1270], AT = [0, 22, 268];
  const V = mul(persp(0.64, 640 / 720, 300, 2600), lookAt(EYE, AT, [0, 1, 0]));
  const LD = norm([-0.38, 1, 0.42]);
  const LV = mul(ortho(-430, 430, -430, 430, 10, 1600), lookAt(LD.map((v, i) => v * 800 + [0, 0, 250][i]), [0, 0, 250], [0, 1, 0]));
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const ATT = 'layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 u; layout(location=3) in mat4 m; layout(location=7) in vec4 col; layout(location=8) in vec2 ex;\n';
  const main = prog(HEAD + ATT + `uniform mat4 V, L; out vec3 N, W; out vec2 U; out vec4 C; flat out vec2 X; out vec4 S;
    void main(){ vec4 w = m * vec4(p, 1.); W = w.xyz; N = mat3(normalize(m[0].xyz), normalize(m[1].xyz), normalize(m[2].xyz)) * (n / vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz))); U = u; C = col; X = ex; S = L * w; S.xyz = S.xyz * .5 + .5; gl_Position = V * w; }`,
  HEAD + `precision highp sampler2DShadow; precision highp sampler2DArray; uniform sampler2DArray T; uniform sampler2DShadow D; uniform vec3 E, Li; in vec3 N, W; in vec2 U; in vec4 C; flat in vec2 X; in vec4 S; out vec4 o;
    void main(){
      vec3 n = normalize(N), v = normalize(E - W), h = normalize(Li + v), base = C.rgb; float edge = 1.;
      if (U.x < -.5) { edge = .72 + .28 * smoothstep(-.2, .4, sin(U.x * 170.)); base *= edge; }
      else { vec4 t = texture(T, vec3(U, X.x)); base *= t.rgb; }
      float sd = 0.; vec2 px = vec2(1. / 1536.);
      for (int i = 0; i < 4; i++) sd += texture(D, vec3(S.xy + px * vec2(float(i % 2) - .5, float(i / 2) - .5) * 1.6, S.z - .0022));
      sd *= .25;
      float dl = max(dot(n, Li), 0.), m = C.a, sky = n.y * .5 + .5;
      vec3 amb = mix(vec3(.20, .16, .26), vec3(.62, .60, .66), sky);
      vec3 r = reflect(-v, n);
      float env = smoothstep(-.35, .95, r.y) * .75 + .55 * pow(max(0., 1. - abs(r.z + .15) * 2.4), 2.) + .25 * pow(max(0., sin(r.x * 5. + 1.)), 3.);
      float sp = pow(max(dot(n, h), 0.), mix(24., 70., m)) * dl;
      vec3 c = base * (amb * mix(.75, .45, m) + dl * sd * mix(.8, .55, m)) + base * env * m * (.35 + .4 * sd) + vec3(1., .96, .85) * sp * sd * mix(.25, .85, m) + base * X.y;
      float ao = clamp(.62 + (W.y + 4.) * .012, .45, 1.); if (W.y < -2.) ao = clamp(.95 + W.y * .0038, .3, 1.);
      c *= mix(ao, 1., min(1., X.y)); o = vec4(c, 1.); }`);
  const dep = prog(HEAD + ATT + 'uniform mat4 L; void main(){ gl_Position = L * m * vec4(p, 1.); }', HEAD + 'void main(){}');

  const geo = {};
  const mesh = (name, P, Nn, Uu, I) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [[P, 3], [Nn, 3], [Uu, 2]].forEach(([d, s], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 0, 0); });
    const eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 88, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
    gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, 88, 64); gl.vertexAttribDivisor(7, 1);
    gl.enableVertexAttribArray(8); gl.vertexAttribPointer(8, 2, gl.FLOAT, false, 88, 80); gl.vertexAttribDivisor(8, 1);
    gl.bindVertexArray(null);
    geo[name] = { vao, ib, n: I.length, buf: new Float32Array(22 * 64), c: 0 };
  };
  const lathe = (name, prof, seg) => {
    const P = [], Nn = [], Uu = [], I = [];
    prof.forEach(([r, y, nr, ny, cap]) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push(c * r, y, s * r); Nn.push(c * nr, ny, s * nr); if (cap) Uu.push(c * r * .5 + .5, s * r * .5 + .5); else Uu.push(-1 - i / seg, 0); } });
    for (let k = 0; k < prof.length - 1; k++) { if (prof[k][5]) continue; for (let i = 0; i < seg; i++) { const a = k * (seg + 1) + i, b = a + seg + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    mesh(name, P, Nn, Uu, I);
  };
  lathe('disc', [[0.001, 1, 0, 1, 1], [.9, 1, 0, 1, 1], [.9, 1, .2, .98, 1], [1, .84, .9, .44, 1, 1], [1, .84, 1, .15, 0], [1, .14, 1, -.15, 0], [.94, 0, .7, -.7, 0]], 30);
  { const P = [], N = [], U = [], I = [], a = 22, b = 14; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const f = j / b * Math.PI, q = i / a * Math.PI * 2, x = Math.sin(f) * Math.cos(q), y = Math.cos(f), z = Math.sin(f) * Math.sin(q); P.push(x, y, z); N.push(x, y, z); U.push(i / a, j / b); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i, r = q + a + 1; I.push(q, q + 1, r, q + 1, r + 1, r); } mesh('ball', P, N, U, I); }
  { const P = [], N = [], U = [], I = []; [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]].forEach(n => { const u = n[1] ? [1, 0, 0] : [0, 1, 0], s = cross(u, n), up = n[1] ? [0, 0, -n[1]] : [0, 1, 0], rt = n[1] ? [1, 0, 0] : cross(up, n), k = P.length / 3; void s; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { P.push(...[0, 1, 2].map(i => (n[i] + rt[i] * a + up[i] * b) * .5)); N.push(...n); U.push((a + 1) / 2, (1 - b) / 2); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }); mesh('box', P, N, U, I); }
  { const P = [], N = [], U = [], I = [], tri = (a, b, c) => { const n = norm(cross(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i]))), m = a.map((v, i) => v + b[i] + c[i]), f = dot(n, m) < 0 ? -1 : 1, k = P.length / 3; for (const q of [a, b, c]) { P.push(...q); N.push(...n.map(v => v * f)); U.push(.5, .5); } I.push(k, k + 1, k + 2); }, ring = (r, y, o) => Array.from({ length: 8 }, (_, i) => { const a = (i + o) * Math.PI / 4; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), A1 = ring(.62, 1, 0), B1 = ring(1, .55, .5), C1 = [0, -.9, 0]; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; tri([0, 1, 0], A1[i], A1[j]); tri(A1[i], B1[i], A1[j]); tri(A1[j], B1[i], B1[j]); tri(B1[i], C1, B1[j]); } mesh('gem', P, N, U, I); }

  const LAY = ['white', 'c', 's', 'g2', 'g3', 'g5', 'g10', 'g25', 'x2', 'x3', 'x5', 't', 'chest', 'k', 'm', 'wall', 'shelf', 'deck'], lay = n => LAY.indexOf(n);
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, TEX, TEX, LAY.length);
  const pen = document.createElement('canvas'); pen.width = pen.height = TEX;
  const x = pen.getContext('2d', { willReadFrequently: true });
  const word = (s, size, fill, stroke, max = 440) => { x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `900 ${size}px ${A.F}`; size -= 4; } while (size > 20 && x.measureText(s).width > max); if (stroke) { x.lineWidth = size * .22; x.lineJoin = 'round'; x.strokeStyle = stroke; x.strokeText(s, 0, 0); } x.fillStyle = fill; x.fillText(s, 0, 0); };
  const ringed = (line, dark, inner) => { x.fillStyle = '#fff'; x.fillRect(-256, -256, 512, 512); for (const [r, w] of [[206, 14], [180, 5]]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.lineWidth = w; x.strokeStyle = line; x.stroke(); } x.fillStyle = dark; for (let i = 0; i < 40; i++) { x.save(); x.rotate(i * Math.PI / 20); x.beginPath(); x.arc(0, -193, 4, 0, 7); x.fill(); x.restore(); } inner(); };
  const moon = (r, f) => { x.beginPath(); x.arc(0, 0, r, .9, 5.6); x.arc(r * .42, -r * .12, r * .78, 5.1, 1.35, true); x.closePath(); x.fillStyle = f; x.fill(); };
  const starP = (a, b, R, r, n) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const g = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r : R; x.lineTo(a + Math.cos(g) * d, b + Math.sin(g) * d); } x.closePath(); };
  const PAINT = {
    white() { x.fillStyle = '#fff'; x.fillRect(-256, -256, 512, 512); },
    c() { ringed('#a9803a', '#b98f45', () => { moon(112, '#96682a'); x.fillStyle = '#96682a'; starP(92, -62, 40, 16, 5); x.fill(); }); },
    s() { ringed('#8b94a6', '#97a0b2', () => word('½', 250, '#5b6579', '#f4f7ff')); },
    t() { x.fillStyle = '#fff'; x.fillRect(-256, -256, 512, 512); x.strokeStyle = 'rgba(60,10,30,.65)'; x.lineWidth = 16; x.strokeRect(-226, -220, 452, 440); x.setLineDash([22, 18]); x.beginPath(); x.moveTo(120, -220); x.lineTo(120, 220); x.stroke(); x.setLineDash([]); x.fillStyle = 'rgba(70,5,35,.85)'; x.save(); x.translate(-55, 0); x.scale(.8, 1.15); starP(0, 0, 150, 66, 5); x.fill(); x.restore(); },
    chest() { x.fillStyle = '#b3692b'; x.fillRect(-256, -256, 512, 512); x.fillStyle = 'rgba(60,25,5,.4)'; for (let i = 0; i < 5; i++) x.fillRect(-256, -256 + i * 104, 512, 8); x.fillStyle = '#ffd257'; for (const a of [-256, 184, -36]) x.fillRect(a, -256, 72, 512); x.fillStyle = '#5a2c08'; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fill(); },
    k() { x.fillStyle = '#7fe6ff'; x.fillRect(-256, -256, 512, 512); x.fillStyle = '#fff'; for (const [a, b] of [[-128, 0], [128, 0]]) { starP(a, b, 92, 36, 5); x.fill(); } },
    m() { x.fillStyle = '#ffe9a0'; x.fillRect(-256, -256, 512, 512); let h = 5; const r = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0) / 4294967296; for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(190,120,20,${.2 + r() * .3})`; x.beginPath(); x.ellipse(r() * 512 - 256, r() * 340 - 170, 12 + r() * 34, 14 + r() * 34, 0, 0, 7); x.fill(); } },
    wall() {
      x.fillStyle = A.lg(x, 0, -256, 0, 256, [th.b, th.c]); x.fillRect(-256, -256, 512, 512);
      x.globalAlpha = .3; for (let i = 0; i < 32; i += 2) { x.beginPath(); x.moveTo(0, 256); x.arc(0, 256, 700, Math.PI + i * Math.PI / 32, Math.PI + (i + 1) * Math.PI / 32); x.closePath(); x.fillStyle = th.a; x.fill(); } x.globalAlpha = 1;
      x.strokeStyle = th.a; x.lineWidth = 8; x.strokeRect(-250, -250, 500, 500);
      x.save(); x.translate(0, 12); x.scale(1, 1.9); x.shadowColor = th.a; x.shadowBlur = 26; word(MV.t('pu.m.' + id).toUpperCase(), 76, '#fffbe8', th.d, 430); x.restore();
    },
    shelf() { x.fillStyle = A.lg(x, 0, -256, 0, 256, [th.shelf[1], th.shelf[0]]); x.fillRect(-256, -256, 512, 512); x.fillStyle = 'rgba(255,255,255,.13)'; for (let i = -8; i < 12; i++) { x.beginPath(); x.moveTo(i * 64, -256); x.lineTo(i * 64 + 32, -256); x.lineTo(i * 64 - 96, 256); x.lineTo(i * 64 - 128, 256); x.fill(); } },
    deck() { x.fillStyle = A.lg(x, 0, -256, 0, 256, [th.deck[1], th.deck[0]]); x.fillRect(-256, -256, 512, 512); x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 4; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 64, -256); x.lineTo(i * 64, 256); x.stroke(); } }
  };
  for (const v of [2, 3, 5, 10, 25]) PAINT['g' + v] = () => ringed('rgba(0,0,0,.28)', 'rgba(255,255,255,.75)', () => word('×' + v, 230, '#fff', 'rgba(0,0,0,.55)', 330));
  const GC = { 2: [.2, .85, .5], 3: [.25, .6, 1], 5: [.75, .4, 1], 10: [1, .28, .35], 25: [1, .55, .1] }, tier = v => v >= 25 ? 25 : v >= 10 ? 10 : v >= 5 ? 5 : v >= 3 ? 3 : 2;
  for (const v of [2, 3, 5]) PAINT['x' + v] = () => { x.fillStyle = '#fff'; x.fillRect(-256, -256, 512, 512); x.fillStyle = v === 5 ? '#e0224a' : v === 3 ? '#8a2be2' : '#1668d8'; x.beginPath(); x.arc(0, 0, 256, 0, 7); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillRect(-28, 200, 56, 60); } x.beginPath(); x.arc(0, 0, 168, 0, 7); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke(); word('×' + v, 200, '#fff', null, 300); };
  LAY.forEach((n, i) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0; x.clearRect(0, 0, TEX, TEX); x.translate(256, 256); PAINT[n](); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, TEX, TEX, 1, gl.RGBA, gl.UNSIGNED_BYTE, pen); });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const SM = 1536, dt = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const u = (p, n) => gl.getUniformLocation(p, n), uV = u(main, 'V'), uL = u(main, 'L'), uE = u(main, 'E'), uLi = u(main, 'Li'), uT = u(main, 'T'), uD = u(main, 'D'), dL = u(dep, 'L');

  const put = (name, px, py, pz, sx, sy, sz, col, metal, layer, glow, yaw = 0, rx = 0, rz = 0) => {
    const g = geo[name];
    if ((g.c + 1) * 22 > g.buf.length) { const nb = new Float32Array(g.buf.length * 2); nb.set(g.buf); g.buf = nb; }
    const b = g.buf, o = g.c++ * 22, cy = Math.cos(yaw), sy2 = Math.sin(yaw), a = Math.cos(rx), s = Math.sin(rx), c = Math.cos(rz), d = Math.sin(rz);
    const col3 = (X, Y, Z, k, at) => { const x1 = c * X - d * Y, y1 = d * X + c * Y, y2 = a * y1 - s * Z, z2 = s * y1 + a * Z; b[o + at] = x1 * k; b[o + at + 1] = y2 * k; b[o + at + 2] = z2 * k; b[o + at + 3] = 0; };
    col3(cy, 0, -sy2, sx, 0); col3(0, 1, 0, sy, 4); col3(sy2, 0, cy, sz, 8);
    b[o + 12] = px; b[o + 13] = py; b[o + 14] = pz; b[o + 15] = 1;
    b[o + 16] = col[0]; b[o + 17] = col[1]; b[o + 18] = col[2]; b[o + 19] = metal; b[o + 20] = layer; b[o + 21] = glow;
  };
  const K = { coin: rgb(th.coin[1]), a: rgb(th.a), b: rgb(th.b), c: rgb(th.c), d: rgb(th.d), shelf: rgb(th.shelf[0]), shelf2: rgb(th.shelf[1]), w: [1, 1, 1], gold: [1, .8, .22], dark: [.06, .04, .09] };
  const RX = 260;
  const api = { ok: true };
  api.body = (k, v, wx, wy, wz, yaw, rx, rz, s = 1) => {
    const X = wx - RX, R = PU.R[k] * s, H = PU.H[k] * s;
    if (k === 'c') put('disc', X, wz, wy, R, H, R, K.coin, 1, lay('c'), 0, yaw, rx, rz);
    else if (k === 's') put('disc', X, wz, wy, R, H, R, [.86, .89, .96], 1, lay('s'), 0, yaw, rx, rz);
    else if (k === 'g') put('disc', X, wz, wy, R, H, R, GC[tier(v)], .75, lay('g' + tier(v)), .3, yaw, rx, rz);
    else if (k === 'x') put('disc', X, wz, wy, R, H, R, v >= 5 ? [1, .55, .65] : v >= 3 ? [.85, .65, 1] : [.6, .8, 1], .1, lay('x' + (v >= 5 ? 5 : v >= 3 ? 3 : 2)), .12, yaw, rx, rz);
    else if (k === 't') put('box', X, wz + H / 2, wy, 60 * s, H, 36 * s, v >= 50 ? [1, .78, .2] : v >= 20 ? [.8, .5, 1] : [1, .45, .55], .15, lay('t'), .22, yaw * .12, rx, rz);
    else if (k === 'k') put('ball', X, wz + H / 2, wy, 20 * s, 20 * s, 20 * s, [.45, .85, 1], .3, lay('k'), .45, yaw, rx, rz);
    else if (k === 'm') put('ball', X, wz + H / 2, wy, R * .8, R * .8, R * .8, [1, .86, .35], .2, lay('m'), .5, yaw, rx, rz);
    else if (k === 'd') put('gem', X, wz + H * .48, wy, R, H * .5, R, [.4, .85, 1], .7, 0, .28, yaw, rx, rz);
    else if (k === 'h') { put('box', X, wz + 11 * s, wy, 52 * s, 22 * s, 36 * s, K.w, .25, lay('chest'), .08, yaw * .1, rx, rz); put('box', X, wz + 27 * s, wy, 56 * s, 12 * s, 40 * s, K.w, .3, lay('chest'), .1, yaw * .1, rx, rz); }
  };
  const scene = (S, aim, n, win) => {
    const { W, L, HS } = PU, OPEN = L, lip = win ? .9 : .35;
    put('box', 0, -14, L / 2, W, 28, L, K.w, .12, lay('deck'), .05);
    put('box', 0, HS / 2 - .4, S / 2 - 60, W - 2, HS, S + 120, K.w, .25, lay('shelf'), .05);
    put('box', 0, HS - 2, S + .3, W - 2, 5, 3, K.a, .6, 0, .35);
    put('box', 0, 152, -9, W + 90, 250, 14, K.w, 0, lay('wall'), .22);
    for (const g of [-1, 1]) {
      put('box', g * (RX + 12), 30, OPEN / 2 - 4, 22, 116, OPEN + 8, K.c, .3, 0, .1);
      put('box', g * (RX + 12), 90, OPEN / 2 - 4, 26, 8, OPEN + 10, K.a, .4, 0, .65);
      put('box', g * (RX + 62), 130, 120, 70, 380, 420, K.b, .25, 0, 0);
      put('box', g * (RX + 92), -40, 420, 60, 200, 520, K.b, .25, 0, 0);
      put('box', g * (RX + 60), 62, 420, 8, 8, 520, K.a, .4, 0, .6);
    }
    put('box', 0, -12, L + 2, W, 24, 6, K.a, .7, 0, .18);
    for (let i = 0; i < 17; i++) { const on = (Math.floor(n / 240) + i) % 3 === 0; put('ball', -248 + i * 31, -12, L + 7, 5, 5, 4, on ? [1, .95, .7] : K.a, 0, 0, on ? lip + .4 : .1); }
    put('box', 0, -142, L + 70, 760, 20, 200, K.c, .2, 0, .02);
    put('box', 0, -80, L - 8, 620, 130, 8, K.d, 0, 0, .02);
    put('box', 0, -120, L + 150, 760, 64, 20, K.b, .3, 0, .05);
    put('box', 0, -86, L + 150, 760, 7, 24, K.a, .4, 0, .5);
    put('box', aim - RX, 222, 22, 66, 34, 40, [.75, .75, .82], .9, 0, .05);
    put('box', aim - RX, 202, 22, 40, 12, 24, K.a, .5, 0, .5);
    put('box', 0, 246, 14, W, 10, 12, [.6, .6, .68], .9, 0, 0);
  };
  let list = null;
  const flush = p => { gl.useProgram(p); for (const k in geo) { const g = geo[k]; if (!g.c) continue; gl.bindVertexArray(g.vao); if (p === dep) { gl.bindBuffer(gl.ARRAY_BUFFER, g.ib); gl.bufferData(gl.ARRAY_BUFFER, g.buf.subarray(0, g.c * 22), gl.DYNAMIC_DRAW); } gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0, g.c); } };
  gl.enable(gl.DEPTH_TEST);
  api.frame = (S, aim, n, win, fill) => {
    if (gl.isContextLost()) return;
    for (const k in geo) geo[k].c = 0;
    scene(S, aim, n, win); list = fill; list();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(dep); gl.uniformMatrix4fv(dL, false, LV); flush(dep);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(K.d[0] * .6, K.d[1] * .6, K.d[2] * .6, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main); gl.uniformMatrix4fv(uV, false, V); gl.uniformMatrix4fv(uL, false, LV); gl.uniform3fv(uE, EYE); gl.uniform3fv(uLi, LD); gl.uniform1i(uT, 0); gl.uniform1i(uD, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt);
    flush(main);
  };
  api.at = (wx, wy, wz) => { const p = [wx - RX, wz, wy, 1], q = [0, 1, 3].map(r => p.reduce((a, c, i) => a + c * V[i * 4 + r], 0)); return [q[0] / q[2] * .5 + .5, .5 - q[1] / q[2] * .5]; };
  api.aim = f => { const a = api.at(0, 60, 60)[0], b = api.at(PU.W, 60, 60)[0]; return (f - a) / (b - a) * PU.W; };
  api.kill = () => { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
  return api;
};
