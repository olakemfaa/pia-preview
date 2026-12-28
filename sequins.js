// Reversible sequin cloth. Every sequin hangs from its top edge; brushing lifts it over to show its other side.
const VS = `#version 300 es
in vec2 q; in vec4 p; in vec2 m; in float th; uniform vec2 S; uniform float r, t; out vec2 v; out vec3 n; out vec4 k; out float side;
void main(){ float c=cos(th), s=sin(th), a=p.x*.0085+p.y*.004+t*.7, b=p.x*.004-p.y*.011-t*.45; float w=sin(a)*3.2+sin(b)*2.2;
 float g=1.+.18*s; vec2 o=vec2(q.x*r*g,(q.y+1.)*r*c*g); vec2 P=p.xy+o+vec2(sin(b)*1.6,w); gl_Position=vec4(P.x/S.x*2.-1.,1.-P.y/S.y*2.,0.,1.);
 v=q; side=c; n=vec3((p.z-.5)*.5+cos(a)*.30,(p.w-.5)*.5+cos(b)*.34+s*.9,1.); k=vec4(m,p.zw); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; in vec3 n; in vec4 k; in float side; uniform vec3 A,Al,B,Bl; uniform vec2 L; uniform float r; out vec4 o;
void main(){ float d=length(v), e=smoothstep(1.,1.-1.6/r,d); if(e<=0.) discard; bool f=side<0.; vec3 c=f?mix(B,Bl,k.y):mix(A,Al,k.x); float gl=f?1.:.42;
 vec3 N=normalize(vec3(n.xy+v*.3,1.)), H=normalize(vec3(L,1.6)); float df=max(dot(N,H),0.), sp=pow(df,70.);
 c*=.42+.72*df+(k.z-.5)*.16; c+=sp*gl*mix(c*1.5,vec3(1.,.96,.93),.62); c*=1.-.32*smoothstep(.55,1.,d)*(v.y>0.?.55:1.);
 float h=smoothstep(.17,.10,length(v-vec2(0.,-.66))); c*=1.-.55*h; o=vec4(c,1.)*e; }`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const COLORS = { A: '#5b4468', Al: '#cdbccb', B: '#e8b0a2', Bl: '#0f8f8a' };
