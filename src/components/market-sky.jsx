'use client';

import { useEffect, useRef } from 'react';
import { nyClock } from '../lib/market-clock';
import { onRipple, onSky, ripple, setSky } from '../lib/sky';

// The live background from the product video, as one fragment shader: the blurred blue is bent and streamed,
// graded by market state, and each change of state sweeps across the page as a front.
const STATES = ['blue', 'navy', 'red', 'mint', 'slate'];
const SIDE = { navy: 0, red: 0, slate: 0, mint: 1, blue: 2 };          // top, bottom, middle
const RISE = { red: 1, mint: -0.8, slate: 0.22 }, WILD = { red: 1, mint: 0.9, slate: 0.4 };
const HITS = 6;

const FRAG = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D tex; uniform vec2 res;
uniform float q, pan, vy, t, p, wild, level, calm, pulse; uniform int from, to, side;
uniform vec3 ptr; uniform vec4 hit[${HITS}];
const vec3 G[20] = vec3[20](
  vec3(.02,.06,.21),vec3(.03,.11,.36),vec3(.05,.19,.55),vec3(.09,.30,.75),vec3(.18,.44,.90),
  vec3(.40,.01,.10),vec3(.53,.02,.16),vec3(.67,.04,.21),vec3(.74,.07,.23),vec3(.81,.15,.29),
  vec3(.05,.70,.50),vec3(.12,.82,.60),vec3(.22,.92,.68),vec3(.43,1.,.77),vec3(.92,1.,.95),
  vec3(.05,.07,.12),vec3(.09,.12,.19),vec3(.15,.19,.29),vec3(.23,.29,.41),vec3(.40,.46,.58));