export function sequins(host, o) {
  const cv = host.querySelector('canvas'), C = { ...COLORS, ...o.colors }; let gl = null, g2 = null, W = 0, H = 0, r = 5, N = 0, P, M, T, V, G, D, prog, U, buf, vao, raf = 0, on = false, dead = false, turned = false, last = 0, clock = 0, L = [-.5, .7], Lt = [-.5, .7], ghost = null, pt = null, words = o.words, touched = false, frames = 0;
  if (!o.flat) gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  if (gl) { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog); U = {}; ['S', 'r', 't', 'A', 'Al', 'B', 'Bl', 'L'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); }); buf = [0, 1, 2, 3].map(() => gl.createBuffer()); for (const n of ['A', 'Al', 'B', 'Bl']) gl.uniform3fv(U[n], hex(C[n])); }
  else g2 = cv.getContext('2d');
  function mask(word, bx) { // draws the word once and reads it back, so any name works
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), lines = bx.two ? word.split(' ') : [word]; let f = 400; x.textBaseline = 'alphabetic'; x.font = `700 ${f}px Josefin Sans, Hanken Grotesk, sans-serif`;
    const w = Math.max(...lines.map(l => x.measureText(l).width)), lh = .86; f = Math.min(f * bx.w / w, bx.h / (lines.length * lh)); x.font = `700 ${f}px Josefin Sans, Hanken Grotesk, sans-serif`; x.fillStyle = '#000'; x.textAlign = bx.mid ? 'center' : 'left';
    const y0 = bx.y + (bx.h - lines.length * f * lh) / 2; lines.forEach((l, i) => x.fillText(l, bx.mid ? bx.x + bx.w / 2 : bx.x, y0 + f * (lh * i + .75))); return x.getImageData(0, 0, W, H).data;
  }
  function lay() {
    W = Math.round(host.clientWidth); H = Math.round(host.clientHeight); if (!W || !H) return; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; r = o.r?.(W) || (W < 700 ? 3.9 : 5.4); const dx = r * 1.72, dy = r * .96, bx = o.box(W, H), a = mask(words[0], bx), b = mask(words[1], bx), at = (d, x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : d[((y | 0) * W + (x | 0)) * 4 + 3] / 255;
    const p = [], m = []; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; let row = 0;
    for (let y = H + r; y > -r * 2; y -= dy, row++) for (let x = (row % 2) * dx / 2 - r; x < W + r; x += dx) { const u = rnd(), z = rnd(), q = rnd(); if (q > o.cover(x, y, W, H)) continue; p.push(x, y, u, z); m.push(at(a, x, y + r), at(b, x, y - r)); }
    N = m.length / 2; const st = turned ? Math.PI : 0; P = new Float32Array(p); M = new Float32Array(m); T = new Float32Array(N).fill(st); V = new Float32Array(N); G = new Float32Array(N).fill(st); D = new Float32Array(N);
    if (gl) { gl.viewport(0, 0, cv.width, cv.height); if (vao) gl.deleteVertexArray(vao); vao = gl.createVertexArray(); gl.bindVertexArray(vao); const put = (i, n, d, sz, dv, u) => { const l = gl.getAttribLocation(prog, n); gl.bindBuffer(gl.ARRAY_BUFFER, buf[i]); gl.bufferData(gl.ARRAY_BUFFER, d, u); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(l, dv); }; put(0, 'q', new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2, 0, gl.STATIC_DRAW); put(1, 'p', P, 4, 1, gl.STATIC_DRAW); put(2, 'm', M, 2, 1, gl.STATIC_DRAW); put(3, 'th', T, 1, 1, gl.DYNAMIC_DRAW); gl.uniform2f(U.S, W, H); gl.uniform1f(U.r, r); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    draw();
  }
  function draw() {
    if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.t, clock); gl.uniform2f(U.L, L[0], L[1]); gl.bindBuffer(gl.ARRAY_BUFFER, buf[3]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, T); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N); return; }
    const k = cv.width / W; g2.setTransform(k, 0, 0, k, 0, 0); g2.clearRect(0, 0, W, H); const mix = (a, b, t, l) => `rgb(${a.map((v, i) => Math.min(255, (v + (b[i] - v) * t) * l * 255) | 0)})`, c = ['A', 'Al', 'B', 'Bl'].map(n => hex(C[n]));
    for (let i = 0; i < N; i++) { const f = T[i] > 1.57, l = .72 + P[i * 4 + 2] * .42 + (P[i * 4 + 3] > .93 ? .4 : 0); g2.fillStyle = f ? mix(c[2], c[3], M[i * 2 + 1], l) : mix(c[0], c[1], M[i * 2], l); g2.beginPath(); g2.arc(P[i * 4], P[i * 4 + 1] + (f ? -r : r), r, 0, 7); g2.fill(); }
  }
  const instant = () => o.calm || !gl;
  function brush(x0, y0, x1, y1, R, to = Math.PI) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1; for (let i = 0; i < N; i++) { const x = P[i * 4], y = P[i * 4 + 1], t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), a = x - x0 - dx * t, b = y - y0 - dy * t, d = a * a + b * b, q = R * (.78 + .22 * P[i * 4 + 2]); if (d < q * q) { if (G[i] !== to) { G[i] = to; D[i] = Math.sqrt(d) / R * .1; } else V[i] += (P[i * 4 + 3] - .5) * 5; } } }
  function wave(x, y, to, speed = 900) { for (let i = 0; i < N; i++) { G[i] = to; D[i] = Math.hypot(P[i * 4] - x, P[i * 4 + 1] - y) / speed + P[i * 4 + 2] * .12; } if (instant()) { T.fill(to); draw(); } }
  function done(x, y) { if (turned) return; turned = true; ghost = null; wave(x, y, Math.PI); host.classList.add('turned'); o.onTurn?.(true); }
  function check(x, y) { if (turned) return; let a = 0, n = 0; for (let i = 0; i < N; i++) if (M[i * 2] > .5 || M[i * 2 + 1] > .5) { n++; if (G[i] > 1) a++; } if (n && a / n > .55) done(x, y); }
  function step(dt) { let moving = false; for (let i = 0; i < N; i++) { if (D[i] > 0) { D[i] -= dt; moving = true; continue; } const e = G[i] - T[i]; if (Math.abs(e) < .002 && Math.abs(V[i]) < .02) { T[i] = G[i]; V[i] = 0; continue; } moving = true; V[i] += (e * 95 - V[i] * 12.5) * dt; T[i] += V[i] * dt; } return moving; }
  function loop(now) {
    raf = 0; if (dead || !on) return; const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; clock += dt; frames++;
    if (ghost) { ghost.t += dt; const g = ghost, k = g.t / g.d; if (k > 0 && k < 1) { const a = g.at(Math.max(0, k - dt / g.d)), b = g.at(k); brush(a[0], a[1], b[0], b[1], g.R); } if (g.t > g.d + 1.1) { G.fill(0); for (let i = 0; i < N; i++) D[i] = P[i * 4 + 2] * .35 + P[i * 4] / W * .3; ghost = null; } }
    if (!pt) { Lt[0] = Math.sin(clock * .5) * .75; Lt[1] = .55 + Math.cos(clock * .37) * .35; } L[0] += (Lt[0] - L[0]) * .06; L[1] += (Lt[1] - L[1]) * .06; step(dt); draw(); raf = requestAnimationFrame(loop);
  }
  const at = e => { const b = host.getBoundingClientRect(); return [(e.clientX - b.left), (e.clientY - b.top)]; }, RR = () => W < 700 ? 34 : 52;
  function move(e) { const [x, y] = at(e); if (y < -20 || y > H + 20) { pt = null; return; } const inside = o.cover(x, y, W, H) > .3; Lt = [(x / W - .5) * 2.2, (y / H - .3) * 1.6]; if (pt && inside) { if (!touched) { touched = true; if (ghost) { ghost = null; } } brush(pt[0], pt[1], x, y, RR()); if (instant()) { for (let i = 0; i < N; i++) T[i] = G[i]; draw(); } check(x, y); } pt = [x, y]; }
  const tm = e => move(e.touches[0]), te = () => { pt = null; }, pm = e => { if (e.pointerType !== 'touch') move(e); };
  host.addEventListener('pointermove', pm); host.addEventListener('pointerleave', te); host.addEventListener('touchstart', tm, { passive: true }); host.addEventListener('touchmove', tm, { passive: true }); host.addEventListener('touchend', te);
  const run = () => { if (!raf && on && !dead && !instant() && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver(e => { on = e.at(-1).isIntersecting; run(); }); io.observe(host); document.addEventListener('visibilitychange', run);
  let rw = 0; const ro = new ResizeObserver(() => { if (Math.abs(host.clientWidth - W) > 1 || Math.abs(host.clientHeight - H) > 90) { cancelAnimationFrame(rw); rw = requestAnimationFrame(lay); } }); ro.observe(host);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; });
  document.fonts.load('700 100px "Josefin Sans"').catch(() => {}).then(() => { if (dead) return; lay(); if (o.demo && !instant()) setTimeout(() => { if (!touched && !turned && !dead) { const b = o.box(W, H); ghost = { t: 0, d: 1.15, R: RR() * .9, at: k => [b.x + b.w * (-.04 + k * .62), b.y + b.h * (.5 + Math.sin(k * 7) * .2)] }; } }, 900); o.ready?.(); run(); });
  return { turn() { const b = o.box(W, H); if (turned) { turned = false; host.classList.remove('turned'); wave(b.x + b.w, b.y, 0); o.onTurn?.(false); } else done(b.x, b.y + b.h / 2); return turned; }, reveal() { const b = o.box(W, H); done(b.x + b.w / 2, b.y + b.h); }, say(w) { words = w; lay(); }, info: () => ({ N, turned, frames, W, H, gl: !!gl, up: G ? G.reduce((a, x) => a + (x > 1), 0) / N : 0 }), end() { dead = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', run); gl?.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