vec3 grade(int s, float L, vec3 c, float add) {
  if (s == 0) {
    float a = clamp(add * .8, -.5, .9);
    vec3 k = vec3(c.r * .9, .52 + (c.g - .4) * .8 + min(a, 0.) * .12, c.b);
    k = mix(k, vec3(.8, 1., 1.), max(a, 0.) * .8);
    return mix(k, vec3(.46, .83, 1.), calm * .52);
  }
  float x = clamp(L * (1. - calm * (s == 3 ? .0 : .3)), 0., 1.) * 3.999; int i = int(x);
  vec3 g = mix(G[(s - 1) * 5 + i], G[(s - 1) * 5 + i + 1], fract(x));
  return s == 3 ? mix(g, vec3(.45, .95, .76), calm * .4) : g;
}
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float cols(vec2 v, float n, float k) {
  float cx = v.x * n, c = floor(cx), fx = (cx - c - .5) / .3, sp = .55 + .9 * h1(c + 9. + k), len = .16 + .2 * h1(c + 23. + k);
  float y = mod(v.y - vy * sp - h1(c + k) * 1.7, 1.7), fy = (y - .85) / len;
  return exp(-fx * fx - fy * fy);
}
void main() {
  vec2 f = gl_FragCoord.xy / res; float x = f.x, y = 1. - f.y, asp = res.x / res.y, ax = x * asp;
  float ux = x + .085 * sin(3.1 * y + q * .9) + .045 * sin(6.3 * y - 2.2 * x + q * 1.35);
  float uy = y + .10 * sin(3.7 * x - q * .8) + .05 * sin(7.1 * x + 3. * y - q * 1.2), add = pulse;
  for (int i = 0; i < ${HITS}; i++) { if (hit[i].w <= 0.) continue; vec2 d = vec2(ax - hit[i].x * asp, y - hit[i].y); float r = length(d) + 1e-4, w = (r - hit[i].z) / .13, e = exp(-w * w) * hit[i].w; ux += d.x / r * e * .1; uy += d.y / r * e * .16; add += e * .3; }
  float sx = .56 * clamp(asp / 1.7778, .42, 1.25);
  vec3 c = texture(tex, vec2(.16 + ux * sx + pan + .1 * sin(q * .23), uy * .86 + .07 + vy * .16)).rgb;
  float L = (dot(c, vec3(.3, .55, .15)) - .42) * 1.7;
  vec2 b1 = vec2(.5 + .46 * sin(q * .62), .5 + .4 * cos(q * .47 + 1.)), b2 = vec2(.5 + .48 * sin(q * .41 + 2.4), .5 + .45 * cos(q * .66 + .4)), b3 = vec2(.5 + .5 * sin(q * .53 + 4.2), .5 + .42 * cos(q * .37 + 3.1)), a = vec2(x * 1.5, y);
  #define B(v, s) exp(-dot(a - v * vec2(1.5, 1.), a - v * vec2(1.5, 1.)) / s)
  add += .30 * B(b1, .10) - .26 * B(b2, .07) + .26 * B(b3, .06);
  vec2 pd = vec2(ax - ptr.x * asp, y - ptr.y); add += ptr.z * exp(-dot(pd, pd) / .05);
  if (wild > .003) add += wild * .46 * (cols(vec2(x, y), 14. * clamp(asp / 1.7778, .5, 1.2), 0.) + cols(vec2(x, y), 9. * clamp(asp / 1.7778, .5, 1.2), 40.));
  float Lx = clamp(.32 + L * .5 + add * .62, 0., 1.);
  vec3 col = grade(from, Lx, c, add);
  if (p < 1.) {
    float wob = .07 * sin(7. * x + q * 2.) + .05 * sin(11. * y - q * 3.), e = -.35 + 1.75 * p;
    float at = side == 0 ? y : side == 1 ? 1. - y : length(vec2(ax - asp * .5, y - .5)) / max(1., asp * .62);
    float m = 1. - smoothstep(e - .26, e + .06, at + wob), rw = (at + wob - e + .05) / .09, rim = exp(-rw * rw);
    col = mix(col, grade(to, clamp(Lx + rim * .3, 0., 1.), c, add + rim * .3), m);
  }
  if (level > .001) {
    for (int k = 1; k >= 0; k--) {
      float fk = float(k) * 2., s = 1. - level - float(k) * .024 - (.014 * sin(ax * 5.6 + t * 2.3 + fk) + .0075 * sin(ax * 12.2 - t * 3.1 + fk * 2.));
      float w = smoothstep(-1.2 / res.y, 1.2 / res.y, y - s);
      vec3 m = mix(vec3(.43, 1., .77), vec3(.18, .84, .61), clamp((y - s) / max(.001, 1. - s), 0., 1.)); m = mix(m, vec3(.66, 1., .87), exp(-max(0., y - s) * 26.) * .8);
      col = mix(col, m, w * (k == 1 ? .5 : 1.));
    }
  }
  col += (h1(dot(gl_FragCoord.xy, vec2(.0371, .1173)) + fract(t)) - .5) / 160.;
  o = vec4(col, 1.);
}`;

function start(canvas, image, still) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const loc = {}; for (const n of ['res', 'q', 'pan', 'vy', 't', 'p', 'wild', 'level', 'calm', 'pulse', 'from', 'to', 'side', 'ptr', 'hit']) loc[n] = gl.getUniformLocation(prog, n);

  const s = { q: 20, pan: 0.3, vy: 0, t: 0, p: 1, wild: 0, rise: 0, level: 0, calm: 0, from: 0, to: 0, next: null, speed: 1, ptr: [0.5, 0.4, 0], aim: [0.5, 0.4, 0], push: 0, want: { state: 'blue', level: 0, calm: 0 }, hits: [] };
  let raf = 0, last = 0, first = true, alive = true;
  const coarse = matchMedia('(pointer: coarse)').matches, gap = coarse ? 1000 / 31 : 0;

  const size = () => {
    const k = Math.min(1, 1100 / innerWidth) * (coarse ? 0.75 : 1), w = Math.max(2, Math.round(innerWidth * k)), h = Math.max(2, Math.round(innerHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  function begin(state) { s.to = STATES.indexOf(state); s.p = 0; gl.uniform1i(loc.side, SIDE[state]); }
  function frame(now) {
    if (!alive) return;
    raf = still ? 0 : requestAnimationFrame(frame);
    if (gap && now - last < gap && !first) return;
    const dt = first || still ? 1 / 60 : Math.min(0.05, (now - last) / 1000); last = now; first = false;
    const ease = (a, b, k) => a + (b - a) * (still ? 1 : 1 - Math.exp(-dt * k)), target = STATES[s.p < 1 ? s.to : s.from];
    s.t += dt; s.q += dt * s.speed; s.pan += dt * (0.012 + s.push * 0.0004); s.push *= Math.exp(-dt * 3);
    s.rise = ease(s.rise, RISE[target] ?? 0, 2.4); s.vy += dt * s.rise + s.push * dt * 0.0006; s.wild = ease(s.wild, WILD[target] ?? 0, 2.6);
    s.level = ease(s.level, s.want.level, 2.6); s.calm = ease(s.calm, s.want.calm, 2.4);
    for (let i = 0; i < 3; i++) s.ptr[i] = ease(s.ptr[i], s.aim[i], 5);
    if (s.p < 1) { s.p = still ? 1 : Math.min(1, s.p + dt / 0.75); if (s.p >= 1) { s.from = s.to; if (s.next && s.next !== STATES[s.from]) begin(s.next); s.next = null; } }
    s.hits = s.hits.filter(h => s.t - h.t < 1.5).slice(-HITS);
    const hit = new Float32Array(HITS * 4); s.hits.forEach((h, i) => { const u = s.t - h.t; hit.set([h.x, h.y, u * 0.95, h.k * Math.pow(1 - u / 1.5, 1.6)], i * 4); });
    gl.uniform2f(loc.res, canvas.width, canvas.height); gl.uniform1f(loc.q, s.q); gl.uniform1f(loc.pan, s.pan); gl.uniform1f(loc.vy, s.vy); gl.uniform1f(loc.t, s.t); gl.uniform1f(loc.p, s.p);
    gl.uniform1f(loc.wild, s.wild); gl.uniform1f(loc.level, s.level); gl.uniform1f(loc.calm, s.calm); gl.uniform1f(loc.pulse, 0); gl.uniform1i(loc.from, s.from); gl.uniform1i(loc.to, s.to); gl.uniform3fv(loc.ptr, s.ptr); gl.uniform4fv(loc.hit, hit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const draw = () => { if (still) { first = true; frame(performance.now()); } };
  const off = [
    onSky(want => {
      const boot = first; s.want = want;
      if (boot) { s.from = s.to = STATES.indexOf(want.state); s.calm = want.calm; s.level = want.level; s.wild = WILD[want.state] ?? 0; }
      else if (s.p < 1) s.next = want.state;
      else if (STATES[s.from] !== want.state) begin(want.state);
      draw();
    }),
    onRipple((x, y, k) => { s.hits.push({ t: s.t, x, y, k }); }),
  ];
  const on = (target, type, fn, opt) => { target.addEventListener(type, fn, opt); off.push(() => target.removeEventListener(type, fn, opt)); };
  let y0 = scrollY;
  on(window, 'resize', () => { size(); draw(); });
  if (!still) {
    on(window, 'scroll', () => { s.push += (scrollY - y0) * 0.5; y0 = scrollY; }, { passive: true });
    if (!coarse) on(window, 'pointermove', e => { s.aim = [e.clientX / innerWidth, e.clientY / innerHeight, 0.16]; }, { passive: true });
    on(window, 'pointerdown', e => ripple(e.clientX / innerWidth, e.clientY / innerHeight, 0.35), { passive: true });
  }
  on(canvas, 'webglcontextlost', () => { alive = false; cancelAnimationFrame(raf); canvas.hidden = true; });
  size(); raf = requestAnimationFrame(frame);
  return () => { alive = false; cancelAnimationFrame(raf); off.forEach(fn => fn()); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}

export function MarketSky() {
  const ref = useRef(null);
  useEffect(() => {
    const tick = () => setSky('session', { state: nyClock().open ? 'blue' : 'navy' }, -1);
    tick();
    const timer = setInterval(tick, 20_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let stop = null, gone = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const image = new Image();
    const boot = () => { if (gone) return; stop?.(); try { const canvas = document.createElement('canvas'); ref.current.replaceChildren(canvas); stop = start(canvas, image, motion.matches); if (!stop) canvas.remove(); } catch (error) { console.error('sky', error); ref.current?.replaceChildren(); } };
    image.onload = boot; image.src = '/assets/sky.jpg';
    motion.addEventListener('change', boot);
    return () => { gone = true; motion.removeEventListener('change', boot); stop?.(); };
  }, []);
  return <div ref={ref} className="sky" aria-hidden="true" />;
}
