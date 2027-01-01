import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CFG } from './data.js';
{
// ============================================================
// 0. 지역 선택 (#mandalay-f 같은 주소 꼬리표)
// ============================================================
// ============================================================
// 0. 지역 (v4는 족자카르타만)
// ============================================================
const [hR, hG, hC, hD, hN] = location.hash.slice(1).split('-');
const CHOSEN = hR === 'java';
const RID = 'java';
const GENDER = hG === 'f' ? 'f' : 'm';
const R = CFG.regions[RID];
const SEED = R.seed;
const SIDE = R.drive === 'left' ? -1 : 1; // 진행 방향 차선: 오른쪽(+) 또는 왼쪽(-)
THREE.ColorManagement.enabled = false;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function smoothstep(e0, e1, x) { let t = (x - e0) / (e1 - e0); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
function wrapA(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => { const c = R.currency, n = Math.round(v * c.factor); return c.pre + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, c.sep) + c.sym; };
const FONT_LOCAL = '"Noto Sans Javanese",sans-serif';
// ============================================================
// 1. 시드 난수 · 노이즈
// ============================================================
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashInt(i, j, s) { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return h >>> 0; }
function makeNoise(seed) {
  const r = mulberry32(seed), perm = []; for (let i = 0; i < 256; i++) perm.push(i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  const p = new Uint8Array(512); for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const gx = new Float32Array(256), gy = new Float32Array(256); for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  return function (x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const aa = p[p[X] + Y], ab = p[p[X] + Y + 1], ba = p[p[X + 1] + Y], bb = p[p[X + 1] + Y + 1];
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    return lerp(lerp(gx[aa] * xf + gy[aa] * yf, gx[ba] * (xf - 1) + gy[ba] * yf, u), lerp(gx[ab] * xf + gy[ab] * (yf - 1), gx[bb] * (xf - 1) + gy[bb] * (yf - 1), u), v) * 1.41;
  };
}
function fbm(n, x, y, oct) { let s = 0, a = 0.5, f = 1, nn = 0; for (let i = 0; i < oct; i++) { s += n(x * f, y * f) * a; nn += a; a *= 0.5; f *= 2.03; } return s / nn; }
function ridge(n, x, y) { let s = 0, a = 0.5, f = 1, nn = 0; for (let i = 0; i < 4; i++) { let v = 1 - Math.abs(n(x * f, y * f)); v *= v; s += v * a; nn += a; a *= 0.5; f *= 2.1; } return s / nn; }
const N1 = makeNoise(SEED), N2 = makeNoise(SEED + 101), N3 = makeNoise(SEED + 202);


// ============================================================
// 2. 실제 좌표 → 게임 좌표: 시내는 덜, 바깥은 더 줄임 (방향 유지)
// ============================================================
function piece(T, v) { let i = 0; while (i < T.length - 2 && v > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1]; return p + (v - a) / (b - a) * (q - p); }
const LATS = R.latStops.map(([a, b]) => [-a, b]); // 남쪽으로 갈수록 +z
function ll(lon, lat, g) { return g !== undefined ? [lon, lat] : [piece(R.lonStops, lon), piece(LATS, -lat)]; } // 점이 [x, z, 0]이면 이미 게임 좌표
const SW = 3.4; // 시내 보도 폭
const PT = name => typeof name === 'string' ? R.pts[name] : name;
// 물길: 촘촘히 나눈 점 + 격자로 가까운 거리 찾기
function makeLine(ptsLL, step = 14) {
  const P = ptsLL.map(p => ll(...p)), xs = [], zs = [];
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 0; k < n; k++) { xs.push(lerp(ax, bx, k / n)); zs.push(lerp(az, bz, k / n)); } }
  xs.push(P[P.length - 1][0]); zs.push(P[P.length - 1][1]);
  const G = 128, grid = new Map(), key = (i, j) => (i + 4096) * 16384 + (j + 8192);
  for (let i = 0; i < xs.length; i++) { const k = key(Math.floor(xs[i] / G), Math.floor(zs[i] / G)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
  return { xs, zs, near(x, z, maxR) { const c = Math.ceil(maxR / G), ix = Math.floor(x / G), iz = Math.floor(z / G); let bd = Infinity; for (let a = -c; a <= c; a++) for (let b = -c; b <= c; b++) { const arr = grid.get(key(ix + a, iz + b)); if (!arr) continue; for (const i of arr) { const d = (x - xs[i]) ** 2 + (z - zs[i]) ** 2; if (d < bd) bd = d; } } return Math.sqrt(bd); } };
}
const RIVERS = (R.rivers || []).map(rv => ({ ...rv, line: makeLine(rv.pts) })); // hw는 게임 좌표(m) 기준
const COAST = R.coast ? R.coast.map(([a, b]) => ll(a, b)).sort((p, q) => p[0] - q[0]) : null;
function coastZ(x) { // 해안선 z (남쪽 = +z가 바다)
  const C = COAST; if (x <= C[0][0]) return C[0][1] + (x - C[0][0]) * (C[1][1] - C[0][1]) / (C[1][0] - C[0][0]);
  for (let i = 0; i < C.length - 1; i++) if (x <= C[i + 1][0]) return lerp(C[i][1], C[i + 1][1], (x - C[i][0]) / (C[i + 1][0] - C[i][0]));
  const n = C.length; return C[n - 1][1] + (x - C[n - 1][0]) * (C[n - 1][1] - C[n - 2][1]) / (C[n - 1][0] - C[n - 2][0]);
}
const LAKES = (R.lakes || []).map(l => { const [x, z] = ll(l.lon, l.lat); return { x, z, rx: l.rx * R.scale, rz: l.rz * R.scale, c: Math.cos(l.rot), s: Math.sin(l.rot) }; });
const MOAT = R.moat ? (() => { const [x, z] = ll(R.moat.lon, R.moat.lat); return { x, z, half: R.moat.half * R.scale, w: R.moat.w * R.scale + 10 }; })() : null;
const VOLC = R.volcanoes.map(v => ({ ...v, x: v.g[0], z: v.g[1] })), TARNS = R.tarns.map(t => ({ ...t, x: t.g[0], z: t.g[1] }));
const PLAT = R.plateau, CALD = R.caldera;
const HILLS = (R.hills || []).map(h => { const [x, z] = ll(h.lon, h.lat); return { x, z, h: h.h, r: h.r * R.scale }; });
const DUNES = R.dunes ? (() => { const [x, z] = ll(R.dunes.lon, R.dunes.lat); return { x, z, r: R.dunes.r * R.scale }; })() : null;

// ============================================================
// 3. 도로 그물: 도로마다 스플라인 → 교차점에서 끊어 '구간(edge)'으로
//    모든 구간의 2m 간격 점을 한 배열에 이어 붙이고, 구간 경계는 넘지 않음
// ============================================================
const SECS = R.roads; // 도로 = 이름 붙은 구역 (구간 이름 표시에 씀)
const NODES = [], NODEI = {}; // 교차점
for (const rd of SECS) for (const p of rd.p) if (typeof p === 'string' && NODEI[p] == null) { const [x, z] = ll(...R.pts[p]); NODEI[p] = NODES.length; NODES.push({ name: p, x, z, e: 0, edges: [] }); }
const EDGES = [];
const tmp = { x: [], z: [], road: [] };
for (let ri = 0; ri < SECS.length; ri++) {
  const rd = SECS[ri], ctrl = rd.p.map(p => { const [x, z] = ll(...PT(p)); return { x, z, node: typeof p === 'string' ? NODEI[p] : -1 }; });
  const curve = new THREE.CatmullRomCurve3(ctrl.map(c => new THREE.Vector3(c.x, 0, c.z)), false, 'centripetal');
  const L = curve.getLength(), n = Math.max(2, Math.round(L / 2)), pts = curve.getSpacedPoints(n);
  // 교차점에 가장 가까운 점에서 자름
  const cut = [];
  for (const c of ctrl) if (c.node >= 0) { let best = 0, bd = 1e18; for (let i = 0; i <= n; i++) { const d = (pts[i].x - c.x) ** 2 + (pts[i].z - c.z) ** 2; if (d < bd) { bd = d; best = i; } } cut.push([best, c.node]); }
  if (!cut.length || cut[0][0] !== 0) cut.unshift([0, -1]);
  if (cut[cut.length - 1][0] !== n) cut.push([n, -1]);
  for (let k = 0; k < cut.length - 1; k++) {
    const [i0, n0] = cut[k], [i1, n1] = cut[k + 1]; if (i1 - i0 < 2) continue;
    const e = { road: ri, a: tmp.x.length, b: 0, n0, n1, L: 0 };
    for (let i = i0; i <= i1; i++) { tmp.x.push(n0 >= 0 && i === i0 ? NODES[n0].x : n1 >= 0 && i === i1 ? NODES[n1].x : pts[i].x); tmp.z.push(n0 >= 0 && i === i0 ? NODES[n0].z : n1 >= 0 && i === i1 ? NODES[n1].z : pts[i].z); tmp.road.push(ri); }
    e.b = tmp.x.length - 1; EDGES.push(e);
  }
}
const RT = tmp.x.length, RN = RT - 1;
const RX = Float32Array.from(tmp.x), RZ = Float32Array.from(tmp.z), RE = new Float32Array(RT), RH = new Float32Array(RT), RW = new Float32Array(RT), RS = new Uint8Array(RT), RB = new Uint8Array(RT), RG = new Uint16Array(RT), RSS = new Float32Array(RT), RNODE = new Float32Array(RT);
EDGES.forEach((e, k) => {
  let s = 0; for (let i = e.a; i <= e.b; i++) { RG[i] = k; RS[i] = tmp.road[i]; if (i > e.a) s += Math.hypot(RX[i] - RX[i - 1], RZ[i] - RZ[i - 1]); RSS[i] = s; }
  e.L = s;
  for (let i = e.a; i <= e.b; i++) { const a = Math.max(e.a, i - 1), b = Math.min(e.b, i + 1); RH[i] = Math.atan2(RX[b] - RX[a], RZ[b] - RZ[a]); RW[i] = SECS[e.road].hw; }
  if (e.n0 >= 0) NODES[e.n0].edges.push({ e: k, end: 0 }); if (e.n1 >= 0) NODES[e.n1].edges.push({ e: k, end: 1 });
});
// 교차점까지 거리 (표시선·건물 피하기용)
for (const e of EDGES) for (let i = e.a; i <= e.b; i++) RNODE[i] = Math.min(e.n0 >= 0 ? RSS[i] : 1e9, e.n1 >= 0 ? e.L - RSS[i] : 1e9);
const ROAD_L = EDGES.reduce((t, e) => t + e.L, 0);
const GC = 48, ROADGRID = new Map(), gk = (ix, iz) => (ix + 4096) * 16384 + (iz + 8192);
for (let i = 0; i < RT; i++) { const k = gk(Math.floor(RX[i] / GC), Math.floor(RZ[i] / GC)); let a = ROADGRID.get(k); if (!a) ROADGRID.set(k, a = []); a.push(i); }
const Q = { s: 0, lat: 0, dist: 0, e: 0, hw: 3, sec: 0, h: 0, i: 0, edge: 0 };
function roadQuery(x, z) {
  const ix = Math.floor(x / GC), iz = Math.floor(z / GC); let best = -1, bd = 1e18;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const arr = ROADGRID.get(gk(ix + a, iz + b)); if (!arr) continue; for (let n = 0; n < arr.length; n++) { const i = arr[n], d = (x - RX[i]) ** 2 + (z - RZ[i]) ** 2; if (d < bd) { bd = d; best = i; } } }
  if (best < 0) return null;
  const E = EDGES[RG[best]];
  let A = best, B = best, T = 0, D = bd;
  for (let p = 0; p < 2; p++) { const a = best - 1 + p, b = a + 1; if (a < E.a || b > E.b) continue; const ex = RX[b] - RX[a], ez = RZ[b] - RZ[a], l2 = ex * ex + ez * ez || 1, t = clamp(((x - RX[a]) * ex + (z - RZ[a]) * ez) / l2, 0, 1), d = (x - RX[a] - ex * t) ** 2 + (z - RZ[a] - ez * t) ** 2; if (d <= D) { D = d; A = a; B = b; T = t; } }
  const px = lerp(RX[A], RX[B], T), pz = lerp(RZ[A], RZ[B], T), h = RH[A];
  Q.s = lerp(RSS[A], RSS[B], T); Q.e = lerp(RE[A], RE[B], T); Q.hw = lerp(RW[A], RW[B], T); Q.sec = RS[A]; Q.h = h; Q.i = A; Q.edge = RG[A];
  Q.lat = (x - px) * -Math.cos(h) + (z - pz) * Math.sin(h); Q.dist = Math.sqrt(D);
  return Q;
}
// 구간 e의 s 지점
function roadAt(e, s, out) {
  const E = EDGES[e]; s = clamp(s, 0, E.L);
  let lo = E.a, hi = E.b; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RSS[m] <= s) lo = m; else hi = m; }
  const t = clamp((s - RSS[lo]) / ((RSS[hi] - RSS[lo]) || 1), 0, 1);
  out.x = lerp(RX[lo], RX[hi], t); out.z = lerp(RZ[lo], RZ[hi], t); out.e = lerp(RE[lo], RE[hi], t); out.h = RH[lo] + wrapA(RH[hi] - RH[lo]) * t; out.hw = lerp(RW[lo], RW[hi], t); out.i = lo; out.road = E.road; out.node = RNODE[lo];
  return out;
}
const rightOf = h => [-Math.cos(h), Math.sin(h)];
// 도로 r의 비율 f 지점 → {e, s}
function roadFrac(r, f) {
  const list = EDGES.map((e, k) => [e, k]).filter(([e]) => e.road === r); const tot = list.reduce((t, [e]) => t + e.L, 0); let s = f * tot;
  for (const [e, k] of list) { if (s <= e.L) return { e: k, s }; s -= e.L; }
  const [e, k] = list[list.length - 1]; return { e: k, s: e.L };
}
// 실제 좌표 → 가장 가까운 길의 {e, s, side}
function snapG(x, z) { let q = roadQuery(x, z); if (!q) { let bi = 0, bd = 1e18; for (let i = 0; i < RT; i++) { const d = (RX[i] - x) ** 2 + (RZ[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } q = roadQuery(RX[bi], RZ[bi]); } return { e: q.edge, s: q.s, lat: q.lat, x, z }; }
function snapLL(lon, lat) { const [x, z] = ll(lon, lat); let q = roadQuery(x, z); if (!q) { let bi = 0, bd = 1e18; for (let i = 0; i < RT; i++) { const d = (RX[i] - x) ** 2 + (RZ[i] - z) ** 2; if (d < bd) { bd = d; bi = i; } } q = roadQuery(RX[bi], RZ[bi]); } return { e: q.edge, s: q.s, lat: q.lat, x, z }; }

// ============================================================
// 3-1. 길 찾기 (교차점 그래프, 다익스트라)
// ============================================================
// 위치(구간 e, s)에서 위치(구간 e2, s2)까지 최단 경로: [{e, from, to}...] 와 길이
function findRoute(e1, s1, e2, s2) {
  if (e1 === e2) return { legs: [{ e: e1, from: s1, to: s2 }], len: Math.abs(s2 - s1) };
  const N = NODES.length, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), prevE = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const E1 = EDGES[e1];
  if (E1.n0 >= 0) { dist[E1.n0] = s1; prevE[E1.n0] = -2; } if (E1.n1 >= 0 && E1.L - s1 < dist[E1.n1]) { dist[E1.n1] = E1.L - s1; prevE[E1.n1] = -3; }
  for (; ;) {
    let u = -1, bd = Infinity; for (let i = 0; i < N; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0) break; done[u] = 1;
    for (const { e } of NODES[u].edges) { const E = EDGES[e], v = E.n0 === u ? E.n1 : E.n0; if (v < 0) continue; const nd = dist[u] + E.L; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; prevE[v] = e; } }
  }
  const E2 = EDGES[e2]; let best = Infinity, endNode = -1, endFrom = 0;
  if (E2.n0 >= 0 && dist[E2.n0] + s2 < best) { best = dist[E2.n0] + s2; endNode = E2.n0; endFrom = 0; }
  if (E2.n1 >= 0 && dist[E2.n1] + E2.L - s2 < best) { best = dist[E2.n1] + E2.L - s2; endNode = E2.n1; endFrom = E2.L; }
  if (endNode < 0) return null;
  const legs = [{ e: e2, from: endFrom, to: s2 }];
  let v = endNode;
  while (prevE[v] >= 0) { const e = prevE[v], E = EDGES[e]; legs.unshift({ e, from: E.n0 === v ? E.L : 0, to: E.n0 === v ? 0 : E.L }); v = prev[v]; }
  legs.unshift({ e: e1, from: s1, to: prevE[v] === -2 ? 0 : E1.L });
  return { legs, len: best };
}

// ============================================================
// 4. 지형
// ============================================================
const CONES = [];
if (R.karst) {
  const k = R.karst, [cx, cz] = ll(k.lon, k.lat), r = mulberry32(SEED * 13 + 5); let tries = 0;
  while (CONES.length < k.n && tries++ < 900) {
    const x = cx + (r() - 0.5) * 2 * k.rx * R.scale, z = cz + (r() - 0.5) * 2 * k.rz * R.scale, rad = lerp(k.rmin, k.rmax, r()) * R.scale;
    let ok = true; for (let i = 0; i < RT; i += 5) if ((x - RX[i]) ** 2 + (z - RZ[i]) ** 2 < (rad + 50) ** 2) { ok = false; break; }
    if (COAST && z > coastZ(x) - rad * 0.5) ok = false;
    if (ok) CONES.push({ x, z, r: rad, h: lerp(k.hmin, k.hmax, r()) });
  }
}
// 광장(알룬알룬): 평평한 모래 마당
const SQUARES = [];
// 물 깊이와 모래 정보를 함께 돌려줌
const SURF = { water: 0, sand: 0, shore: 0 };
const TER = { x0: 405, x1: 690, step: 1.9, f: 0, t: 0 };
function baseH0(x, z) {
  let h = R.base + R.rough * fbm(N1, x * 0.003, z * 0.003, 3) + 0.7 * N2(x * 0.02, z * 0.02);
  SURF.water = 0; SURF.sand = 0; SURF.shore = 0;
  SURF.ash = 0; SURF.pale = 0; SURF.tarn = 0;
  { const d = Math.hypot(x - PLAT.g[0], z - PLAT.g[1]); if (d < PLAT.r1) { const t = smoothstep(PLAT.r1, PLAT.r0, d); h = lerp(h, PLAT.h + (h - R.base) * 1.2, t) + 7 * t * (1 - t) * 4 * N1(x * 0.008, z * 0.008); if (d > PLAT.r0 - 40) h += 26 * smoothstep(PLAT.r0 - 40, PLAT.r0 + 40, d) * smoothstep(PLAT.r0 + 190, PLAT.r0 + 40, d) * Math.max(0, N3(x * 0.007, z * 0.007) + 0.15); } }
  { const dx = x - CALD.g[0], dz = z - CALD.g[1], d = Math.hypot(dx, dz) + 14 * N1(x * 0.01, z * 0.01); if (d < CALD.r1) {
      const rim = CALD.rim + 9 * N3(x * 0.008, z * 0.008) + 20 * smoothstep(0, 260, dz);
      if (d < CALD.rRim) { const t = smoothstep(CALD.rFloor, CALD.rRim, d); h = lerp(CALD.floor + 0.5 * Math.sin(x * 0.12 + N2(x * 0.02, z * 0.02) * 3), rim, t); SURF.sand = 1 - smoothstep(0.05, 0.3, t); }
      else h = lerp(h, rim, Math.pow(smoothstep(CALD.r1, CALD.rRim, d), 0.85)); } }
  for (const V of VOLC) { const dx = x - V.x, dz = z - V.z, d = Math.hypot(dx, dz); if (d >= V.r) continue;
    const f = 1 - d / V.r, an = Math.atan2(dz, dx), rib = Math.sin(an * (V.ash ? 17 : 11) + N1(x * 0.02, z * 0.02) * 2); let e = V.h * Math.pow(f, V.ash === 2 ? 0.95 : 1.55) * (1 + rib * 0.07 * (1 - f));
    if (V.crater && d < V.crater) e -= (V.ash ? 20 : 16) * smoothstep(V.crater, V.crater * 0.35, d);
    const base0 = V.ash ? CALD.floor : h; if (base0 + e > h) h = base0 + e; if (V.ash) { SURF.ash = V.ash; SURF.sand = 0; SURF.rib = rib; } else if (f > 0.45) { SURF.ash = 3; SURF.rib = rib; SURF.f = f; } }
  for (const p of R.pale) { const d = Math.hypot(x - p.g[0], z - p.g[1]) + 6 * N2(x * 0.06, z * 0.06); if (d < p.r) { SURF.pale = smoothstep(p.r, p.r * 0.55, d); h = lerp(h, PLAT.h - 1.2 + 1.2 * N2(x * 0.15, z * 0.15), SURF.pale); } }
  if (COAST) { const dz = coastZ(x) - z; h += Math.max(0, dz) * R.northSlope; }
  for (const H0 of HILLS) { const d = Math.hypot(x - H0.x, z - H0.z); if (d < H0.r) h += H0.h * Math.pow(smoothstep(H0.r, 0, d), 1.3) * (0.7 + 0.3 * ridge(N3, x * 0.004, z * 0.004)); }
  for (const C of CONES) { const d = Math.hypot(x - C.x, z - C.z); if (d < C.r) h = Math.max(h, h + C.h * Math.pow(smoothstep(C.r, C.r * 0.15, d), 1.6) * (0.85 + 0.15 * N3(x * 0.03, z * 0.03))); }
  if (DUNES) { const d = Math.hypot(x - DUNES.x, z - DUNES.z); if (d < DUNES.r) { const m = smoothstep(DUNES.r, DUNES.r * 0.5, d); h += m * (2.6 * Math.abs(Math.sin(x * 0.045 + N2(x * 0.01, z * 0.01) * 2)) + 1.5 * N1(x * 0.02, z * 0.02)); SURF.sand = Math.max(SURF.sand, m); } }
  for (const rv of RIVERS) {
    const d = rv.line.near(x, z, rv.hw + 90);
    if (d < rv.hw + 80) { h = lerp(h, Math.min(h, 1.6), smoothstep(rv.hw + 80, rv.hw, d)); if (d < rv.hw + 40) SURF.sand = Math.max(SURF.sand, smoothstep(rv.hw + 40, rv.hw + 5, d) * (rv.hw > 60 ? 1 : 0.3)); if (d < rv.hw) { h = lerp(h, -5, smoothstep(rv.hw, rv.hw * 0.55, d)); SURF.water = 1; } }
  }
  for (const L of LAKES) {
    const dx = x - L.x, dz = z - L.z, u = (dx * L.c + dz * L.s) / L.rx, v = (-dx * L.s + dz * L.c) / L.rz, e = Math.sqrt(u * u + v * v) + 0.12 * N2(x * 0.01, z * 0.01);
    if (e < 1.25) { h = lerp(h, Math.min(h, 1.3), smoothstep(1.25, 1.0, e)); if (e < 1.0) { h = lerp(h, -3, smoothstep(1.0, 0.8, e)); SURF.water = 1; } }
  }
  for (const L of TARNS) { const e = Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz) + 0.1 * N2(x * 0.04, z * 0.04); if (e < 1.5) { h = lerp(L.y + 0.7, h, smoothstep(1.08, 1.5, e)); if (e < 1.08) h = lerp(L.y - 2.2, L.y + 0.7, smoothstep(0.75, 1.08, e)); if (e < 1.02) { SURF.water = 1; SURF.tarn = 1; } } }
  if (MOAT) { const m = Math.max(Math.abs(x - MOAT.x), Math.abs(z - MOAT.z)), d = Math.abs(m - MOAT.half - MOAT.w / 2); if (d < MOAT.w / 2 + 4) { h = lerp(h, -2.5, smoothstep(MOAT.w / 2 + 4, MOAT.w / 2 - 2, d)); if (d < MOAT.w / 2) SURF.water = 1; } }
  if (COAST) {
    const dz = z - coastZ(x) + 8 * N1(x * 0.01, 3.3); // + = 바다
    if (dz > 0) { h = Math.max(-16, -0.4 - dz * 0.06); SURF.water = 1; }
    else if (dz > -90) { const t = smoothstep(0, -90, dz); h = lerp(0.5 + (-dz) * 0.03, h, t); SURF.sand = Math.max(SURF.sand, 1 - t * 0.9); SURF.shore = 1 - t; }
  }
  return h;
}
function baseH(x, z) { return terrace(x, z, baseH0(x, z)); }
for (const [lon, lat, half, name] of [[-38, 304, 34, 'lor']]) { const x = lon, z = lat; SQUARES.push({ x, z, half, name }); }
const inSquare = (x, z, pad = 0) => SQUARES.find(S => Math.abs(x - S.x) < S.half + pad && Math.abs(z - S.z) < S.half + pad);
// 도로 고도: 구간마다 지형을 부드럽게 따르고, 교차점에서는 같은 높이로 맞춤. 물 위는 다리
{
  const bridgeH = new Float32Array(RT);
  for (let i = 0; i < RT; i++) { const b = baseH(RX[i], RZ[i]); let bh = 0; if (b < 1.3 || SURF.water) { for (const rv of RIVERS) if (rv.line.near(RX[i], RZ[i], rv.hw + 30) < rv.hw + 12) bh = Math.max(bh, rv.bridge || 7.5); if (!bh) bh = 4; } RB[i] = bh ? 1 : 0; bridgeH[i] = bh; RE[i] = bh ? bh : Math.max(b, 2.4); }
  for (const E of EDGES) {
    for (let i = E.a; i <= E.b; i++) if (RB[i]) for (let j = -6; j <= 6; j++) { const k = clamp(i + j, E.a, E.b); if (!RB[k]) RE[k] = Math.max(RE[k], bridgeH[i] - 1.5); }
    const box = w => { const t = RE.slice(E.a, E.b + 1); for (let i = E.a; i <= E.b; i++) { let s = 0, c = 0; for (let j = -w; j <= w; j++) { s += t[clamp(i + j, E.a, E.b) - E.a]; c++; } RE[i] = s / c; } };
    box(14); box(14); if (SECS[E.road].smooth) for (let k = 0; k < 3; k++) box(18);
  }
  // 교차점 높이 = 이어진 구간 끝 높이의 평균, 그쪽으로 40m에 걸쳐 맞춤
  for (const N of NODES) { let s = 0, c = 0; for (const { e, end } of N.edges) { const E = EDGES[e]; s += RE[end ? E.b : E.a]; c++; } N.e = c ? s / c : baseH(N.x, N.z); }
  for (const E of EDGES) for (let i = E.a; i <= E.b; i++) {
    const s = RSS[i];
    if (E.n0 >= 0) RE[i] = lerp(NODES[E.n0].e, RE[i], smoothstep(0, 26, s));
    if (E.n1 >= 0) RE[i] = lerp(NODES[E.n1].e, RE[i], smoothstep(0, 26, E.L - s));
    if (RB[i]) RE[i] = Math.max(RE[i], bridgeH[i]); RE[i] = Math.max(RE[i], 2.2);
  }
}
const SQ_H = SQUARES.map(S => { let best = null, bd = 1e18; for (const N of NODES) { const d = (N.x - S.x) ** 2 + (N.z - S.z) ** 2; if (d < bd) { bd = d; best = N; } } return best.e - 0.2; });
function H(x, z) {
  const b = baseH(x, z), q = roadQuery(x, z);
  for (let k = 0; k < SQUARES.length; k++) { const S = SQUARES[k], m = Math.max(Math.abs(x - S.x), Math.abs(z - S.z)) - S.half; if (m < 30) { const sq = SQ_H[k]; if (m < 0) return sq; return lerp(sq, q && Math.abs(q.lat) < q.hw + 1.4 ? q.e - 0.25 : b, smoothstep(0, 30, m)); } }
  if (!q) return b;
  if (RB[q.i] && b < 2) return b; // 다리 밑은 물 그대로
  const target = q.e - 0.25, ad = Math.abs(q.lat), edge = q.hw + (SECS[q.sec].style === 'malioboro' || SECS[q.sec].style === 'city' ? SW + 0.8 : 1.4);
  if (ad < edge) return target;
  const fall = TER.t > 0.2 ? 13 : Math.min(58, Math.max(16, Math.abs(b - target) * 1.5));
  return lerp(target, b, smoothstep(edge, edge + fall, ad));
}
// 발과 바퀴가 닿는 높이: 시내에서는 연석 위 보도까지
function groundH(x, z) { const q = roadQuery(x, z); if (q) { const al = Math.abs(q.lat), st = SECS[q.sec].style; if ((st === 'malioboro' || st === 'city') && !RB[q.i] && al < q.hw + SW + 0.1) return q.e + 0.18 * smoothstep(q.hw + 0.05, q.hw + 0.3, al); if (al < q.hw + 1.1) return q.e; } return H(x, z); }
// 라우산 아래 계단논: 길에서 산 쪽으로 오르는 층
function terrace(x, z, h) { TER.t = 0; if (x < TER.x0 - 40 || x > TER.x1 + 30 || z < -130 || z > 190) return h; const rz = x < 500 ? lerp(60, 100, (x - 400) / 100) : lerp(100, 172, (x - 500) / 100), up = rz - z; if (up < 14 || up > 185) return h; const k = smoothstep(14, 26, up) * smoothstep(185, 140, up) * smoothstep(TER.x0 - 40, TER.x0, x) * smoothstep(TER.x1 + 30, TER.x1 - 20, x); if (k <= 0) return h; const u = (up - 14) / 126, g = h + 30 * Math.pow(clamp(u, 0, 1), 1.15) + 2.2 * Math.sin(x * 0.045) + 1.2 * Math.sin(x * 0.11 + 2), q = g / TER.step, f = q - Math.floor(q); TER.t = k; TER.f = f; TER.n = Math.floor(q); return lerp(h, (Math.floor(q) + smoothstep(0.76, 1, f)) * TER.step, k); }
function fieldAt(x, z, sec) {
  if (!SECS[sec] || !SECS[sec].fields) return 0;
  const a = 0.4 + sec, ca = Math.cos(a), sa = Math.sin(a), u = x * ca + z * sa, v = -x * sa + z * ca;
  const fu = u / 32, fv = v / 22, iu = Math.floor(fu), iv = Math.floor(fv);
  if (Math.abs(fu - iu - 0.5) > 0.46 || Math.abs(fv - iv - 0.5) > 0.44) return -1;
  return 1 + (hashInt(iu, iv, SEED) % 4);
}
const inView = () => false;
const URBAN = st => st === 'city' || st === 'malioboro' || st === 'town';
function zoneAt(x, z) { return x < -640 ? 'dieng' : x < -235 ? 'kedu' : x < 170 ? 'yogya' : x < 450 ? 'solo' : x < 730 ? 'lawu' : 'bromo'; }

// ============================================================
// 5. 렌더러 · 후처리 · 재질
// ============================================================
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
let PR = Math.min(devicePixelRatio, 1.35), quality = 1, adapt = true; renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xc4e1f0, 260, 1800);
const camera = new THREE.PerspectiveCamera(50, 1, 0.25, 16000);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(PR);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.45, 1.25); composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 vUv;uniform sampler2D tDiffuse;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(c,.74+(1.-exp(-(max(c,.74)-.74)/.42))*.27,step(.74,c));l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=(c-.5)*1.05+.51;c+=(1.-smoothstep(0.,.5,l))*vec3(-.004,.004,.02)+smoothstep(.55,1.,l)*vec3(.018,.008,-.012);vec2 d=vUv-.5;c*=1.-dot(d,d)*.26;gl_FragColor=vec4(c,1.);}' }));
function setPR(v) { PR = v; renderer.setPixelRatio(v); composer.setPixelRatio(v); resize(); }
let postOn = true;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const hemi = new THREE.HemisphereLight(0xc8e4ff, 0x70804c, 1); scene.add(hemi);
const sunL = new THREE.DirectionalLight(0xffffff, 2.5); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); renderer.shadowMap.autoUpdate = false;
Object.assign(sunL.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, near: 1, far: 900 }); sunL.shadow.bias = -0.00016; sunL.shadow.normalBias = 0.1;
scene.add(sunL, sunL.target);
const cloudTex = (() => {
  const S = 256, data = new Uint8Array(S * S * 4), r = mulberry32(SEED + 3131), per = [4, 8, 16, 32], grids = per.map(P => { const g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = r(); return g; });
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0, a = 0.55, n = 0; per.forEach((P, o) => { const fx = x / S * P, fy = y / S * P, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g = grids[o], at = (i, j) => g[((j % P) + P) % P * P + ((i % P) + P) % P]; v += lerp(lerp(at(ix, iy), at(ix + 1, iy), sx), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), sx), sy) * a; n += a; a *= 0.5; }); const k = (y * S + x) * 4; data[k] = data[k + 1] = data[k + 2] = Math.round(v / n * 255); data[k + 3] = 255; }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const cloudU = { cloudTex: { value: cloudTex }, cloudOff: { value: new THREE.Vector2() }, cloudAmt: { value: 0.5 }, cloudCov: { value: 0.55 } };
cloudU.windT = { value: 0 };
// 재질마다 가까이서 보이는 잔무늬: 풀밭, 아스팔트, 돌쌓기, 회벽, 잎사귀
const GRAIN = {
  solid: 'vec3 an=abs(gn);vec2 uv=an.y>.6?vLP.xz:vec2(an.x>an.z?vLP.z:vLP.x,vLP.y);float f=(tn(uv/1.7)-.5)*.2;if(an.y<.6)f+=(tn(vec2(uv.x/.55,uv.y/7.))-.5)*.2;diffuseColor.rgb*=1.+f*fd;',
  terr: 'float a=tn(vLP.xz/2.3),b=tn(vLP.xz/11.),s=tn(vec2(vLP.x/.8+vLP.z/5.,vLP.z/2.6));float gr=step(diffuseColor.r*1.12,diffuseColor.g);diffuseColor.rgb*=1.+((a-.5)*.62+(s-.5)*.42*gr)*fd+(b-.5)*.42;if(gn.y<.74){float st=abs(fract(vLP.y/1.5+b*1.6)-.5);diffuseColor.rgb*=1.-.22*smoothstep(.3,.5,st);}float fl=tn(vLP.xz/1.15+.37);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.86,.42),step(.79,fl)*gr*.55*fn);',
  road: 'float a=tn(vLP.xz/.6),b=tn(vLP.xz/8.);diffuseColor.rgb*=1.+((a-.5)*.36)*fd+(b-.5)*.26;float c=abs(tn(vLP.xz/12.+.21)-.5);diffuseColor.rgb*=1.-.15*(1.-smoothstep(.0,.005,c))*fd*smoothstep(.5,.62,tn(vLP.xz/47.));',
  stone: 'vec3 an=abs(gn);float r=floor(vLP.y/.42);vec2 uv=vec2((an.x>an.z?vLP.z:vLP.x)/.86+.5*mod(r,2.),vLP.y/.42);if(an.y>.6)uv=vLP.xz/.8;vec2 q=fract(uv);float jn=max(smoothstep(.07,.0,min(q.x,1.-q.x)),smoothstep(.12,.0,min(q.y,1.-q.y)));vec2 id=floor(uv);float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);diffuseColor.rgb*=(1.+(h-.5)*.2*fd)*(1.-.4*jn*fd);float m=tn(vLP.xz/5.+vLP.y*.07);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.4,.24),smoothstep(.52,.78,m)*(an.y>.6?.5:.26));diffuseColor.rgb*=1.+(tn(uv/2.3)-.5)*.35*fd;',
  veg: 'float a=tn(vLP.xz/1.3+vLP.y*.37);diffuseColor.rgb*=1.+(a-.5)*.7*fd;',
  none: ''
};
function withClouds(mat, kind = 'solid') {
  mat.customProgramCacheKey = () => 'v6' + kind;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, cloudU);
    let v = 'varying vec2 vCW; varying vec3 vLP; uniform float windT;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 cw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n cw = instanceMatrix * cw;\n#endif\n vLP = cw.xyz; vCW = (modelMatrix * cw).xz; }');
    if (kind === 'veg') v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec3 io = instanceMatrix[3].xyz; float hh = pow(max(transformed.y, 0.0), 1.25); float g = sin(windT * 1.1 + io.x * 0.05 + io.z * 0.04) * 0.6 + 0.6; transformed.x += (sin(windT * 1.9 + io.x * 0.7 + transformed.y * 0.6) * 0.5 + g) * hh * 0.011; transformed.z += cos(windT * 1.6 + io.z * 0.6) * hh * 0.007; }\n#endif');
    sh.vertexShader = v;
    sh.fragmentShader = 'varying vec2 vCW; varying vec3 vLP;\nuniform sampler2D cloudTex; uniform vec2 cloudOff; uniform float cloudAmt, cloudCov;\nfloat tn(vec2 p){return texture2D(cloudTex,p).r;}\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float ds = length(vViewPosition), fd = 1.0 - smoothstep(35.0, 130.0, ds), fn = 1.0 - smoothstep(12.0, 40.0, ds); vec3 gn = normalize(cross(dFdx(vLP), dFdy(vLP))); gn.y = abs(gn.y); ' + GRAIN[kind] + ' }').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float cs = texture2D(cloudTex, (vCW + cloudOff) / 2600.0).r; float k = 1.0 - cloudAmt * smoothstep(cloudCov - 0.07, cloudCov + 0.07, cs); reflectedLight.directDiffuse *= k; reflectedLight.directSpecular *= k; }');
  };
  return mat;
}
const vegMat = withClouds(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 'veg');
const solidMat = withClouds(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
const terrMat = withClouds(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 'none');
const roadMat = withClouds(new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 20, specular: 0x111111 }), 'none');
const paintMat = withClouds(new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 90, specular: 0x777777 }), 'none');
const chromeMat = withClouds(new THREE.MeshPhongMaterial({ color: 0xd8dde2, flatShading: true, shininess: 120, specular: 0xffffff }), 'none');
const litMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const glassMat = new THREE.MeshBasicMaterial({ color: 0xbfe0ee, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });

// --- 지오메트리 도우미 ---
const GR = mulberry32(SEED + 777), _c = new THREE.Color();
function P(geo, hex, m, jit = 0.07) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); geo.dispose();
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); if (m) g.applyMatrix4(m);
  const n = g.attributes.position.count, col = new Float32Array(n * 3); _c.set(hex);
  for (let f = 0; f < n; f += 3) { const k = 1 - jit + GR() * jit * 2; for (let j = 0; j < 3 && f + j < n; j++) { col[(f + j) * 3] = _c.r * k; col[(f + j) * 3 + 1] = _c.g * k; col[(f + j) * 3 + 2] = _c.b * k; } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _e.set(rx, ry, rz); _q.setFromEuler(_e); return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q, new THREE.Vector3(sx, sy, sz)); }
function merge(list) {
  let total = 0; for (const g of list) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3), col = new Float32Array(total * 3); let o = 0;
  for (const g of list) { pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.computeVertexNormals(); return out;
}
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const CYL = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const ICO = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
// 지붕은 기와 단이 겹친 톱니 모양
function saw(x0, h, lip, n) { const L = Math.hypot(x0, h), nx = h / L * lip, ny = x0 / L * lip, o = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; o.push([x0 * (1 - a) + nx, h * a + ny], [x0 * (1 - b), h * b]); } return o; }
function prism(w, h, L) { const n = w < 2.4 ? 1 : Math.min(14, Math.round(Math.hypot(w / 2, h) / 0.36)), S = n > 1 ? saw(w / 2, h, 0.055, n) : [[w / 2, 0], [0, h]]; const pts = [[w / 2, 0], ...S, ...S.slice(0, -1).reverse().map(([x, y]) => [-x, y]), [-w / 2, 0]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); return g; }
const pyramid = (w, h) => { const r = w * 0.7071, n = w < 2.6 ? 1 : Math.min(14, Math.round(Math.hypot(w / 2, h) / 0.36)), S = n > 1 ? saw(r, h, 0.07, n) : [[r, 0], [0.001, h]]; const g = new THREE.LatheGeometry([[0, 0], [r, 0], ...S].map(([x, y]) => new THREE.Vector2(Math.max(0, x), y - h / 2)), 4); g.rotateY(Math.PI / 4); return g; };
const tris = arr => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3)); return g; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// 잎맥을 따라 작은 잎들이 달린 야자수 잎 (v3: 두 배 정교)
function frond(top, ang, L, droop, leaflet, out, col) {
  const pts = [];
  for (let j = 0; j <= 9; j++) { const t = j / 9; pts.push(V3(top.x + Math.cos(ang) * L * t, top.y + 0.9 * t - droop * t * t, top.z + Math.sin(ang) * L * t)); }
  const arr = [];
  for (let j = 0; j < 9; j++) {
    const a = pts[j], b = pts[j + 1], dir = V3().subVectors(b, a).normalize(), side = V3().crossVectors(dir, V3(0, 1, 0)).normalize(), t = j / 9, w = leaflet * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.08));
    for (const sgn of [-1, 1]) { const tip = a.clone().lerp(b, 0.5).addScaledVector(side, sgn * w).add(V3(0, -w * 0.45, 0)); arr.push(a.x, a.y, a.z, b.x, b.y, b.z, tip.x, tip.y, tip.z); }
    arr.push(a.x, a.y + 0.03, a.z, b.x, b.y + 0.03, b.z, a.x, a.y - 0.03, a.z);
  }
  out.push(P(tris(arr), col, null, 0.12));
}
function leafStrip(spine, wf, lift, col, out) {
  const arr = [];
  for (let j = 0; j < spine.length - 1; j++) { const a = spine[j], b = spine[j + 1], dir = V3().subVectors(b, a).normalize(), side = V3().crossVectors(dir, V3(0, 1, 0)).normalize(); const w0 = wf(j / (spine.length - 1)), w1 = wf((j + 1) / (spine.length - 1)); const r = (p, w) => [p.clone().addScaledVector(side, -w), p.clone().add(V3(0, lift, 0)), p.clone().addScaledVector(side, w)]; const A = r(a, w0), B = r(b, w1); for (let k = 0; k < 2; k++) arr.push(...A[k].toArray(), ...A[k + 1].toArray(), ...B[k + 1].toArray(), ...A[k].toArray(), ...B[k + 1].toArray(), ...B[k].toArray()); }
  out.push(P(tris(arr), col, null, 0.1));
}

// 울퉁불퉁한 잎 덩어리와 바깥으로 뻗은 잎사귀
function leafBall(p, r, col, x, y, z, sx, sy, sz, n) {
  const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position, q = V3(), ph = GR() * 9; for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); const k = 1 + 0.13 * Math.sin(q.x * 5 + ph) * Math.cos(q.z * 6 + ph) + 0.1 * Math.sin(q.y * 7 + q.x * 3 + ph); a.setXYZ(i, q.x * k, q.y * k, q.z * k); }
  p.push(P(g, col, M(x, y, z, 0, 0, 0, r * sx, r * sy, r * sz), 0.13)); const arr = [];
  for (let k = 0; k < n * 1.5; k++) { const u = GR() * 2 - 0.75, t = GR() * 6.283, c = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), d = V3(c * Math.cos(t), clamp(u, -1, 1), c * Math.sin(t)), w = r * (0.1 + GR() * 0.08), o = V3(x + d.x * r * sx, y + d.y * r * sy, z + d.z * r * sz), s = V3().crossVectors(d, V3(0.2, 1, 0.1)).normalize(), tg = V3().crossVectors(d, s), tw = GR() * 6.283, sd = s.clone(), up = tg.clone(); s.copy(sd).multiplyScalar(Math.cos(tw)).addScaledVector(up, Math.sin(tw)); const e = o.clone().addScaledVector(d, w * 0.75).addScaledVector(sd, -Math.sin(tw) * w * 1.9).addScaledVector(up, Math.cos(tw) * w * 1.9); arr.push(o.x - s.x * w, o.y - s.y * w, o.z - s.z * w, o.x + s.x * w, o.y + s.y * w, o.z + s.z * w, e.x, e.y, e.z); }
  _c.set(col).offsetHSL(0.01, 0.04, 0.05); p.push(P(tris(arr), '#' + _c.getHexString(), null, 0.2));
}
// ============================================================
// 6. 충돌체
// ============================================================
const PROPC = new Map(), ck = (ix, iz) => (ix + 8192) * 32768 + (iz + 8192);
function addCol(x, z, r) { const k = ck(Math.floor(x / 16), Math.floor(z / 16)); let a = PROPC.get(k); if (!a) PROPC.set(k, a = []); a.push(x, z, r); }
function addBoxCol(m, w, d) { const n = Math.max(1, Math.round(Math.max(w, d) / Math.min(w, d))), r = Math.min(w, d) / 2 * 1.05, v = V3(); for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - 0.5) * (Math.max(w, d) - Math.min(w, d)); v.set(w > d ? t : 0, 0, w > d ? 0 : t).applyMatrix4(m); addCol(v.x, v.z, r); } }

// ============================================================
// 7. 식생 (지역별 수종)
// ============================================================
const VEG = {};
{
  let p = [];
  { const g = new THREE.CylinderGeometry(0.16, 0.28, 9, 8, 8, true); g.translate(0, 4.5, 0); const tp = g.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); tp.setX(i, tp.getX(i) + 1.3 * (y / 9) ** 2 + Math.sin(y * 3) * 0.015); } p.push(P(g, '#8d7a62')); }
  for (let k = 0; k < 12; k++) frond(V3(1.3, 9, 0), k / 12 * Math.PI * 2 + GR() * 0.2, 3.6 + GR(), 2.3 + GR() * 0.6, 0.55, p, k % 2 ? '#5c9a3a' : '#4b8a33');
  for (let k = 0; k < 4; k++) p.push(P(ICO(0.2, 0), '#7a8a3a', M(1.3 + Math.cos(k * 1.6) * 0.25, 8.7, Math.sin(k * 1.6) * 0.25)));
  VEG.palm = { geo: merge(p), shadow: true, r: 0.35 };
  // 토디야자(팔미라): 곧은 줄기, 부채꼴 잎 공
  p = []; p.push(P(CYL(0.22, 0.3, 13, 8), '#5a5550', M(0, 6.5, 0)));
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, el = (k % 3 - 1) * 0.5; const g = new THREE.CircleGeometry(1.5, 9, -0.9, 1.8); g.rotateY(Math.PI / 2); g.translate(0, 0, 1.6); p.push(P(g, k % 2 ? '#3f6a3a' : '#4f7a40', M(0, 13.2, 0, el, a, 0), 0.12)); }
  p.push(P(ICO(0.7, 1), '#5a5040', M(0, 13, 0)));
  VEG.toddy = { geo: merge(p), shadow: true, r: 0.32 };
  // 타마린드: 넓게 퍼지는 잎
  p = []; p.push(P(CYL(0.3, 0.5, 3.2, 7), '#6a5a48', M(0, 1.6, 0)));
  for (const [x, y, z, r] of [[0, 4.6, 0, 3.2], [2.4, 4.1, 0.8, 2.3], [-2.3, 4.3, -0.6, 2.4], [0.6, 5.3, -1.8, 2.0], [-0.8, 4.0, 2.1, 2.1]]) p.push(P(ICO(r, 1), GR() < 0.5 ? '#5a7a3a' : '#4f6f36', M(x, y, z, 0, GR() * 3, 0, 1.15, 0.6, 1.15)));
  VEG.tamarind = { geo: merge(p), shadow: true, r: 0.45 };
  // 대나무 덤불
  p = [];
  for (let k = 0; k < 11; k++) { const a = GR() * 6.28, d = GR() * 0.6, lean = 0.12 + GR() * 0.25, hgt = 7 + GR() * 4; const g = new THREE.CylinderGeometry(0.05, 0.07, hgt, 5, 6, true); g.translate(0, hgt / 2, 0); const tp = g.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), b = lean * (y / hgt) ** 2 * hgt; tp.setX(i, tp.getX(i) + Math.cos(a) * (d + b)); tp.setZ(i, tp.getZ(i) + Math.sin(a) * (d + b)); } p.push(P(g, '#8a9a4a')); for (let j = 0; j < 4; j++) { const y = hgt * (0.55 + j * 0.13), b = lean * (y / hgt) ** 2 * hgt; p.push(P(ICO(0.7 + GR() * 0.4, 0), '#6a9a3a', M(Math.cos(a) * (d + b), y, Math.sin(a) * (d + b), 0, GR() * 3, 0, 1.4, 0.5, 1))); } }
  VEG.bamboo = { geo: merge(p), shadow: true, r: 0.7 };
  // 캐수어리나(해안 소나무 닮은 나무)
  p = []; p.push(P(CYL(0.12, 0.22, 7, 6), '#6a5a4a', M(0, 3.5, 0)));
  for (let k = 0; k < 4; k++) p.push(P(new THREE.ConeGeometry(2 - k * 0.4, 2.6, 9), k % 2 ? '#3f6a4a' : '#4a7a52', M(0, 4 + k * 1.6, 0)));
  VEG.casuarina = { geo: merge(p), shadow: true, r: 0.25 };
  p = []; p.push(P(CYL(0.25, 0.42, 4.5, 7), '#7a6450', M(0, 2.25, 0)));
  p.push(P(new THREE.DodecahedronGeometry(2.8, 1), '#3d7a36', M(0, 6.2, 0, 0.2, 0.4, 0, 1.1, 0.85, 1.1)));
  p.push(P(new THREE.DodecahedronGeometry(2.1, 1), '#4b8c3c', M(1.6, 5.3, 0.8, 0.5, 0, 0.3)));
  p.push(P(new THREE.DodecahedronGeometry(1.9, 1), '#34703a', M(-1.4, 5.6, -0.9, 0, 0.7, 0)));
  VEG.jungle = { geo: merge(p), shadow: true, r: 0.5 };
  p = []; p.push(P(CYL(0.28, 0.55, 13, 7), '#b3a58f', M(0, 6.5, 0)));
  for (const [x, z] of [[0.5, 0], [-0.4, 0.4], [0, -0.5]]) p.push(P(BOX(0.5, 1.6, 0.12), '#a89a84', M(x * 1.2, 0.7, z * 1.2, 0, Math.atan2(x, z), 0)));
  p.push(P(new THREE.DodecahedronGeometry(3.2, 1), '#447a34', M(0, 14, 0, 0, 0.3, 0, 1.5, 0.45, 1.3)));
  p.push(P(new THREE.DodecahedronGeometry(2.4, 1), '#55893f', M(2.4, 13.4, 1, 0.3, 0, 0, 1.2, 0.5, 1.1)));
  VEG.emergent = { geo: merge(p), shadow: true, r: 0.6 };
  p = []; p.push(P(CYL(0.12, 0.18, 2.2, 6), '#6f5a46', M(0, 1.1, 0))); p.push(P(ICO(1.4, 1), '#5a9a44', M(0, 2.9, 0, 0, 0, 0, 1, 1.15, 1)));
  VEG.small = { geo: merge(p), shadow: true, r: 0.25 };
  p = []; p.push(P(CYL(0.14, 0.2, 1.9, 7), '#6f8a3a', M(0, 0.95, 0)));
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3, sp = []; for (let j = 0; j <= 6; j++) { const t = j / 6; sp.push(V3(Math.cos(a) * 2.2 * t, 1.8 + 1.4 * t - 1.2 * t * t, Math.sin(a) * 2.2 * t)); } leafStrip(sp, t => 0.06 + 0.44 * Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.07, k % 2 ? '#86c04c' : '#74b043', p); }
  VEG.banana = { geo: merge(p), shadow: true, r: 0.25 };
  VEG.bush = { geo: merge([P(ICO(1, 1), '#4f8f3a', M(0, 0.55, 0, 0, 0, 0, 1.35, 0.8, 1.35)), P(ICO(0.7, 1), '#5c9c42', M(0.6, 0.5, 0.3))]), shadow: true };
  const blades = []; for (let k = 0; k < 5; k++) { const a = k * 1.3, bx = Math.cos(a) * 0.12, bz = Math.sin(a) * 0.12; blades.push(P(tris([bx - 0.05, 0, bz, bx + 0.05, 0, bz, bx * 2.4, 0.5 + k * 0.06, bz * 2.4]), k % 2 ? '#7fb04a' : '#6aa040', null, 0.1)); }
  VEG.grass = { geo: merge(blades), shadow: false };
  VEG.petal = { geo: merge([P(tris([-0.14, 0.05, -0.1, 0.16, 0.05, -0.06, 0.02, 0.07, 0.17]), '#ffffff', null, 0)]), shadow: false };
  VEG.rock = { geo: merge([P(new THREE.DodecahedronGeometry(1, 1), '#a9a395', M(0, 0.3, 0, 0, 0, 0, 1.4, 0.8, 1.1))]), shadow: true, r: 1.0 };
  VEG.rice = { geo: merge([P(tris([-0.08, 0, 0, 0.08, 0, 0, 0, 0.6, 0.05, 0, 0, -0.08, 0, 0, 0.08, 0.05, 0.55, 0]), '#8ac04a', null, 0.12)]), shadow: false };
}
// 가까운 청크에서만 쓰는 정교한 모형 (멀리는 위의 가벼운 모형)
const VEG_HI = {};
{
  let p = []; const trunk = (r0, r1, h, col, bend = 0, seg = 9) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 12, true); g.translate(0, h / 2, 0); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = 1 + 0.09 * Math.sin(y * 7) + (y < 0.5 ? (0.5 - y) * 0.9 : 0); a.setX(i, a.getX(i) * k + bend * (y / h) ** 2); a.setZ(i, a.getZ(i) * k); } p.push(P(g, col, null, 0.12)); };
  const limb = (x, y, z, l, ry, rz, r = 0.09, c = '#6f5c48') => p.push(P(CYL(r * 0.6, r, l, 6), c, M(x, y, z, 0, ry, rz)));
  trunk(0.28, 0.16, 9, '#8d7a62', 1.3, 10); for (let k = 0; k < 16; k++) frond(V3(1.3, 9, 0), k / 16 * 6.283 + GR() * 0.2, 3.3 + GR() * 1.2, 1.7 + (k % 3) * 0.75, 0.6, p, ['#5c9a3a', '#4b8a33', '#6aa844'][k % 3]);
  for (let k = 0; k < 14; k++) frond(V3(1.3, 9.02, 0), k / 14 * 6.283 + 0.2, 2.6 + GR(), 0.5 + GR() * 0.6, 0.45, p, k % 2 ? '#7ab84a' : '#5a9a3a'); for (let k = 0; k < 7; k++) p.push(P(ICO(0.19, 1), k % 2 ? '#8a9a3a' : '#a8843a', M(1.3 + Math.cos(k) * 0.3, 8.65 - (k % 2) * 0.15, Math.sin(k) * 0.3))); VEG_HI.palm = merge(p);
  p = []; trunk(0.5, 0.3, 3.2, '#6a5a48'); for (let k = 0; k < 6; k++) limb(Math.cos(k) * 0.9, 3.4, Math.sin(k) * 0.9, 2.4, -k, 0.9, 0.13); for (const [x, y, z, r] of [[0, 4.6, 0, 2.9], [2.4, 4.1, 0.8, 2.1], [-2.3, 4.3, -0.6, 2.2], [0.6, 5.3, -1.8, 1.9], [-0.8, 4.0, 2.1, 2.0], [1.4, 5.1, 1.6, 1.6]]) leafBall(p, r, GR() < 0.5 ? '#5f843c' : '#527639', x, y, z, 1.15, 0.6, 1.15, 90); VEG_HI.tamarind = merge(p);
  p = []; trunk(0.42, 0.24, 4.6, '#7a6450'); for (let k = 0; k < 5; k++) limb(Math.cos(k * 1.3) * 0.7, 4.3, Math.sin(k * 1.3) * 0.7, 1.9, -k * 1.3, 0.8, 0.11); for (const [r, c, x, y, z] of [[2.5, '#3f8038', 0, 6.3, 0], [1.9, '#4f9440', 1.7, 5.4, 0.8], [1.8, '#37743a', -1.5, 5.6, -0.9], [1.5, '#5aa048', -0.6, 7.3, 1], [1.4, '#468a3c', 0.9, 5.1, -1.7]]) leafBall(p, r, c, x, y, z, 1.05, 0.88, 1.05, 100); VEG_HI.jungle = merge(p);
  p = []; trunk(0.18, 0.1, 2.3, '#6f5a46'); leafBall(p, 1.25, '#5fa048', 0, 2.9, 0, 1, 1.1, 1, 110); leafBall(p, 0.75, '#74b456', 0.6, 3.5, 0.3, 1, 1, 1, 60); leafBall(p, 0.7, '#4f8e3e', -0.6, 2.4, -0.4, 1, 1, 1, 50); VEG_HI.small = merge(p);
  p = []; trunk(0.24, 0.07, 9.4, '#6a5a4a'); for (let k = 0; k < 11; k++) { const y = 2.4 + k * 0.62, rr = 2.0 * (1 - k / 12.5), n = 11, a = []; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + k * 0.7, t1 = t + 0.42, tm = t + 0.21; a.push(Math.cos(t) * 0.1, y + 0.55, Math.sin(t) * 0.1, Math.cos(t1) * rr * 0.72, y + 0.02, Math.sin(t1) * rr * 0.72, Math.cos(tm) * rr * 1.12, y - 0.4, Math.sin(tm) * rr * 1.12, Math.cos(t) * 0.1, y + 0.55, Math.sin(t) * 0.1, Math.cos(tm) * rr * 1.12, y - 0.4, Math.sin(tm) * rr * 1.12, Math.cos(t) * rr * 0.72, y + 0.02, Math.sin(t) * rr * 0.72); } p.push(P(tris(a), ['#3f6a4a', '#4a7a52', '#38624a'][k % 3], null, 0.14)); } VEG_HI.casuarina = merge(p);
  p = []; for (const [x, z] of [[0, 0], [0.5, 0.35]]) { p.push(P(CYL(0.12, 0.19, 1.9, 9), '#7a963e', M(x, 0.95, z))); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + x, sp = []; for (let j = 0; j <= 9; j++) { const t = j / 9; sp.push(V3(x + Math.cos(a) * 2.1 * t, 1.8 + 1.5 * t - 1.35 * t * t, z + Math.sin(a) * 2.1 * t)); } leafStrip(sp, t => 0.05 + (0.4 + 0.05 * Math.sin(t * 40)) * Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.08, ['#86c04c', '#74b043', '#98cc5a'][k % 3], p); } } p.push(P(ICO(0.16, 1), '#8a2a4a', M(0.45, 1.5, 0, 0, 0, 0, 1, 1.8, 1))); for (let k = 0; k < 8; k++) p.push(P(BOX(0.06, 0.24, 0.06), '#b8c83a', M(0.4 + Math.cos(k) * 0.14, 1.85, Math.sin(k) * 0.14, 0.3, k, 0.4))); VEG_HI.banana = merge(p);
  p = []; leafBall(p, 0.95, '#549640', 0, 0.55, 0, 1.3, 0.78, 1.3, 80); leafBall(p, 0.62, '#64a848', 0.65, 0.5, 0.35, 1, 1, 1, 46); leafBall(p, 0.5, '#478438', -0.6, 0.42, -0.4, 1, 1, 1, 36); VEG_HI.bush = merge(p);
  p = []; trunk(0.55, 0.26, 13, '#b3a58f'); for (let k = 0; k < 5; k++) p.push(P(BOX(0.7, 2, 0.13), '#a89a84', M(Math.cos(k * 1.26) * 0.55, 0.8, Math.sin(k * 1.26) * 0.55, 0, -k * 1.26, 0.18))); for (let k = 0; k < 7; k++) limb(Math.cos(k) * 1.3, 13, Math.sin(k) * 1.3, 3.2, -k, 1.15, 0.12, '#a89a84'); for (const [r, c, x, y, z] of [[2.6, '#4a8438', 0, 14.1, 0], [2.1, '#5b9343', 2.7, 13.5, 1], [2.1, '#437a36', -2.4, 13.7, -1.2], [1.8, '#5f9a48', 0.5, 13.6, -2.6], [1.7, '#4d8a3a', -0.8, 13.5, 2.5]]) leafBall(p, r, c, x, y, z, 1.3, 0.46, 1.25, 90); VEG_HI.emergent = merge(p);
  p = []; for (let k = 0; k < 16; k++) { const a = GR() * 6.28, d = GR() * 0.7, lean = 0.12 + GR() * 0.28, hgt = 6.5 + GR() * 4.5; const g = new THREE.CylinderGeometry(0.045, 0.065, hgt, 6, 9, true); g.translate(0, hgt / 2, 0); const tp = g.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), b = lean * (y / hgt) ** 2 * hgt; tp.setX(i, tp.getX(i) + Math.cos(a) * (d + b)); tp.setZ(i, tp.getZ(i) + Math.sin(a) * (d + b)); } p.push(P(g, k % 2 ? '#94a650' : '#7f9444')); const L = []; for (let j = 0; j < 26; j++) { const y = hgt * (0.42 + GR() * 0.58), b = lean * (y / hgt) ** 2 * hgt, x = Math.cos(a) * (d + b), z = Math.sin(a) * (d + b), t = GR() * 6.28, l = 0.55 + GR() * 0.5; L.push(x, y, z, x + Math.cos(t + 0.25) * l * 0.5, y + 0.05, z + Math.sin(t + 0.25) * l * 0.5, x + Math.cos(t) * l, y - 0.28, z + Math.sin(t) * l); } p.push(P(tris(L), k % 3 ? '#76a63e' : '#8aba4c', null, 0.18)); } VEG_HI.bamboo = merge(p);
  p = []; for (let k = 0; k < 15; k++) { const a = k * 2.4, d = 0.05 + (k % 5) * 0.07, bx = Math.cos(a) * d, bz = Math.sin(a) * d, h = 0.32 + (k % 4) * 0.13, w = 0.032, l = 1.4 + (k % 3) * 0.6; p.push(P(tris([bx - w, 0, bz, bx + w, 0, bz, bx * l + w * 0.6, h * 0.6, bz * l, bx - w, 0, bz, bx * l + w * 0.6, h * 0.6, bz * l, bx * l - w * 0.6, h * 0.6, bz * l, bx * l - w * 0.6, h * 0.6, bz * l, bx * l + w * 0.6, h * 0.6, bz * l, bx * l * 1.7, h, bz * l * 1.7]), ['#7fb04a', '#6aa040', '#94c25a'][k % 3], null, 0.12)); } VEG_HI.grass = merge(p);
  p = []; for (let k = 0; k < 9; k++) { const a = k * 0.7, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05, h = 0.45 + (k % 3) * 0.12; p.push(P(tris([x - 0.018, 0, z, x + 0.018, 0, z, x * 5, h, z * 5]), k % 3 ? '#8ac04a' : '#a6cf5c', null, 0.12)); if (k % 3 === 0) p.push(P(BOX(0.025, 0.12, 0.025), '#d9c25a', M(x * 4.6, h * 0.92, z * 4.6, 0.3, a, 0.3))); } VEG_HI.rice = merge(p);
  p = []; { const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes.position, q = V3(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); const k = 0.95 + 0.14 * Math.sin(q.x * 4 + 1) * Math.cos(q.y * 5) + 0.08 * Math.sin(q.z * 9); a.setXYZ(i, q.x * k * 1.4, q.y * k * 0.8, q.z * k * 1.1); } p.push(P(g, '#a9a395', M(0, 0.3, 0), 0.1)); for (let k = 0; k < 6; k++) p.push(P(ICO(0.16 + (k % 3) * 0.08, 0), k % 2 ? '#98927f' : '#7d9458', M(Math.cos(k) * 1.4, 0.06, Math.sin(k) * 1.2))); } VEG_HI.rock = merge(p);
}


// ============================================================
// ============================================================
// 8. 지형 색 · 청크
// ============================================================
const CH = 160; let VIEW_R = 7; const NEAR_R = 3.0;
const chunks = new Map(), chunkGroup = new THREE.Group(); scene.add(chunkGroup);
const G0 = R.ground;
const C_ = { deep: [0.10, 0.36, 0.45], shallow: R.climate === 'dry' ? [0.42, 0.55, 0.48] : [0.35, 0.70, 0.72], foam: [0.93, 0.95, 0.92], jungle: [0.22, 0.46, 0.22], laterite: G0.shoulder, sand: G0.sand, rock: G0.rock, grassA: G0.grassA, grassB: G0.grassB, dry: G0.dry, orange: [0.80, 0.55, 0.38] };
const FIELD_C = R.climate === 'dry' ? [[0.74, 0.64, 0.38], [0.62, 0.60, 0.30], [0.55, 0.42, 0.28], [0.68, 0.70, 0.36]] : [[0.40, 0.72, 0.30], [0.55, 0.78, 0.32], [0.36, 0.55, 0.58], [0.66, 0.74, 0.30]];
const VEG_C = [[0.36, 0.26, 0.17], [0.42, 0.62, 0.25], [0.33, 0.24, 0.16], [0.36, 0.56, 0.28]];
function mix3(a, b, t, o) { o[0] = lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); o[2] = lerp(a[2], b[2], t); return o; }
const _tc = [0, 0, 0];
function tColor(x, z, h, ny) {
  const o = _tc; baseH(x, z); const sand = SURF.sand, shore = SURF.shore;
  if (SURF.tarn) { o[0] = 0.62; o[1] = 0.66; o[2] = 0.52; return o; }
  if (h < -0.15) mix3(C_.shallow, C_.deep, clamp(-h / 9, 0, 1), o);
  else if (shore > 0.85 && h < 0.8) mix3(C_.foam, C_.sand, 0.45, o);
  else if (sand > 0.3 && ny > 0.55) mix3(C_.grassA, C_.sand, clamp(sand * 1.3, 0, 1), o);
  else if (ny < 0.62) { const st = N3(x * 0.03, h * 0.09); mix3(C_.rock, C_.orange, smoothstep(0.2, 0.6, st) * 0.6, o); if (ny > 0.48) mix3(o, C_.jungle, 0.4, o); }
  else {
    const n = N2(x * 0.008, z * 0.008) * 0.5 + 0.5; mix3(C_.grassA, C_.grassB, n, o);
    const dr = smoothstep(0.2, 0.6, N1(x * 0.004 + 9, z * 0.004)); if (dr > 0) mix3(o, C_.dry, dr * 0.5, o);
    if (h > 25 && ny > 0.8) mix3(o, R.climate === 'dry' ? C_.dry : C_.jungle, clamp((h - 25) / 80, 0, 0.5), o);
    const q = roadQuery(x, z);
    if (q && Math.abs(q.lat) > q.hw + 8) { const f = fieldAt(x, z, q.sec); if (f > 0) { const c = SECS[q.sec].fields === 2 ? VEG_C[(f + Math.floor((x * 0.8 + z * 0.6) / 6.5)) & 3] : FIELD_C[f - 1]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; } else if (f < 0) mix3(o, C_.laterite, 0.35, o); }
  }
  baseH(x, z); const ash = SURF.ash, pale = SURF.pale, rib = SURF.rib || 0, vf = SURF.f || 0;
  if (ash === 1) { const t = 0.5 + rib * 0.09; o[0] = t + 0.03; o[1] = t; o[2] = t - 0.03; }
  else if (ash === 2) { const g = smoothstep(-0.2, 0.7, rib + N2(x * 0.03, z * 0.03)); o[0] = lerp(0.44, 0.42, g); o[1] = lerp(0.40, 0.52, g); o[2] = lerp(0.34, 0.27, g); }
  else if (ash === 3) { const t = 0.44 + rib * 0.06, k = smoothstep(0.45, 0.68, vf); o[0] = lerp(o[0], t + 0.03, k); o[1] = lerp(o[1], t, k); o[2] = lerp(o[2], t - 0.01, k); }
  if (pale > 0.1) { const n = N2(x * 0.12, z * 0.12); mix3(o, n > 0.25 ? [0.86, 0.80, 0.42] : [0.84, 0.82, 0.76], clamp(pale * 1.4, 0, 1), o); }
  if (x > 730 && !ash && sand < 0.3 && ny > 0.5) mix3(o, [0.60, 0.63, 0.33], 0.5 * smoothstep(730, 900, x), o);
  if (h > 0.3 && ny > 0.86) { const q = roadQuery(x, z); if (q) { const st = SECS[q.sec].style, al = Math.abs(q.lat); if ((st === 'malioboro' || st === 'city') && al < q.hw + SW + 0.8) { const t = ((Math.floor(x * 0.8) + Math.floor(z * 0.8)) & 1) ? 0.6 : 0.56; o[0] = t + 0.02; o[1] = t; o[2] = t - 0.03; } else if (al < q.hw + 2.3) mix3(o, C_.laterite, 0.85, o); } }
  if (h > 0.3) { const S = inSquare(x, z, 2); if (S) { const g = N2(x * 0.05, z * 0.05) * 0.04; o[0] = 0.76 + g; o[1] = 0.70 + g; o[2] = 0.56 + g; } }
  if (TER.t > 0.3) { mix3(o, [0.36, 0.50, 0.18], smoothstep(0.3, 0.7, TER.t), o); return o; }
  { const l = o[0] * 0.3 + o[1] * 0.5 + o[2] * 0.2, g = clamp((o[1] - Math.max(o[0], o[2])) * 2.2, 0, 1) * 0.32; o[0] = lerp(o[0], l * 1.02, g) ; o[1] = lerp(o[1], l, g) * (1 - g * 0.22); o[2] = lerp(o[2], l * 0.82, g); }
  return o;
}
function buildTerrain(ix, iz, lod) {
  const n = lod ? 9 : 32, cs = CH / n, x0 = ix * CH, z0 = iz * CH, W = n + 1;
  const vx = new Float32Array(W * W), vz = new Float32Array(W * W), vh = new Float32Array(W * W);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const k = j * W + i; let x = x0 + i * cs, z = z0 + j * cs;
    if (i > 0 && i < n && j > 0 && j < n) { const gx = Math.round(x / cs), gz = Math.round(z / cs); x += ((hashInt(gx, gz, SEED) & 1023) / 1023 - 0.5) * cs * 0.5; z += ((hashInt(gz, gx, SEED + 9) & 1023) / 1023 - 0.5) * cs * 0.5; }
    vx[k] = x; vz[k] = z; vh[k] = H(x, z); if (TER.t > 0.02) vh[k] -= 2.6 * TER.t;
  }
  const triCount = n * n * 2 + n * 8, pos = new Float32Array(triCount * 9), col = new Float32Array(triCount * 9); let o = 0;
  const tri = (a, b, c) => {
    const ax = vx[a], ay = vh[a], az = vz[a], bx = vx[b], by = vh[b], bz = vz[b], cx = vx[c], cy = vh[c], cz = vz[c];
    const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az, nx = uy * wz - uz * wy, nyy = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const ny = Math.abs(nyy) / (Math.hypot(nx, nyy, nz) || 1), cc = tColor((ax + bx + cx) / 3, (az + bz + cz) / 3, (ay + by + cy) / 3, ny);
    const jit = 0.95 + ((hashInt(Math.round(ax * 3), Math.round(az * 3), 5) & 255) / 255) * 0.1;
    pos[o] = ax; pos[o + 1] = ay; pos[o + 2] = az; pos[o + 3] = bx; pos[o + 4] = by; pos[o + 5] = bz; pos[o + 6] = cx; pos[o + 7] = cy; pos[o + 8] = cz;
    for (let j = 0; j < 3; j++) { col[o + j * 3] = cc[0] * jit; col[o + j * 3 + 1] = cc[1] * jit; col[o + j * 3 + 2] = cc[2] * jit; } o += 9;
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (hashInt(i + ix * n, j + iz * n, 3) & 1) { tri(a, c, b); tri(b, c, d); } else { tri(a, c, d); tri(a, d, b); } }
  const skirt = (a, b) => { const cc = tColor((vx[a] + vx[b]) / 2, (vz[a] + vz[b]) / 2, (vh[a] + vh[b]) / 2, 0.9).slice(); pos.set([vx[a], vh[a], vz[a], vx[b], vh[b], vz[b], vx[b], vh[b] - 14, vz[b]], o); for (let j = 0; j < 3; j++) col.set(cc, o + j * 3); o += 9; pos.set([vx[a], vh[a], vz[a], vx[b], vh[b] - 14, vz[b], vx[a], vh[a] - 14, vz[a]], o); for (let j = 0; j < 3; j++) col.set(cc, o + j * 3); o += 9; };
  for (let i = 0; i < n; i++) { skirt(i, i + 1); skirt(n * W + i + 1, n * W + i); skirt(i * W, (i + 1) * W); skirt((i + 1) * W + n, i * W + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, terrMat); mesh.receiveShadow = true; mesh.castShadow = false; return mesh;
}
const _m4 = new THREE.Matrix4(), _p3 = V3(), _s3 = V3(), _q2 = new THREE.Quaternion(), _qy = new THREE.Quaternion(), _ql = new THREE.Quaternion(), _col = new THREE.Color(), _Y = V3(0, 1, 0), _Z = V3(0, 0, 1);
function chunkNearRoad(ix, iz) { for (const [a, b] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) if (roadQuery((ix + a) * CH, (iz + b) * CH)) return true; return false; }
const VW = R.veg;
function buildVeg(ix, iz, lod, group, cols) {
  const r = mulberry32(hashInt(ix, iz, SEED + 31)), x0 = ix * CH, z0 = iz * CH, L = {}; for (const k in VEG) L[k] = [];
  const near = chunkNearRoad(ix, iz), clr = R.clear.filter(c => c[0] > x0 - c[2] && c[0] < x0 + CH + c[2] && c[1] > z0 - c[2] && c[1] < z0 + CH + c[2]), clear = (x, z) => clr.some(c => (x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2] * c[2]);
  const info = (x, z) => { const q = roadQuery(x, z), h = H(x, z); const s = { h, dist: q ? Math.abs(q.lat) : 999, hw: q ? q.hw : 3, sec: q ? q.sec : -1, view: q ? inView(q.s, q.lat) : false, field: q && Math.abs(q.lat) > q.hw + 8 ? fieldAt(x, z, q.sec) : 0, sand: 0, water: 0 }; baseH(x, z); s.sand = SURF.sand; s.water = SURF.water; s.bare = SURF.ash || SURF.pale > 0.1 || (SURF.sand > 0.3 && x > 730); s.town = q && q.dist < 60 && SECS[q.sec] && URBAN(SECS[q.sec].style); s.dense = q && q.dist < 70 && SECS[q.sec] && (SECS[q.sec].style === 'malioboro' || SECS[q.sec].style === 'city'); s.sq = !!inSquare(x, z, 6) || clear(x, z); return s; };
  const sink = (x, z, h, rad) => Math.min(h, H(x + rad, z), H(x - rad, z), H(x, z + rad), H(x, z - rad)) - 0.15;
  const add = (type, x, y, z, sc, lean, tint) => { L[type].push([x, y, z, r() * Math.PI * 2, sc, lean, tint]); if (!lod && VEG[type].r) cols.push(x, z, VEG[type].r * sc); };
  const scatter = (count, fn) => { for (let i = 0; i < count; i++) fn(x0 + r() * CH, z0 + r() * CH); };
  const pickTree = (s) => {
    if (s.h > 42) { const t = r(); return t < 0.55 ? 'casuarina' : t < 0.8 ? 'small' : 'jungle'; }
    const w = [['palm', VW.palm * (s.h < 30 ? 1 : 0.3)], ['toddy', VW.toddy], ['tamarind', VW.tamarind], ['bamboo', VW.bamboo * 0.5], ['jungle', VW.jungle], ['small', VW.small], ['emergent', VW.emergent * (s.h > 8 ? 1 : 0)], ['casuarina', VW.casuarina * (s.sand > 0.2 ? 3 : 0.05)]];
    let tot = 0; for (const [, v] of w) tot += v; let t = r() * tot; for (const [k, v] of w) { t -= v; if (t <= 0) return k; } return 'small';
  };
  scatter(lod ? 110 : 320, (x, z) => {
    const s = info(x, z); if (s.h < 0.8 || s.water || s.dist < s.hw + (s.dense ? 7 : 4) || s.view || s.sq || s.bare) return; if (s.dense && r() < 0.85) return;
    let p = 0.32 * VW.density; if (s.field > 0) p = 0.006; else if (s.field < 0) p = 0.05; if (s.town) p *= 0.45;
    p *= 0.35 + 1.1 * smoothstep(-0.35, 0.45, fbm(N3, x * 0.006, z * 0.006, 2)); if (lod) p *= 0.7;
    if (r() > p) return;
    if (Math.abs(H(x + 2.5, z) - s.h) / 2.5 > 1.2 && r() < 0.8) return;
    const type = s.field < 0 && VW.toddy ? 'toddy' : s.field < 0 && VW.palm ? 'palm' : pickTree(s);
    const sc = type === 'emergent' ? 0.8 + r() * 0.5 : type === 'toddy' ? 0.8 + r() * 0.4 : 0.6 + r() * 0.8;
    add(type, x, sink(x, z, s.h, 0.9), z, sc, type === 'palm' ? 0.08 + r() * 0.15 : 0.04, 0.8 + r() * 0.35);
  });
  if (!lod) {
    scatter(150, (x, z) => { const s = info(x, z); if (s.h < 1 || s.water || s.dist < s.hw + 3.5 || s.field > 0 || s.view || s.bare || s.h > 45) return; if (r() < (s.town ? 0.22 : 0.08) * VW.banana) add('banana', x, sink(x, z, s.h, 0.4), z, 0.8 + r() * 0.5, 0.05, 0.9 + r() * 0.2); });
    scatter(520, (x, z) => { const s = info(x, z); if (s.h < 1 || s.water || s.dist < s.hw + (s.dense ? 7 : 2.6) || s.field > 0 || s.sq || s.bare) return; if (r() < 0.26 * VW.bushes * (s.view ? 0.4 : 1)) add('bush', x, s.h - 0.1, z, 0.5 + r() * 0.9, 0, 0.85 + r() * 0.3); });
    scatter(40, (x, z) => { const s = info(x, z); if (s.dist < s.hw + 3 || s.water || s.town || s.sq || s.sand > 0.3) return; if (r() < (s.h > 20 ? 0.3 : s.sand > 0.5 ? 0.15 : 0.04)) add('rock', x, s.h - 0.2, z, 0.5 + r() * 1.6, 0, 0.9 + r() * 0.2); });
    if (near) {
      for (let j = 0; j < 62; j++) for (let i = 0; i < 62; i++) {
        const x = x0 + (i + r()) * 2.58, z = z0 + (j + r()) * 2.58, q = roadQuery(x, z); if (!q) continue;
        const ad = Math.abs(q.lat), st = SECS[q.sec].style; if (ad < q.hw + ((st === 'malioboro' || st === 'city') ? SW + 1.4 : 1.7) || ad > 90 || inSquare(x, z, 4) || clear(x, z)) continue; baseH(x, z); if (TER.t > 0.3) continue;
        const f = ad > q.hw + 8 ? fieldAt(x, z, q.sec) : 0, h = H(x, z); if (h < 0.9) continue; baseH(x, z); if (SURF.water || SURF.ash || SURF.pale > 0.1 || SURF.sand > 0.2) continue;
        if (f > 0 && SECS[q.sec].fields === 2) { if (f !== 3 && r() < 0.16) add('bush', x, h - 0.12, z, 0.24 + r() * 0.12, 0, f === 1 ? 1.25 : 1); continue; }
        if (f > 0 && (f !== 3 || R.climate === 'dry')) { if (r() < 0.75) add('rice', x, h, z, 0.8 + r() * 0.5, 0, R.climate === 'dry' ? 0.75 + r() * 0.2 : 0.9 + r() * 0.2); continue; }
        if (ad > 55) continue;
        if (r() < 0.5) add('grass', x, h, z, 0.7 + r() * 0.8, 0, R.climate === 'dry' ? 0.9 : 0.85 + r() * 0.3);
        else if (r() < 0.1) add('petal', x, h, z, 0.8 + r() * 0.8, 0, r() < 0.7 ? 1 : r() < 0.5 ? 2 : 3);
      }
    }
  }
  for (const type in L) {
    const arr = L[type]; if (!arr.length) continue;
    const im = new THREE.InstancedMesh(VEG[type].geo, vegMat, arr.length); im.userData.type = type;
    arr.forEach((a, k) => {
      _qy.setFromAxisAngle(_Y, a[3]); _ql.setFromAxisAngle(_Z, a[5] * (type === 'palm' ? 1 : (r() - 0.5) * 2)); _q2.multiplyQuaternions(_ql, _qy);
      _s3.set(a[4], a[4] * (type === 'jungle' || type === 'tamarind' ? 0.85 + r() * 0.3 : 1), a[4]); if (type === 'petal') _s3.set(a[4], 1, a[4]);
      _m4.compose(_p3.set(a[0], a[1], a[2]), _q2, _s3); im.setMatrixAt(k, _m4);
      if (type === 'petal') _col.set(a[6] === 1 ? '#ffffff' : a[6] === 2 ? '#ffd76a' : '#f7a8c0');
      else if (type === 'rice' && R.climate === 'dry') _col.setRGB(a[6] * 1.1, a[6], a[6] * 0.55);
      else _col.setRGB(a[6], a[6] * (0.96 + r() * 0.08), a[6] * (0.9 + r() * 0.15));
      im.setColorAt(k, _col);
    });
    im.castShadow = VEG[type].shadow && lod === 0; im.receiveShadow = false; im.computeBoundingSphere(); group.add(im);
  }
}
function buildChunk(ix, iz, lod) { const g = new THREE.Group(), cols = []; g.add(buildTerrain(ix, iz, lod)); buildVeg(ix, iz, lod, g, cols); return { g, cols }; }
function disposeGroup(g) { g.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh) o.geometry.dispose(); }); }
function chunkJobs(px, pz) {
  const cx = px / CH, cz = pz / CH, jobs = [], Rr = VIEW_R;
  for (let iz = Math.floor(cz - Rr); iz <= Math.floor(cz + Rr); iz++) for (let ix = Math.floor(cx - Rr); ix <= Math.floor(cx + Rr); ix++) {
    const d = Math.hypot(ix + 0.5 - cx, iz + 0.5 - cz); if (d > Rr) continue;
    const lod = d < NEAR_R ? 0 : 1, key = ix + ',' + iz, c = chunks.get(key); if (!c || c.lod !== lod) jobs.push({ ix, iz, lod, key, d: d + (c ? 0.6 : 0) });
  }
  jobs.sort((a, b) => a.d - b.d); return jobs;
}
function runJob(j) { const b = buildChunk(j.ix, j.iz, j.lod), old = chunks.get(j.key); if (old) { chunkGroup.remove(old.g); disposeGroup(old.g); } chunkGroup.add(b.g); chunks.set(j.key, { g: b.g, lod: j.lod, ix: j.ix, iz: j.iz, cols: b.cols }); }
function updateChunks(px, pz, budget) {
  const t0 = performance.now(), jobs = chunkJobs(px, pz);
  for (const j of jobs) { runJob(j); if (performance.now() - t0 > budget) break; }
  const cx = px / CH, cz = pz / CH;
  for (const [k, c] of chunks) if (Math.hypot(c.ix + 0.5 - cx, c.iz + 0.5 - cz) > VIEW_R + 1.5) { chunkGroup.remove(c.g); disposeGroup(c.g); chunks.delete(k); }
  // 가까운 청크는 정교한 식생 모형으로 바꿔 끼움
  const HR = quality ? 0.95 : 0; let swaps = 0; for (const [, c] of chunks) { const hi = c.lod === 0 && Math.hypot(c.ix + 0.5 - cx, c.iz + 0.5 - cz) < HR; if (!!c.hi === hi || swaps > 1) continue; swaps++; c.hi = hi; c.g.traverse(o => { if (o.isInstancedMesh) { const t = o.userData.type; if (VEG_HI[t]) o.geometry = hi ? VEG_HI[t] : VEG[t].geo; } }); }
  return jobs.length;
}
const _hit = { nx: 0, nz: 0, depth: 0 };
function collide(x, z, rad) {
  let best = 0;
  const test = (cx, cz, cr) => { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), pen = rad + cr - d; if (pen > best) { best = pen; _hit.nx = dx / (d || 1); _hit.nz = dz / (d || 1); _hit.depth = pen; } };
  const ix = Math.floor(x / 16), iz = Math.floor(z / 16);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const arr = PROPC.get(ck(ix + a, iz + b)); if (arr) for (let i = 0; i < arr.length; i += 3) test(arr[i], arr[i + 1], arr[i + 2]); }
  const c = chunks.get(Math.floor(x / CH) + ',' + Math.floor(z / CH));
  if (c && c.cols) for (let i = 0; i < c.cols.length; i += 3) { const dx = x - c.cols[i]; if (dx > 4 || dx < -4) continue; test(c.cols[i], c.cols[i + 1], c.cols[i + 2]); }
  return best > 0 ? _hit : null;
}


// ============================================================
// 9. 도로 메시: 구간마다, 시내는 연석과 보도 · 교차점은 둥근 포장
// ============================================================
const roadGroup = new THREE.Group(); scene.add(roadGroup);
{
  const asph = [0.40, 0.40, 0.41], patchD = [0.30, 0.31, 0.33], patchL = [0.44, 0.44, 0.45], white = [0.93, 0.93, 0.9], yellow = [0.95, 0.76, 0.25], conc = [0.70, 0.70, 0.68], curb = [0.78, 0.78, 0.74], tile = [0.62, 0.6, 0.57];
  const shoulder = R.ground.shoulder;
  for (const E of EDGES) {
    const st = SECS[E.road].style, urban = st === 'malioboro' || st === 'city', track = st === 'sand', pos = [], col = [];
    for (let i = E.a; i < E.b; i++) {
      const s = RSS[i], br = RB[i] || RB[i + 1], hw0 = RW[i], nearNode = RNODE[i] < hw0 + 7, dash = !nearNode && (Math.floor(s / 3) % 3) === 0, edgeLine = RNODE[i] > hw0 + 2;
      const ph = hashInt(Math.floor(s / 14), E.road, SEED) & 255, patch = ph < 24 ? patchD : ph > 234 ? patchL : null, A = patch || asph;
      let lats, cols, ys;
      if (urban && !br) { lats = hw => [-hw - SW, -hw - 0.25, -hw - 0.25, -hw, -hw + 0.15, -0.07, 0.07, hw - 0.15, hw, hw + 0.25, hw + 0.25, hw + SW]; ys = [0.18, 0.18, 0, 0, 0, 0, 0, 0, 0, 0, 0.18, 0.18]; cols = [tile, curb, A, edgeLine ? white : A, A, dash ? white : A, A, edgeLine ? white : A, A, curb, tile]; }
      else { lats = hw => [-hw - 1.25, -hw, -hw + 0.15, -0.07, 0.07, hw - 0.15, hw, hw + 1.25]; ys = [-0.14, 0, 0, 0, 0, 0, 0, -0.14].map(v => br ? 0 : v); cols = [br ? conc : shoulder, edgeLine ? white : A, A, dash ? white : A, A, edgeLine ? white : A, br ? conc : shoulder]; }
      if (track) { const a = [0.50, 0.45, 0.39], b = [0.42, 0.38, 0.33]; cols = [a, a, b, a, b, a, a]; ys = ys.map((v, q) => q === 0 || q === 7 ? -0.2 : 0); }
      for (let k = 0; k < cols.length; k++) {
        const pts = [];
        for (const pi of [i, i + 1]) { const h = RH[pi], rx = -Math.cos(h), rz = Math.sin(h), L = lats(RW[pi]); for (const kk of [k, k + 1]) { const of = L[kk]; pts.push([RX[pi] + rx * of, RE[pi] + ys[kk] - (urban ? 0 : Math.abs(of) * 0.012), RZ[pi] + rz * of]); } }
        const [a, b, c, d] = pts; pos.push(...a, ...b, ...c, ...b, ...d, ...c);
        const cc = cols[k], j = 0.97 + ((hashInt(i, k, 1) & 255) / 255) * 0.06; for (let v = 0; v < 6; v++) col.push(cc[0] * j, cc[1] * j, cc[2] * j);
      }
      if (br) { const h = RH[i], rx = -Math.cos(h), rz = Math.sin(h), hw = RW[i] + 1.25, h2 = RH[i + 1], rx2 = -Math.cos(h2), rz2 = Math.sin(h2), hw2 = RW[i + 1] + 1.25; for (const sg of [-1, 1]) { const a = [RX[i] + rx * hw * sg, RE[i], RZ[i] + rz * hw * sg], b = [RX[i + 1] + rx2 * hw2 * sg, RE[i + 1], RZ[i + 1] + rz2 * hw2 * sg], c = [a[0], a[1] - 1.4, a[2]], d = [b[0], b[1] - 1.4, b[2]]; pos.push(...a, ...c, ...b, ...b, ...c, ...d); for (let v = 0; v < 6; v++) col.push(0.62, 0.62, 0.6); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, roadMat); m.receiveShadow = true; m.castShadow = true; roadGroup.add(m);
  }
  // 교차점 포장
  const pos = [], col = [];
  for (const N of NODES) {
    let r = 0, urban = false, trk = false; for (const { e } of N.edges) { const E = EDGES[e]; r = Math.max(r, SECS[E.road].hw); const st = SECS[E.road].style; if (st === 'malioboro' || st === 'city') urban = true; if (st === 'sand') trk = true; }
    r += 1.6; const y = N.e + 0.015, n = 20;
    for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2; pos.push(N.x, y, N.z, N.x + Math.cos(a1) * r, y, N.z + Math.sin(a1) * r, N.x + Math.cos(a0) * r, y, N.z + Math.sin(a0) * r); for (let v = 0; v < 3; v++) col.push(...(trk ? [0.46, 0.42, 0.36] : [0.40, 0.40, 0.41])); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, roadMat); m.receiveShadow = true; roadGroup.add(m);
}

// ============================================================
// 10. 건물 (미얀마 · 자와)
// ============================================================
const propParts = new Map(), litParts = [];
function pushProp(x, z, list) { const k = Math.floor(x / 400) + ',' + Math.floor(z / 400); let a = propParts.get(k); if (!a) propParts.set(k, a = []); a.push(...list); }
const _ra = { x: 0, z: 0, e: 0, h: 0, hw: 3 };
function placeAt(e, s, lat, faceRoad) { roadAt(e, s, _ra); const [rx, rz] = rightOf(_ra.h), x = _ra.x + rx * lat, z = _ra.z + rz * lat; let yaw = _ra.h; if (faceRoad) yaw = Math.atan2(-rx * Math.sign(lat), -rz * Math.sign(lat)); return { x, z, y: H(x, z), yaw, h: _ra.h, e: _ra.e }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const tr = (list, m) => { // 아래쪽일수록 살짝 어둡게: 땅에 붙은 느낌
  for (const g of list) { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 0.72 : 0.74 + 0.3 * Math.min(1, y / 3.2); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } g.applyMatrix4(m); } return list; };
const SHOPSIGNS = [], WARM = '#ffd98a';
const win = (out, m, x, y, z, w, h, r) => { const lit = r() < 0.55; if (lit) litParts.push(P(BOX(w, h, 0.06), WARM, M(x, y, z).premultiply(m), 0.02)); else out.push(P(BOX(w, h, 0.06), '#33414a', M(x, y, z), 0.04)); const f = '#efe9dc'; for (const a of [-1, 1]) out.push(P(BOX(0.08, h + 0.16, 0.13), f, M(x + a * (w / 2 + 0.03), y, z + 0.03)), P(BOX(w + 0.2, 0.08, 0.13), f, M(x, y + a * (h / 2 + 0.04), z + 0.03))); out.push(P(BOX(0.05, h, 0.09), f, M(x, y, z + 0.03)), P(BOX(w, 0.05, 0.09), f, M(x, y + h * 0.12, z + 0.03)), P(BOX(w + 0.34, 0.07, 0.24), '#d8d0be', M(x, y - h / 2 - 0.1, z + 0.08))); if (r() < 0.3) for (let k = 0; k < 3; k++) out.push(P(ICO(0.1, 0), k % 2 ? '#d9577a' : '#4a9a3a', M(x - w * 0.3 + k * w * 0.3, y - h / 2 + 0.02, z + 0.12))); };
function bShop(r, m, sign) { // 2~3층 상가
  const w = 4.4 + r() * 1.6, dp = 9, fl = 2 + (r() < 0.35 ? 1 : 0), h = fl * 3.1, out = [];
  const wall = pick(r, R.buildings === 'burma' ? ['#e9dcc0', '#c9d8c0', '#f0c8a0', '#e8e2d2', '#d8c8e0', '#f2e0a0'] : ['#f2ead8', '#cfe2d6', '#f2d0b8', '#e9e2d0', '#d6e4ee', '#f4e2a6']);
  out.push(P(BOX(w, 3, dp), '#9a958c', M(0, -1.5, 0)), P(BOX(w, h, dp), wall, M(0, h / 2, 0)), P(BOX(w + 0.5, 0.3, dp + 0.6), pick(r, ['#8fa3ad', '#a65a45', '#7d8a90']), M(0, h + 0.15, 0)), P(BOX(w, 1, 0.25), wall, M(0, h + 0.6, dp / 2 - 0.1)));
  for (let f = 1; f < fl; f++) out.push(P(BOX(w + 0.1, 0.18, 0.5), '#e9e6dc', M(0, f * 3.1, dp / 2 + 0.15)));
  out.push(P(BOX(w, 0.1, 1.8), pick(r, ['#d9573b', '#2f6fd0', '#2e9c6a', '#e9b23a', '#e07a9a']), M(0, 2.95, dp / 2 + 0.85, 0.26, 0, 0)));
  out.push(P(BOX(w * 0.82, 2.5, 0.1), r() < 0.5 ? '#6b6f73' : '#3a3330', M(0, 1.25, dp / 2 + 0.05)));
  for (let f = 1; f < fl; f++) for (const sx of [-1, 1]) win(out, m, sx * w / 4, f * 3.1 + 1.5, dp / 2 + 0.05, 0.9, 1.1, r);
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 3.75, dp / 2 + 0.09)), w: w * 0.9, h: w * 0.9 / 6, type: sign }); addBoxCol(m, w, dp); return out;
}
function bHouse(r, m) { // 미얀마: 낮은 기둥 위 나무집과 함석지붕 / 자와: 붉은 기와 리마산 집
  const out = [];
  if (R.buildings === 'burma') {
    const wood = pick(r, ['#8a5f3e', '#a0714a', '#6f4a30', '#b98552']);
    for (const px of [-2.6, 0, 2.6]) for (const pz of [-2.1, 2.1]) out.push(P(BOX(0.2, 3.4, 0.2), '#5a4030', M(px, -0.3, pz)));
    out.push(P(BOX(6, 2.7, 5), wood, M(0, 2.6, 0)), P(BOX(6.3, 0.15, 5.3), '#5a4030', M(0, 1.25, 0)));
    for (let k = -2; k <= 2; k++) out.push(P(BOX(0.06, 2.6, 0.06), '#4a3020', M(k * 1.4, 2.6, 2.53)));
    out.push(P(prism(7, 2, 6), pick(r, ['#9aa5ab', '#8a9398', '#b0866a']), M(0, 3.95, 0, 0, Math.PI / 2, 0)));
    out.push(P(BOX(1.1, 0.12, 2.6), '#5a4030', M(1.8, 0.65, 3.4, 0.5, 0, 0)));
    win(out, m, -1.4, 2.8, 2.53, 1.1, 0.9, r);
  } else {
    const wall = pick(r, ['#f2ead8', '#e9e2d0', '#f4e6c0', '#e6eef0']);
    out.push(P(BOX(8, 0.5, 6.6), '#9a958c', M(0, 0.1, 0)), P(BOX(7, 2.8, 5.6), wall, M(0, 1.75, 0)));
    out.push(P(pyramid(6.2, 2.3), '#b5513a', M(0, 4.25, 0, 0, 0, 0, 1.35, 1, 1.05)), P(BOX(9, 0.12, 7.4), '#9a4a34', M(0, 3.15, 0)));
    for (const x of [-3.6, 3.6]) out.push(P(BOX(0.18, 2.8, 0.18), '#6b5440', M(x, 1.75, 3.5)));
    out.push(P(BOX(1.1, 2.1, 0.08), '#6b4a30', M(0, 1.4, 2.83)));
    win(out, m, -2.2, 2, 2.83, 1.1, 1, r); win(out, m, 2.2, 2, 2.83, 1.1, 1, r);
  }
  tr(out, m); addBoxCol(m, 6.5, 5.5); return out;
}
const STALLS = [], STATIONS = [];
function bStall(r, m, sign) {
  const out = [], c = pick(r, ['#d9573b', '#2f6fd0', '#e9b23a', '#2e9c6a']);
  out.push(P(BOX(2.2, 0.85, 1.1), '#a0714a', M(0, 0.42, 0)), P(CYL(0.04, 0.04, 2.4, 5), '#dddddd', M(0, 1.2, 0)), P(new THREE.ConeGeometry(1.7, 0.7, 10), c, M(0, 2.55, 0)));
  for (let k = 0; k < 3; k++) out.push(P(BOX(0.35, 0.42, 0.35), pick(r, ['#d9573b', '#2f6fd0', '#2e9c6a']), M(-1 + k, 0.21, 1.3)));
  for (let k = 0; k < 4; k++) out.push(P(CYL(0.14, 0.12, 0.18, 8), pick(r, ['#ffffff', '#e2b33c', '#7a4a2a']), M(-0.7 + k * 0.45, 0.94, 0)));
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 0.6, 0.56)), w: 2.0, h: 2.0 / 6, type: sign });
  const p = V3().applyMatrix4(m); STALLS.push({ x: p.x, z: p.z, name: R.shopSigns[sign].t }); addCol(p.x, p.z, 1.3); return out;
}
function bStation(m, sign) {
  const out = [];
  for (const [x, z] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) out.push(P(BOX(0.3, 4.6, 0.3), '#e9e6dc', M(x, 2.3, z)));
  out.push(P(BOX(7.4, 0.5, 5.4), '#f4f2ec', M(0, 4.75, 0)), P(BOX(7.5, 0.6, 0.1), '#d23a2a', M(0, 4.75, 2.72)));
  for (const x of [-1.6, 1.6]) out.push(P(BOX(0.7, 1.6, 0.5), '#d23a2a', M(x, 0.8, 0)), P(BOX(0.5, 0.4, 0.52), '#f4f2ec', M(x, 1.3, 0)));
  out.push(P(BOX(6, 3.2, 4), '#ecebe4', M(0, 1.6, -6)), P(BOX(6.4, 0.3, 4.4), '#8fa3ad', M(0, 3.3, -6)));
  litParts.push(P(BOX(3, 1.4, 0.08), WARM, M(0, 1.6, -3.96).premultiply(m), 0.02));
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 4.75, 2.79)), w: 5.2, h: 0.62, type: sign });
  const p = V3().applyMatrix4(m); STATIONS.push({ x: p.x, z: p.z });
  for (const x of [-1.6, 1.6]) { const q = V3(x, 0, 0).applyMatrix4(m); addCol(q.x, q.z, 0.5); }
  addBoxCol(m.clone().multiply(M(0, 0, -6)), 6, 4); return out;
}
function bInn(r, m, sign) {
  const out = [];
  out.push(P(BOX(8, 3, 7), '#9a958c', M(0, -1.5, 0)), P(BOX(8, 3.2, 7), '#f3ead2', M(0, 1.6, 0)), P(BOX(8.6, 0.25, 8), '#a0714a', M(0, 3.3, 0.4)), P(BOX(8, 2.8, 7), '#c79a68', M(0, 4.8, 0)));
  out.push(P(R.buildings === 'java' ? pyramid(8.6, 3) : prism(9, 2.6, 7.8), R.buildings === 'java' ? '#b5513a' : '#8a9398', R.buildings === 'java' ? M(0, 7.7, 0, 0, 0, 0, 1.2, 1, 1) : M(0, 6.2, 0, 0, Math.PI / 2, 0)));
  for (let k = -1; k <= 1; k++) { win(out, m, k * 2.4, 4.9, 3.53, 1.2, 1.1, r); win(out, m, k * 2.4, 1.8, 3.53, 1.2, 1.3, r); }
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 3.55, 4.45)), w: 4.4, h: 0.73, type: sign }); addBoxCol(m, 8, 7); return out;
}
// 미얀마 탑(제디): 흰색 또는 금색
function stupaGeo(col) {
  const p = [];
  p.push(P(BOX(6, 1, 6), col === 'gold' ? '#e9e2d0' : '#f2efe6', M(0, 0.5, 0)), P(BOX(4.6, 0.9, 4.6), col === 'gold' ? '#e9e2d0' : '#f2efe6', M(0, 1.45, 0)));
  for (const [x, z] of [[2.6, 2.6], [-2.6, 2.6], [2.6, -2.6], [-2.6, -2.6]]) p.push(P(new THREE.ConeGeometry(0.35, 1.6, 8), col === 'gold' ? '#e2b33c' : '#f2efe6', M(x, 1.8, z)));
  const c = col === 'gold' ? '#e2b33c' : '#f4f1e8';
  p.push(P(CYL(1.6, 1.9, 0.8, 12), c, M(0, 2.3, 0)), P(new THREE.SphereGeometry(1.7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, M(0, 2.7, 0, 0, 0, 0, 1, 1.25, 1)));
  for (let k = 0; k < 5; k++) p.push(P(CYL(0.75 - k * 0.12, 0.8 - k * 0.12, 0.35, 12), c, M(0, 4.85 + k * 0.38, 0)));
  p.push(P(new THREE.ConeGeometry(0.4, 3, 10), c, M(0, 8.1, 0)), P(CYL(0.25, 0.05, 0.5, 8), '#e2b33c', M(0, 9.8, 0)));
  return merge(p);
}
function bKyaung(m) { // 나무 수도원: 여러 층 지붕(뺘탓)
  const out = [];
  out.push(P(BOX(14, 1.6, 10), '#e9e6dc', M(0, 0.2, 0)));
  for (let x = -6; x <= 6; x += 2) for (const z of [-4.5, 4.5]) out.push(P(BOX(0.35, 2.6, 0.35), '#6a3a22', M(x, 1.9, z)));
  out.push(P(BOX(13, 3, 9), '#7a4a2a', M(0, 4.6, 0)));
  out.push(P(prism(15, 3, 11), '#4a3a30', M(0, 6.1, 0, 0, Math.PI / 2, 0)));
  for (let k = 0; k < 4; k++) out.push(P(pyramid(4.6 - k * 0.9, 1.4), k % 2 ? '#5a4030' : '#6a4a30', M(0, 8.8 + k * 1.3, 0)));
  out.push(P(new THREE.ConeGeometry(0.25, 2, 8), '#e2b33c', M(0, 14.8, 0)));
  tr(out, m); addBoxCol(m, 14, 10); return out;
}
function bMasjid(m) { // 자와식 모스크: 세 겹 피라미드 지붕
  const out = [];
  out.push(P(BOX(13, 0.8, 13), '#d9d5ca', M(0, 0.2, 0)), P(BOX(11, 3.6, 11), '#f4f2ec', M(0, 2.4, 0)));
  out.push(P(pyramid(15, 2.4), '#7a5a4a', M(0, 5.4, 0)), P(BOX(7, 1.2, 7), '#f4f2ec', M(0, 6.8, 0)), P(pyramid(10, 2.4), '#6a4a3a', M(0, 8.6, 0)), P(BOX(4, 1, 4), '#f4f2ec', M(0, 9.9, 0)), P(pyramid(6, 2.6), '#5a3a2a', M(0, 11.7, 0)));
  out.push(P(new THREE.SphereGeometry(0.4, 8, 6), '#e2b33c', M(0, 13.2, 0)));
  for (let k = -1; k <= 1; k++) out.push(P(BOX(1.6, 2.4, 0.1), '#2f5f4a', M(k * 3.2, 1.8, 5.55)));
  tr(out, m); addBoxCol(m, 13, 13); return out;
}
function bPendopo(m) { // 크라톤 앞 정자(조글로)
  const out = [];
  out.push(P(BOX(16, 0.8, 12), '#e9e6dc', M(0, 0.4, 0)));
  for (let x = -6; x <= 6; x += 4) for (let z = -4; z <= 4; z += 4) out.push(P(CYL(0.22, 0.22, 4, 8), '#2f4a3a', M(x, 2.8, z)));
  out.push(P(pyramid(18, 2.2), '#6a5a4a', M(0, 5.9, 0, 0, 0, 0, 1.2, 1, 1)), P(pyramid(9, 3.4), '#5a4a3a', M(0, 8.4, 0, 0, 0, 0, 1.2, 1, 1)));
  tr(out, m); for (let x = -6; x <= 6; x += 4) for (let z = -4; z <= 4; z += 4) { const q = V3(x, 0, z).applyMatrix4(m); addCol(q.x, q.z, 0.3); } return out;
}
function bGate(m) { // 흰 담과 문 (크라톤)
  const out = [];
  out.push(P(BOX(40, 4, 1.4), '#f2efe6', M(0, 2, 0)), P(BOX(41, 0.4, 1.8), '#d9d5ca', M(0, 4.2, 0)));
  out.push(P(BOX(7, 7, 2.4), '#f2efe6', M(0, 3.5, 0)), P(BOX(3.2, 4, 2.6), '#3a2a1a', M(0, 2, 0)), P(prism(8, 2.4, 3), '#6a4a3a', M(0, 7, 0, 0, Math.PI / 2, 0)));
  for (const x of [-20, 20]) out.push(P(BOX(1.6, 5, 1.6), '#f2efe6', M(x, 2.5, 0)));
  tr(out, m); addBoxCol(m, 40, 1.4); return out;
}
function bSala(m) {
  const out = [];
  out.push(P(BOX(4.4, 1.5, 4.4), '#c8c2b6', M(0, -0.5, 0)));
  for (const px of [-1.8, 1.8]) for (const pz of [-1.8, 1.8]) out.push(P(BOX(0.24, 2.7, 0.24), '#8a3a2a', M(px, 1.6, pz)));
  out.push(P(R.buildings === 'java' ? pyramid(5.6, 1.8) : prism(5.2, 1.9, 5.2), '#b5513a', R.buildings === 'java' ? M(0, 3.8, 0) : M(0, 2.9, 0, 0, Math.PI / 2, 0)), P(BOX(3, 0.12, 0.6), '#8a5f3e', M(0, 0.7, -1.2)));
  tr(out, m); for (const px of [-1.8, 1.8]) for (const pz of [-1.8, 1.8]) { const q = V3(px, 0, pz).applyMatrix4(m); addCol(q.x, q.z, 0.3); } return out;
}
// --- 족자카르타 고유 건물 ---
function malLamp(out, x, y, z, yaw) { // 말리오보로 가로등 (진녹색 기둥, 등 두 개)
  out.push(P(CYL(0.28, 0.36, 0.7, 8), '#1f3a2a', M(x, y + 0.35, z)), P(CYL(0.08, 0.11, 4.6, 8), '#1f3a2a', M(x, y + 2.9, z)), P(BOX(1.6, 0.08, 0.08), '#1f3a2a', M(x, y + 4.6, z, 0, yaw + Math.PI / 2, 0)));
  for (const sg of [-0.75, 0.75]) { const lx = x + Math.cos(yaw) * sg, lz = z - Math.sin(yaw) * sg; out.push(P(new THREE.ConeGeometry(0.28, 0.3, 8), '#1f3a2a', M(lx, y + 4.95, lz))); litParts.push(P(new THREE.SphereGeometry(0.24, 10, 8), '#fff0c8', M(lx, y + 4.55, lz), 0)); }
  addCol(x, z, 0.2);
}
function bench(out, x, y, z, yaw) { out.push(P(BOX(1.8, 0.08, 0.5), '#6a4a2a', M(x, y + 0.45, z, 0, yaw, 0)), P(BOX(1.8, 0.5, 0.06), '#6a4a2a', M(x - Math.sin(yaw) * 0.25, y + 0.7, z - Math.cos(yaw) * 0.25, 0, yaw, 0)), P(BOX(0.08, 0.45, 0.45), '#2a2a2a', M(x, y + 0.22, z, 0, yaw, 0))); }
function bTugu(x, y, z) { // 투구 기념탑: 흰 몸통, 금빛 꼭대기
  const p = [];
  p.push(P(CYL(5.5, 5.8, 0.4, 24), '#9aa08a', M(0, 0.2, 0)), P(BOX(3.6, 1.2, 3.6), '#f4f2ea', M(0, 0.9, 0)), P(BOX(3.0, 2.6, 3.0), '#f4f2ea', M(0, 2.8, 0)), P(BOX(3.3, 0.25, 3.3), '#e2b33c', M(0, 4.2, 0)));
  for (let k = 0; k < 4; k++) p.push(P(BOX(0.9, 1.2, 0.06), '#e2b33c', M(Math.sin(k * Math.PI / 2) * 1.53, 2.9, Math.cos(k * Math.PI / 2) * 1.53, 0, k * Math.PI / 2, 0)));
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(1.05 * (1 - t * 0.55) + Math.sin(t * Math.PI * 7) * 0.05, t * 9)); }
  p.push(P(new THREE.LatheGeometry(pts, 16), '#f6f4ec', M(0, 4.3, 0)));
  for (let k = 0; k < 7; k++) p.push(P(CYL(0.62 - k * 0.04, 0.64 - k * 0.04, 0.16, 16), '#e9e4d2', M(0, 5.2 + k * 1.15, 0)));
  p.push(P(new THREE.SphereGeometry(0.75, 14, 10), '#e2b33c', M(0, 13.7, 0)), P(new THREE.ConeGeometry(0.35, 2.4, 12), '#e2b33c', M(0, 15.4, 0)));
  const m = new THREE.Mesh(merge(p), withClouds(new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 40, specular: 0x443311 }))); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); addCol(x, z, 3.2);
}
function bStasiun(m) { // 투구 역: 길고 낮은 흰 역사
  const out = [];
  out.push(P(BOX(64, 0.6, 16), '#c9c4b8', M(0, 0.3, 0)), P(BOX(60, 5.5, 12), '#f2efe6', M(0, 3.3, 0)), P(prism(62, 3, 14), '#8a4a34', M(0, 6.05, 0, 0, Math.PI / 2, 0)));
  out.push(P(BOX(14, 8, 13), '#f2efe6', M(0, 4.6, 0.6)), P(prism(15, 3.4, 14), '#7a3a2a', M(0, 8.6, 0.6, 0, Math.PI / 2, 0)), P(BOX(10, 1.2, 0.2), '#2a5a8a', M(0, 6.9, 7.15)));
  for (let k = -5; k <= 5; k++) if (k) win(out, m, k * 5.2, 3.2, 6.05, 1.4, 2.2, mulberry32(k + 50));
  tr(out, m); addBoxCol(m, 60, 12); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 6.9, 7.3)), w: 9.6, h: 1.1, type: 0 }); return out;
}
function bPasar(m, sign) { // 베링하르조 시장: 넓은 정면과 여러 박공
  const out = [];
  out.push(P(BOX(46, 0.4, 26), '#a8a296', M(0, 0.2, 0)), P(BOX(44, 7, 24), '#ecebe2', M(0, 3.7, 0)));
  for (let k = -2; k <= 2; k++) out.push(P(prism(8.6, 3.2, 24.6), '#6a7a7a', M(k * 8.8, 7.2, 0)));
  out.push(P(BOX(30, 2.2, 0.4), '#2f7a5a', M(0, 8.2, 12.25)));
  for (let k = -3; k <= 3; k++) { out.push(P(BOX(4.2, 3.4, 0.1), '#3a3430', M(k * 6, 1.8, 12.05))); litParts.push(P(BOX(3.8, 3, 0.05), '#a88a5c', M(k * 6, 1.8, 12.1).premultiply(m), 0.02)); }
  tr(out, m); addBoxCol(m, 44, 24); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 8.2, 12.5)), w: 28, h: 2.0, type: sign }); return out;
}
function bColonial(r, m, w, kind) { // 영점(0 km) 둘레의 식민지 시기 흰 건물 (방어적으로 쓰지 않고 지금 쓰이는 공공건물로)
  const out = [], dp = 18, hh = kind === 'bank' ? 11 : 8;
  out.push(P(BOX(w + 2, 0.8, dp + 2), '#c9c4b8', M(0, 0.4, 0)), P(BOX(w, hh, dp), '#f6f4ec', M(0, hh / 2 + 0.8, 0)));
  for (let k = 0; k < 6; k++) { const x = (k / 5 - 0.5) * (w * 0.55); out.push(P(CYL(0.35, 0.4, hh * 0.7, 10), '#ffffff', M(x, 0.8 + hh * 0.35, dp / 2 + 2))); }
  out.push(P(BOX(w * 0.62, 0.7, 4.5), '#f6f4ec', M(0, 0.8 + hh * 0.7 + 0.35, dp / 2 + 1.6)), P(prism(w * 0.62, 2.4, 1.2), '#f6f4ec', M(0, 0.8 + hh * 0.7 + 0.7, dp / 2 + 3.2)));
  if (kind === 'bank') out.push(P(BOX(5, 7, 5), '#f6f4ec', M(w / 2 - 3, hh + 4, dp / 2 - 3)), P(pyramid(5.6, 2.6), '#8a4a34', M(w / 2 - 3, hh + 7.5 + 1.3, dp / 2 - 3)));
  else out.push(P(prism(w + 1, 3.4, dp + 1), kind === 'post' ? '#9a4a34' : '#6a6a6a', M(0, hh + 0.8, 0, 0, Math.PI / 2, 0, 1, 1, 1)));
  for (let f = 0; f < 2; f++) for (let k = -3; k <= 3; k++) win(out, m, k * w / 8, 2.6 + f * (hh * 0.45), dp / 2 + 0.05, 1.1, 2, r);
  tr(out, m); addBoxCol(m, w, dp); return out;
}
function bFort(m, w, d) { // 브레데부르크 요새: 낮은 흰 성벽과 모서리 능보
  const out = [];
  for (const [x, z, ww, dd] of [[0, d / 2, w, 1.4], [0, -d / 2, w, 1.4], [w / 2, 0, 1.4, d], [-w / 2, 0, 1.4, d]]) out.push(P(BOX(ww, 5, dd), '#f2efe6', M(x, 2.5, z)), P(BOX(ww + 0.3, 0.5, dd + 0.3), '#d8d2c4', M(x, 5.2, z)));
  for (const [x, z] of [[w / 2, d / 2], [-w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]) out.push(P(BOX(7, 5.6, 7), '#f2efe6', M(x, 2.8, z, 0, Math.PI / 4, 0)));
  out.push(P(BOX(8, 7, 3), '#f2efe6', M(0, 3.5, d / 2)), P(BOX(3.2, 4, 3.2), '#3a3a3a', M(0, 2, d / 2)), P(prism(9, 2.4, 3.6), '#8a4a34', M(0, 7, d / 2, 0, Math.PI / 2, 0)));
  for (let k = -1; k <= 1; k++) out.push(P(BOX(16, 6, 10), '#efe9d6', M(k * 20, 3, -d / 6)), P(prism(17, 3, 11), '#7a3a2a', M(k * 20, 6, -d / 6, 0, Math.PI / 2, 0)));
  tr(out, m); for (const [x, z, ww, dd] of [[0, d / 2, w, 1.4], [0, -d / 2, w, 1.4], [w / 2, 0, 1.4, d], [-w / 2, 0, 1.4, d]]) addBoxCol(m.clone().multiply(M(x, 0, z)), Math.max(ww, 1.6), Math.max(dd, 1.6)); return out;
}
// 반얀나무(알룬알룬의 쌍둥이 나무, 둥근 울타리)
const BANYAN = (() => { const p = []; p.push(P(CYL(0.9, 1.4, 6, 9), '#6a5a48', M(0, 3, 0))); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; p.push(P(CYL(0.08, 0.1, 7, 4), '#7a6a58', M(Math.cos(a) * 3.2, 3.5, Math.sin(a) * 3.2))); } for (const [x, y, z, r] of [[0, 9.5, 0, 6.2], [4, 8.5, 1.5, 4.4], [-4, 8.6, -1, 4.6], [1, 8.4, -4, 4.2], [-1, 8.6, 4, 4.4], [0, 11.4, 0, 4.2]]) p.push(P(new THREE.DodecahedronGeometry(r, 1), pick(GR, ['#2f6a2e', '#3a7a34', '#2a5e2c']), M(x, y, z, 0, GR() * 3, 0, 1.1, 0.75, 1.1))); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; p.push(P(BOX(0.12, 1.4, 0.12), '#f2efe6', M(Math.cos(a) * 5.4, 0.7, Math.sin(a) * 5.4))); } p.push(P(new THREE.TorusGeometry(5.4, 0.08, 4, 24), '#f2efe6', M(0, 1.35, 0, Math.PI / 2, 0, 0))); return merge(p); })();
function banyan(x, y, z) { const m = new THREE.Mesh(BANYAN, solidMat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); addCol(x, z, 5.6); }
function bKraton(m) { // 왕궁 안: 흰 담 안에 여러 겹의 조글로 지붕
  const out = [];
  out.push(P(BOX(90, 4, 1.4), '#f2efe6', M(0, 2, 30)), P(BOX(90, 4, 1.4), '#f2efe6', M(0, 2, -30)), P(BOX(1.4, 4, 60), '#f2efe6', M(45, 2, 0)), P(BOX(1.4, 4, 60), '#f2efe6', M(-45, 2, 0)));
  out.push(P(BOX(10, 6.5, 3), '#f2efe6', M(0, 3.25, 30)), P(BOX(4, 4.2, 3.2), '#2a4a3a', M(0, 2.1, 30)), P(pyramid(11, 3), '#5a4a3a', M(0, 8, 30)));
  for (const [x, z, s] of [[0, 8, 1.2], [-24, -8, 0.8], [24, -8, 0.8], [0, -16, 1]]) { out.push(P(BOX(18 * s, 0.8, 14 * s), '#e9e6dc', M(x, 0.4, z))); for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) out.push(P(CYL(0.22, 0.22, 3.6, 8), '#2f4a3a', M(x + a * 7 * s, 2.6, z + b * 5 * s))); out.push(P(pyramid(20 * s, 2.6), '#5a4a3a', M(x, 5.6, z, 0, 0, 0, 1.15, 1, 1)), P(pyramid(10 * s, 3.4), '#4a3a2a', M(x, 7.9, z, 0, 0, 0, 1.15, 1, 1))); }
  tr(out, m); for (const [x, z, ww, dd] of [[0, 30, 90, 1.4], [0, -30, 90, 1.4], [45, 0, 1.4, 60], [-45, 0, 1.4, 60]]) addBoxCol(m.clone().multiply(M(x, 0, z)), Math.max(ww, 1.6), Math.max(dd, 1.6)); return out;
}
function bPlengkung(m, gap) { // 플렝쿵 가딩: 남쪽 성벽의 아치문 (길이 그 아래로 지나감)
  const out = [], half = gap / 2;
  for (const sg of [-1, 1]) out.push(P(BOX(6, 9, 6), '#efe9d6', M(sg * (half + 3), 4.5, 0)), P(BOX(30, 5.5, 4), '#efe9d6', M(sg * (half + 6 + 15), 2.75, 0)));
  out.push(P(BOX(gap + 12, 2.6, 6), '#efe9d6', M(0, 8.2, 0)));
  const arch = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; arch.push(new THREE.Vector2(Math.cos(a) * half, 6 + Math.sin(a) * 1.4)); }
  for (let k = 0; k < 12; k++) out.push(P(BOX(0.5, 0.5, 6.2), '#d8d2c4', M((arch[k].x + arch[k + 1].x) / 2, (arch[k].y + arch[k + 1].y) / 2, 0)));
  for (let k = -3; k <= 3; k++) out.push(P(BOX(1.2, 1, 6.4), '#efe9d6', M(k * (gap + 10) / 7, 9.9, 0)));
  tr(out, m); for (const sg of [-1, 1]) addBoxCol(m.clone().multiply(M(sg * (half + 3), 0, 0)), 6, 6); return out;
}
function bGapura(m) { // 코타게데 모스크의 벽돌 문 (파두락사)
  const out = [];
  for (const sg of [-1, 1]) for (let k = 0; k < 6; k++) out.push(P(BOX(3.2 - k * 0.35, 1.3, 3), k % 2 ? '#a8533a' : '#b8633e', M(sg * 2.6, 0.65 + k * 1.3, 0)));
  out.push(P(BOX(8.4, 1, 3.2), '#a8533a', M(0, 8.3, 0)), P(pyramid(3, 2.6), '#9a4a32', M(0, 10.1, 0)));
  for (const sg of [-1, 1]) out.push(P(BOX(16, 3.2, 1.2), '#a8533a', M(sg * 12, 1.6, 0)));
  tr(out, m); for (const sg of [-1, 1]) addBoxCol(m.clone().multiply(M(sg * 2.6, 0, 0)), 3.2, 3); return out;
}
function bArch(m, gap, col) { // 마을 입구 문 (카송안)
  const out = [], half = gap / 2;
  for (const sg of [-1, 1]) out.push(P(BOX(1.2, 6.2, 1.2), col, M(sg * (half + 0.6), 3.1, 0)), P(pyramid(1.8, 1), '#7a3a2a', M(sg * (half + 0.6), 6.7, 0)));
  out.push(P(BOX(gap + 3, 1.2, 0.5), col, M(0, 5.8, 0)));
  for (let k = 0; k < 5; k++) out.push(P(new THREE.LatheGeometry([0, 1, 2, 3, 4, 5, 6].map(i => new THREE.Vector2(0.2 + Math.sin(i / 6 * Math.PI) * 0.3, i * 0.12)), 10), '#b5603a', M((k - 2) * 1.5, 6.45, 0)));
  tr(out, m); for (const sg of [-1, 1]) { const q = V3(sg * (half + 0.6), 0, 0).applyMatrix4(m); addCol(q.x, q.z, 0.8); } return out;
}
function bJoglo(r, m) { // 자와 전통 가옥 (가운데가 높이 솟은 지붕)
  const out = [], wall = pick(r, ['#e9dcc0', '#d8c8a8', '#f2ead8']);
  out.push(P(BOX(11, 0.6, 9), '#9a958c', M(0, 0.3, 0)), P(BOX(9, 3, 7), wall, M(0, 2.1, 0)));
  out.push(P(pyramid(13, 1.8), '#9a4a34', M(0, 4.5, 0, 0, 0, 0, 1.3, 1, 1.1)), P(pyramid(6, 3.4), '#8a3a2a', M(0, 6.6, 0, 0, 0, 0, 1.4, 1, 1)));
  for (const x of [-4.6, -1.6, 1.6, 4.6]) out.push(P(BOX(0.22, 3, 0.22), '#5a3a22', M(x, 2.1, 4.2)));
  win(out, m, -2.3, 2.2, 3.55, 1.1, 1, r); win(out, m, 2.3, 2.2, 3.55, 1.1, 1, r); out.push(P(BOX(1.4, 2.2, 0.08), '#5a3a22', M(0, 1.7, 3.55)));
  tr(out, m); addBoxCol(m, 9.5, 7.5); return out;
}
function bWarung(r, m, sign) { // 바닷가 와룽: 대나무 기둥, 짚 지붕, 의자
  const out = [], w = 6;
  out.push(P(BOX(w, 0.3, 5), '#c8b48a', M(0, 0.15, 0)));
  for (const [x, z] of [[-w / 2 + 0.2, -2.3], [w / 2 - 0.2, -2.3], [-w / 2 + 0.2, 2.3], [w / 2 - 0.2, 2.3]]) out.push(P(CYL(0.1, 0.1, 2.8, 6), '#a08a5a', M(x, 1.55, z)));
  out.push(P(pyramid(w + 1.6, 1.6), pick(r, ['#8a7a4a', '#7a6a3a', '#a0905a']), M(0, 3.7, 0, 0, 0, 0, 1, 1, 0.85)));
  out.push(P(BOX(w - 1, 0.9, 1), '#7a5a3a', M(0, 0.75, -1.6)), P(BOX(w - 1.4, 0.08, 0.7), '#e9e2d0', M(0, 1.22, -1.6)));
  for (let k = 0; k < 3; k++) out.push(P(BOX(0.5, 0.45, 0.5), pick(r, ['#d9573b', '#2f6fd0', '#2e9c6a']), M(-1.6 + k * 1.6, 0.4, 1.2)));
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 2.55, 2.6)), w: 3.6, h: 0.6, type: sign }); addBoxCol(m, w - 1, 1.2); return out;
}
// 성벽 한 줄 (요새 담, 흰색·흉벽)
function wallRun(out, x0, z0, x1, z1, h, col) {
  const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0);
  for (let t = 0; t < L; t += 10) { const tt = Math.min(10, L - t), x = lerp(x0, x1, (t + tt / 2) / L), z = lerp(z0, z1, (t + tt / 2) / L), y = H(x, z); out.push(P(BOX(1.6, h, tt + 0.1), col, M(x, y + h / 2 - 0.5, z, 0, yaw, 0))); for (let c = -tt / 2 + 1; c < tt / 2; c += 2.5) out.push(P(BOX(1.7, 0.7, 1.1), col, M(x + Math.sin(yaw) * c, y + h - 0.2, z + Math.cos(yaw) * c, 0, yaw, 0))); addCol(x, z, 1.0); if (tt > 4) { addCol(x + Math.sin(yaw) * tt / 3, z + Math.cos(yaw) * tt / 3, 1.0); addCol(x - Math.sin(yaw) * tt / 3, z - Math.cos(yaw) * tt / 3, 1.0); } }
}
// ============================================================
// 10-2. v5: 파는 물건이 보이는 가게
// ============================================================
const SIGNTYPES = [], signOf = (t, bg, fg, font) => { SIGNTYPES.push({ t, bg, fg, font }); return SIGNTYPES.length - 1; };
const SPAL = [['#5a2f1e', '#f6e3c0', 'bold'], ['#f2c94c', '#5a2a10', 'brush'], ['#1f5fa8', '#ffffff', 'bold'], ['#f7f1e0', '#b8322a', 'bold'], ['#2f7a5a', '#fff6d8', 'brush'], ['#b8322a', '#ffe9a8', 'bold'], ['#20323a', '#f2c94c', 'brush'], ['#e9dcc0', '#2f4a3a', 'bold'], ['#7a3a6a', '#ffffff', 'brush'], ['#e07a3a', '#ffffff', 'bold']];
const LATHE = (a, n = 10) => new THREE.LatheGeometry(a.map(([x, y]) => new THREE.Vector2(x, y)), n);
const jar = (o, x, y, z, c, s = 1, cap = '#d9573b') => o.push(P(CYL(0.1 * s, 0.1 * s, 0.24 * s, 8), c, M(x, y + 0.12 * s, z)), P(CYL(0.105 * s, 0.105 * s, 0.05 * s, 8), cap, M(x, y + 0.265 * s, z)));
const table = (o, x, z, w, d, h, c = '#8a5f3e') => { o.push(P(BOX(w, 0.07, d), c, M(x, h, z))); for (const a of [-1, 1]) o.push(P(BOX(0.07, h, d * 0.8), '#5a4030', M(x + a * (w / 2 - 0.1), h / 2, z))); };
const crate = (o, x, z, c, n = 9, rad = 0.09, y = 0.45, r = GR) => { o.push(P(BOX(0.8, 0.28, 0.56), '#b08a58', M(x, y, z, 0.22, 0, 0)), P(BOX(0.66, 0.04, 0.42), '#4a3826', M(x, y + 0.14, z, 0.22, 0, 0))); for (let i = 0; i < n; i++) o.push(P(ICO(rad, 1), Array.isArray(c) ? pick(r, c) : c, M(x - 0.24 + (i % 4) * 0.16, y + 0.2 - Math.floor(i / 4) * 0.035, z - 0.14 + Math.floor(i / 4) * 0.14))); };
const rack = (o, x, z, w, cols, h = 1.75, lw = 0.42, lh = 1.0) => { o.push(P(BOX(w, 0.05, 0.05), '#6a6a6a', M(x, h, z))); for (const a of [-1, 1]) o.push(P(BOX(0.05, h, 0.05), '#6a6a6a', M(x + a * w / 2, h / 2, z))); const n = Math.floor(w / (lw + 0.06)); for (let i = 0; i < n; i++) o.push(P(BOX(lw, lh, 0.05), cols[i % cols.length], M(x - w / 2 + (i + 0.5) * w / n, h - lh / 2 - 0.05, z, 0, (i % 3 - 1) * 0.12, 0))); };
const steam = (o, x, y, z) => { for (let i = 0; i < 3; i++) o.push(P(ICO(0.09 + i * 0.04, 0), '#f4f4f0', M(x + (i % 2) * 0.08, y + i * 0.2, z), 0)); };
const pot = (o, x, y, z, s, c = '#aeb4b8') => { o.push(P(CYL(0.24 * s, 0.22 * s, 0.34 * s, 12), c, M(x, y + 0.17 * s, z)), P(CYL(0.25 * s, 0.25 * s, 0.03, 12), '#8a9094', M(x, y + 0.35 * s, z))); steam(o, x, y + 0.5 * s, z); };
const seats = (o, w, z) => { table(o, 0, z, Math.min(2.2, w * 0.45), 0.7, 0.62, '#c98a4a'); for (const a of [-1, 1]) for (const b of [-0.5, 0.5]) o.push(P(CYL(0.15, 0.12, 0.4, 8), pick(GR, ['#d9573b', '#2f6fd0', '#2e9c6a']), M(b, 0.2, z + a * 0.6))); };
const GOODSVIEW = { // 가게 앞 진열: x는 좌우, z는 길 쪽
  copy: (o, w) => { o.push(P(BOX(1.15, 0.85, 0.7), '#e6e4dc', M(-w * 0.2, 0.5, 0.45)), P(BOX(1.2, 0.14, 0.76), '#4a5258', M(-w * 0.2, 1.0, 0.45)), P(BOX(0.9, 0.02, 0.5), '#9fd8e6', M(-w * 0.2, 1.08, 0.45), 0), P(BOX(0.32, 0.03, 0.12), '#2f6fd0', M(-w * 0.2 + 0.35, 1.09, 0.78, 0.4, 0, 0)), P(BOX(0.7, 0.03, 0.42), '#f7f5ee', M(-w * 0.2, 0.62, 0.95, 0.15, 0, 0))); table(o, w * 0.24, 0.5, w * 0.42, 0.8, 0.75); for (let i = 0; i < 6; i++) o.push(P(BOX(0.24, 0.06 + (i % 3) * 0.07, 0.32), ['#f7f5ee', '#f2c9b8', '#cfe0ea', '#f4e6a6'][i % 4], M(w * 0.24 - 0.4 + (i % 3) * 0.38, 0.84 + (i % 3) * 0.03, 0.34 + Math.floor(i / 3) * 0.36))); for (let i = 0; i < 5; i++) o.push(P(BOX(0.22, 0.3, 0.012), ['#d9573b', '#2f6fa8', '#f2c94c', '#2e9c6a', '#1d1d1d'][i], M(-w * 0.36 + i * w * 0.18, 1.85, 0.12, 0, 0, (i % 2 - 0.5) * 0.12))); },
  carica: (o, w) => { table(o, 0, 0.4, w * 0.8, 0.8, 0.75); for (let i = 0; i < 14; i++) jar(o, -w * 0.36 + (i % 7) * w * 0.12, 0.78 + (i > 6 ? 0 : 0.0), 0.2 + (i > 6 ? 0.4 : 0), '#f7c832', 1.15); crate(o, -w * 0.3, 1.2, ['#f2c94c', '#d9b83a', '#a8b84a'], 10, 0.1); },
  noodle: (o, w) => { table(o, -w * 0.25, 0.4, 1.5, 0.7, 0.8); pot(o, -w * 0.25 - 0.3, 0.83, 0.4, 1.3); for (let i = 0; i < 4; i++) o.push(P(CYL(0.13, 0.08, 0.1, 10), '#ffffff', M(-w * 0.25 + 0.25 + (i % 2) * 0.28, 0.89, 0.25 + Math.floor(i / 2) * 0.28)), P(CYL(0.11, 0.11, 0.02, 10), '#e9c46a', M(-w * 0.25 + 0.25 + (i % 2) * 0.28, 0.95, 0.25 + Math.floor(i / 2) * 0.28))); seats(o, w, 1.5); },
  potato: (o, w) => { for (let i = 0; i < 4; i++) { const x = -w * 0.34 + i * w * 0.22; o.push(P(CYL(0.27, 0.32, 0.6, 9), '#c9a878', M(x, 0.3, 0.5)), P(CYL(0.22, 0.27, 0.1, 9), '#a88a5c', M(x, 0.62, 0.5))); for (let k = 0; k < 6; k++) o.push(P(ICO(0.1, 0), '#d9b46a', M(x + Math.cos(k) * 0.13, 0.7, 0.5 + Math.sin(k) * 0.13))); } crate(o, w * 0.2, 1.3, ['#e07a2a', '#e98a3a'], 10, 0.08); crate(o, -w * 0.2, 1.3, '#7ab84a', 7, 0.14); },
  beanie: (o, w) => { const c = ['#d9573b', '#2f6fd0', '#f2c94c', '#ffffff', '#2e9c6a', '#7a4a8a']; table(o, 0, 0.4, w * 0.85, 0.8, 0.8); for (let i = 0; i < 10; i++) { const x = -w * 0.34 + (i % 5) * w * 0.17, z = 0.22 + Math.floor(i / 5) * 0.38; o.push(P(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), c[i % 6], M(x, 0.84, z)), P(ICO(0.05, 0), '#ffffff', M(x, 1.01, z))); } rack(o, 0, 0.05, w * 0.8, c, 2.0, 0.16, 0.9); },
  coffee: (o, w) => { table(o, 0, 0.45, w * 0.7, 0.7, 0.85); pot(o, -w * 0.22, 0.88, 0.45, 0.9, '#3a3a3a'); for (let i = 0; i < 6; i++) o.push(P(CYL(0.07, 0.055, 0.13, 8), '#ffffff', M(-0.1 + (i % 3) * 0.24, 0.95, 0.3 + Math.floor(i / 3) * 0.26)), P(CYL(0.06, 0.06, 0.02, 8), '#3a1e10', M(-0.1 + (i % 3) * 0.24, 1.02, 0.3 + Math.floor(i / 3) * 0.26))); o.push(P(BOX(0.5, 0.2, 0.4), '#2a2a2a', M(w * 0.26, 0.98, 0.45)), P(BOX(0.4, 0.06, 0.3), '#ff6a2a', M(w * 0.26, 1.09, 0.45), 0)); seats(o, w, 1.55); },
  fruit: (o, w) => { [['#7a4a2a', 0.1], ['#e9b23a', 0.12], ['#d9573b', 0.1], ['#7ab84a', 0.13]].forEach(([c, rr], i) => { crate(o, -w * 0.36 + i * w * 0.24, 0.5, c, 11, rr, 0.75); crate(o, -w * 0.36 + i * w * 0.24, 1.15, c, 9, rr); }); for (let i = 0; i < 5; i++) o.push(P(BOX(0.07, 0.28, 0.07), '#f2d23a', M(-0.8 + i * 0.4, 1.9, 0.6, 0.3, i, 0.2))); },
  stone: (o, w) => { for (let i = 0; i < 6; i++) { const x = -w * 0.42 + i * w * 0.17, z = 0.7 + (i % 2) * 0.9, s = 0.7 + (i % 3) * 0.28; if (i % 3 === 1) o.push(P(BOX(0.5, 0.3, 0.5), '#6f706c', M(x, 0.15, z)), P(CYL(0.17, 0.26, 0.6, 9), '#8a8b86', M(x, 0.6, z)), P(ICO(0.15, 1), '#8a8b86', M(x, 1.02, z)), P(ICO(0.06, 0), '#8a8b86', M(x, 1.18, z))); else o.push(P(LATHE([[0.4, 0], [0.42, 0.1], [0.34, 0.14], [0.36, 0.3], [0.3, 0.5], [0.12, 0.62], [0.07, 0.68], [0.04, 0.95], [0, 1]], 12), i % 2 ? '#7a7b76' : '#93948e', M(x, 0, z, 0, 0, 0, s, s, s))); } o.push(P(ICO(0.5, 0), '#9a9b95', M(w * 0.5, 0.3, 1.8))); },
  tofu: (o, w) => { table(o, -w * 0.2, 0.45, w * 0.5, 0.75, 0.8); for (let i = 0; i < 12; i++) o.push(P(BOX(0.13, 0.1, 0.13), i % 3 ? '#d9a04a' : '#f2e6c0', M(-w * 0.36 + (i % 6) * 0.2, 0.9, 0.3 + Math.floor(i / 6) * 0.26))); for (let i = 0; i < 4; i++) o.push(P(BOX(0.17, 0.17, 0.17), '#9ab04a', M(w * 0.2 + (i % 2) * 0.24, 1.5 + Math.floor(i / 2) * 0.24, 0.4, 0.6, 0.6, 0))); seats(o, w, 1.55); },
  puppet: (o, w) => { rack(o, 0, 0.35, w * 0.86, ['#c98a2a'], 1.95, 0.02, 0.9); for (let i = 0; i < 5; i++) { const x = -w * 0.35 + i * w * 0.175; o.push(P(new THREE.ConeGeometry(0.17, 0.7, 5), ['#c98a2a', '#8a3a2a', '#d9b04a', '#5a3a2a', '#b5652a'][i], M(x, 1.25, 0.4, 0, 0, 0, 1, 1, 0.15)), P(ICO(0.11, 0), '#f0d9a0', M(x, 1.68, 0.4, 0, 0, 0, 1, 1, 0.3)), P(BOX(0.03, 0.5, 0.03), '#3a2a1a', M(x + 0.16, 1.35, 0.42, 0, 0, 0.5))); } table(o, 0, 1.0, w * 0.8, 0.6, 0.5); for (let i = 0; i < 7; i++) o.push(P(BOX(0.18, 0.24, 0.1), pick(GR, ['#d9573b', '#2f6fd0', '#f2c94c', '#ffffff']), M(-w * 0.33 + i * w * 0.11, 0.65, 1.0))); },
  basket: (o, w) => { for (let i = 0; i < 9; i++) { const x = -w * 0.42 + (i % 5) * w * 0.21, z = 0.4 + Math.floor(i / 5) * 0.75, s = 0.8 + (i % 3) * 0.25; o.push(P(CYL(0.3 * s, 0.2 * s, 0.34 * s, 12, 1), i % 2 ? '#d9b87a' : '#c9a05a', M(x, 0.17 * s, z)), P(new THREE.TorusGeometry(0.29 * s, 0.025, 5, 12), '#9a7a44', M(x, 0.34 * s, z, Math.PI / 2, 0, 0))); } for (let i = 0; i < 4; i++) o.push(P(new THREE.ConeGeometry(0.36, 0.2, 14), '#e2c88a', M(-w * 0.3 + i * w * 0.2, 1.7, 0.1, 1.2, 0, 0))); },
  coconut: (o, w) => { table(o, 0, 0.4, w * 0.7, 0.8, 0.8); for (let i = 0; i < 9; i++) o.push(P(ICO(0.17, 1), '#6aa83a', M(-w * 0.28 + (i % 5) * 0.36, 0.98, 0.25 + Math.floor(i / 5) * 0.34, 0, 0, 0, 1, 1.12, 1)), P(CYL(0.06, 0.08, 0.05, 6), '#f2ead0', M(-w * 0.28 + (i % 5) * 0.36, 1.16, 0.25 + Math.floor(i / 5) * 0.34))); for (let i = 0; i < 8; i++) o.push(P(ICO(0.18, 1), '#7ab04a', M(w * 0.32 + (i % 3) * 0.26, 0.17 + Math.floor(i / 3) * 0.24, 1.2 + (i % 2) * 0.12))); seats(o, w, 1.6); },
  bicycle: (o, w) => { for (let i = 0; i < 4; i++) { const x = -w * 0.36 + i * w * 0.24, c = ['#1d1d1d', '#2f5a3a', '#7a2a22', '#1f4a7a'][i]; for (const z of [0.15, 1.15]) o.push(P(new THREE.TorusGeometry(0.32, 0.03, 6, 18), '#222222', M(x, 0.35, z, 0, Math.PI / 2, 0))); o.push(P(BOX(0.04, 0.04, 1.0), c, M(x, 0.62, 0.65, 0.25, 0, 0)), P(BOX(0.04, 0.5, 0.04), c, M(x, 0.6, 0.35)), P(BOX(0.04, 0.55, 0.04), c, M(x, 0.65, 1.1)), P(BOX(0.12, 0.06, 0.22), '#5a3a22', M(x, 0.9, 0.35)), P(BOX(0.46, 0.04, 0.04), '#c8c8c8', M(x, 0.95, 1.08))); } },
  gong: (o, w) => { for (let i = 0; i < 2; i++) { const x = -w * 0.25 + i * w * 0.45; o.push(P(BOX(1.3, 0.12, 0.12), '#8a2a22', M(x, 1.75, 0.5)), P(BOX(0.12, 1.75, 0.12), '#8a2a22', M(x - 0.6, 0.87, 0.5)), P(BOX(0.12, 1.75, 0.12), '#8a2a22', M(x + 0.6, 0.87, 0.5)), P(CYL(0.45 - i * 0.08, 0.45 - i * 0.08, 0.1, 18), '#c98a2a', M(x, 1.1, 0.5, Math.PI / 2, 0, 0)), P(ICO(0.12, 1), '#e2ac4a', M(x, 1.1, 0.58))); } o.push(P(BOX(w * 0.7, 0.3, 0.5), '#6a2a1e', M(0, 0.2, 1.4))); for (let i = 0; i < 7; i++) o.push(P(BOX(0.2, 0.05, 0.44), '#e2ac4a', M(-w * 0.29 + i * w * 0.096, 0.39, 1.4))); },
  satay: (o, w) => { o.push(P(BOX(1.7, 0.2, 0.4), '#3a3a3a', M(-w * 0.18, 0.95, 0.45)), P(BOX(1.6, 0.05, 0.3), '#ff6a2a', M(-w * 0.18, 1.04, 0.45), 0)); for (const a of [-0.75, 0.75]) o.push(P(BOX(0.06, 0.9, 0.3), '#5a5a5a', M(-w * 0.18 + a, 0.45, 0.45))); for (let i = 0; i < 9; i++) o.push(P(BOX(0.03, 0.03, 0.66), '#d8d8d8', M(-w * 0.18 - 0.7 + i * 0.17, 1.12, 0.5)), P(BOX(0.08, 0.08, 0.3), '#7a3a1c', M(-w * 0.18 - 0.7 + i * 0.17, 1.13, 0.42))); steam(o, -w * 0.18, 1.4, 0.45); seats(o, w, 1.55); },
  plants: (o, w) => { for (let i = 0; i < 12; i++) { const x = -w * 0.44 + (i % 6) * w * 0.175, z = 0.35 + Math.floor(i / 6) * 0.8, h = 0.3 + (i % 4) * 0.16; o.push(P(CYL(0.17, 0.12, 0.24, 8), i % 2 ? '#b5603a' : '#e9e2d0', M(x, 0.12, z)), P(ICO(0.2 + (i % 3) * 0.05, 0), ['#4a9a3a', '#6ab04a', '#3a7a4a'][i % 3], M(x, 0.24 + h * 0.7, z, 0, i, 0, 1, 1.3, 1))); if (i % 3 === 0) o.push(P(ICO(0.08, 0), ['#e0407a', '#f2c94c', '#ffffff'][i % 9 / 3], M(x + 0.08, 0.36 + h, z + 0.1), 0)); } },
  tyre: (o, w) => { for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) o.push(P(new THREE.TorusGeometry(0.26, 0.1, 7, 14), '#26262a', M(-w * 0.32 + i * 0.68, 0.12 + k * 0.2, 0.6, Math.PI / 2, 0, 0))); o.push(P(BOX(0.7, 0.8, 0.45), '#c8322a', M(w * 0.12, 0.4, 0.4)), P(BOX(0.6, 0.03, 0.03), '#d8d8d8', M(w * 0.12, 0.55, 0.64)), P(CYL(0.22, 0.22, 0.55, 12), '#2f6fd0', M(w * 0.32, 0.3, 0.5))); for (const z of [1.0, 2.0]) o.push(P(new THREE.TorusGeometry(0.25, 0.06, 6, 14), '#222222', M(w * 0.18, 0.3, z, 0, Math.PI / 2, 0))); o.push(P(BOX(0.25, 0.35, 0.9), '#2f8a5a', M(w * 0.18, 0.62, 1.5))); },
  silver: (o, w) => { for (let i = 0; i < 2; i++) { const x = -w * 0.22 + i * w * 0.44; o.push(P(BOX(w * 0.38, 0.7, 0.6), '#3a2a22', M(x, 0.35, 0.4)), P(BOX(w * 0.36, 0.05, 0.56), '#1f2f4a', M(x, 0.73, 0.4))); for (let k = 0; k < 8; k++) o.push(P(k % 2 ? new THREE.TorusGeometry(0.07, 0.018, 5, 12) : ICO(0.06, 0), '#e6ebf0', M(x - w * 0.14 + (k % 4) * w * 0.093, 0.79, 0.28 + Math.floor(k / 4) * 0.22, Math.PI / 2, 0, 0), 0)); } },
  lurik: (o, w) => { rack(o, 0, 0.35, w * 0.86, ['#3a4a6a', '#8a3a2a', '#d9b04a', '#2f5a4a', '#5a3a5a', '#e9dcc0'], 2.05, 0.4, 1.35); for (let i = 0; i < 8; i++) o.push(P(CYL(0.09, 0.09, 0.8, 8), ['#3a4a6a', '#8a3a2a', '#d9b04a', '#2f5a4a'][i % 4], M(-w * 0.2 + (i % 4) * 0.2, 0.62 + Math.floor(i / 4) * 0.18, 1.1, Math.PI / 2, 0, 0))); table(o, 0, 1.1, w * 0.6, 0.9, 0.5); },
  dawet: (o, w) => { table(o, 0, 0.45, w * 0.7, 0.75, 0.85); [['#7ab04a', -0.6], ['#f6f1e2', 0], ['#7a4520', 0.6]].forEach(([c, x]) => o.push(P(LATHE([[0.16, 0], [0.27, 0.16], [0.25, 0.36], [0.18, 0.42]], 12), '#a8553a', M(x, 0.89, 0.45)), P(CYL(0.2, 0.2, 0.03, 12), c, M(x, 1.3, 0.45), 0))); for (let i = 0; i < 5; i++) o.push(P(CYL(0.07, 0.05, 0.2, 8), '#cfe8c0', M(-0.6 + i * 0.3, 0.98, 0.72))); seats(o, w, 1.55); },
  rice: (o, w) => { table(o, -w * 0.2, 0.45, w * 0.5, 0.8, 0.8); o.push(P(CYL(0.42, 0.3, 0.3, 14), '#c9a05a', M(-w * 0.3, 0.98, 0.45)), P(ICO(0.36, 1), '#fbf8ee', M(-w * 0.3, 1.1, 0.45, 0, 0, 0, 1, 0.55, 1))); steam(o, -w * 0.3, 1.45, 0.45); for (let i = 0; i < 4; i++) o.push(P(CYL(0.2, 0.2, 0.03, 12), '#3f7a34', M(-w * 0.08 + (i % 2) * 0.42, 0.86, 0.28 + Math.floor(i / 2) * 0.38)), P(ICO(0.11, 0), ['#c98a4a', '#e9c46a', '#d9573b', '#5c9c42'][i], M(-w * 0.08 + (i % 2) * 0.42, 0.92, 0.28 + Math.floor(i / 2) * 0.38))); seats(o, w, 1.6); },
  cage: (o, w) => { for (let i = 0; i < 6; i++) { const x = -w * 0.38 + (i % 3) * w * 0.38, y = i < 3 ? 1.5 : 0.35, z = i < 3 ? 0.4 : 0.9, c = ['#d9a04a', '#8a2a22', '#2f5a3a'][i % 3]; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; o.push(P(BOX(0.018, 0.5, 0.018), c, M(x + Math.cos(a) * 0.24, y, z + Math.sin(a) * 0.24))); } o.push(P(CYL(0.26, 0.26, 0.05, 12), c, M(x, y - 0.26, z)), P(new THREE.ConeGeometry(0.27, 0.22, 12), c, M(x, y + 0.36, z))); } },
  pottery: (o, w) => { for (let i = 0; i < 11; i++) { const x = -w * 0.44 + (i % 6) * w * 0.175, z = 0.45 + Math.floor(i / 6) * 0.85, s = 0.55 + (i % 4) * 0.2; o.push(P(i % 3 === 2 ? LATHE([[0.18, 0], [0.4, 0.14], [0.42, 0.24]], 12) : LATHE([[0.18, 0], [0.36, 0.28], [0.33, 0.55], [0.16, 0.7], [0.2, 0.78]], 12), i % 2 ? '#b5603a' : '#8a4428', M(x, 0, z, 0, 0, 0, s, s, s))); } },
  bakso: (o, w) => { o.push(P(BOX(1.7, 0.95, 0.75), '#2f6fd0', M(-0.2, 0.75, 0.6)), P(BOX(1.72, 0.08, 0.8), '#e9e2d0', M(-0.2, 1.24, 0.6)), P(BOX(0.9, 0.6, 0.6), '#bfe0ee', M(-0.55, 1.55, 0.6), 0)); pot(o, 0.35, 1.28, 0.6, 1.1); for (let i = 0; i < 9; i++) o.push(P(ICO(0.075, 0), i % 3 ? '#9a8070' : '#e9b84a', M(-0.88 + (i % 5) * 0.16, 1.38 + Math.floor(i / 5) * 0.13, 0.94))); for (const x of [-0.8, 0.4]) o.push(P(new THREE.TorusGeometry(0.26, 0.04, 6, 14), '#222222', M(x, 0.3, 1.0))); seats(o, w, 1.9); },
  jacket: (o, w) => { rack(o, 0, 0.35, w * 0.86, ['#d9573b', '#1f4a7a', '#2e9c6a', '#f2c94c', '#3a3a3a'], 2.0, 0.5, 0.95); table(o, 0, 1.0, w * 0.7, 0.6, 0.55); for (let i = 0; i < 9; i++) o.push(P(BOX(0.5, 0.09, 0.4), ['#8a3a2a', '#e9dcc0', '#2f5a6a'][i % 3], M(-w * 0.22 + (i % 3) * w * 0.22, 0.63 + Math.floor(i / 3) * 0.1, 1.0))); },
  stew: (o, w) => { table(o, -w * 0.2, 0.45, w * 0.5, 0.75, 0.8); pot(o, -w * 0.3, 0.83, 0.45, 1.5, '#5a5a5e'); for (let i = 0; i < 4; i++) { const x = -w * 0.08 + (i % 2) * 0.32, z = 0.3 + Math.floor(i / 2) * 0.3; o.push(P(CYL(0.13, 0.08, 0.1, 10), '#ffffff', M(x, 0.89, z)), P(CYL(0.11, 0.11, 0.02, 10), '#1e1612', M(x, 0.945, z)), P(ICO(0.03, 0), '#9ad05a', M(x, 0.96, z))); } seats(o, w, 1.6); },
  veg: (o, w) => { crate(o, -w * 0.32, 0.6, '#8ac04a', 7, 0.16, 0.75); crate(o, 0, 0.6, ['#e07a2a'], 11, 0.08, 0.75); crate(o, w * 0.32, 0.6, ['#c83a3a', '#5a9a3a'], 11, 0.08, 0.75); for (let i = 0; i < 9; i++) o.push(P(BOX(0.12, 0.5, 0.12), '#f2f2e0', M(-w * 0.36 + i * w * 0.09, 0.28, 1.35, 0.5, 0, 0)), P(BOX(0.13, 0.5, 0.05), '#4a9a4a', M(-w * 0.36 + i * w * 0.09, 0.62, 1.12, 0.5, 0, 0))); },
  batik: (o, w) => { const c = ['#5a3420', '#7a4a24', '#2f3a5a', '#8a2a2a', '#c98a3a', '#3a2418']; rack(o, 0, 0.3, w * 0.9, c, 2.15, 0.5, 1.5); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) o.push(P(BOX(0.1, 0.1, 0.03), '#f2dcae', M(-w * 0.45 + (i + 0.5) * w * 0.15, 0.95 + k * 0.32, 0.36, 0, 0, Math.PI / 4), 0)); table(o, 0, 0.95, w * 0.7, 0.5, 0.55); for (let i = 0; i < 10; i++) o.push(P(BOX(0.38, 0.07, 0.3), c[i % 6], M(-w * 0.26 + (i % 5) * w * 0.13, 0.62 + Math.floor(i / 5) * 0.08, 0.95))); },
  bakpia: (o, w) => { table(o, 0, 0.5, w * 0.8, 0.8, 0.8); for (let i = 0; i < 12; i++) o.push(P(BOX(0.36, 0.11, 0.28), i % 2 ? '#f2d23a' : '#e9b23a', M(-w * 0.33 + (i % 4) * w * 0.12, 0.9 + Math.floor(i / 4) * 0.12, 0.4)), P(BOX(0.2, 0.02, 0.16), '#b8322a', M(-w * 0.33 + (i % 4) * w * 0.12, 0.965 + Math.floor(i / 4) * 0.12, 0.4))); o.push(P(CYL(0.42, 0.42, 0.05, 16), '#c8ccd0', M(w * 0.24, 0.87, 0.5))); for (let i = 0; i < 12; i++) o.push(P(CYL(0.08, 0.08, 0.05, 10), '#f2dca0', M(w * 0.24 + Math.cos(i * 0.9) * (0.12 + (i % 3) * 0.1), 0.92, 0.5 + Math.sin(i * 0.9) * (0.12 + (i % 3) * 0.1))));  seats(o, w, 1.75); },
  tee: (o, w) => { const c = ['#ffffff', '#1d1d1d', '#d9573b', '#2f6fd0', '#f2c94c']; for (let i = 0; i < 5; i++) { const x = -w * 0.38 + i * w * 0.19; o.push(P(BOX(0.42, 0.62, 0.05), c[i], M(x, 1.75, 0.3)), P(BOX(0.72, 0.2, 0.05), c[i], M(x, 1.95, 0.3)), P(BOX(0.2, 0.2, 0.02), c[(i + 2) % 5], M(x, 1.78, 0.34), 0)); } rack(o, 0, 0.95, w * 0.75, c, 1.25, 0.12, 0.7); },
  book: (o, w) => { for (let s = 0; s < 3; s++) { o.push(P(BOX(w * 0.8, 0.05, 0.36), '#7a5a3a', M(0, 0.5 + s * 0.5, 0.35))); for (let i = 0; i < 20; i++) o.push(P(BOX(w * 0.032, 0.3 + (i * 7 % 4) * 0.035, 0.24), ['#d9573b', '#2f6fd0', '#e9b23a', '#2e9c6a', '#7a4a8a', '#f2efe6'][(i * 5 + s) % 6], M(-w * 0.37 + i * w * 0.039, 0.7 + s * 0.5, 0.35))); } table(o, 0, 1.05, w * 0.6, 0.6, 0.45); for (let i = 0; i < 8; i++) o.push(P(BOX(0.26, 0.05, 0.34), ['#2e9c6a', '#f2c94c', '#d9573b', '#ffffff'][i % 4], M(-w * 0.21 + (i % 4) * w * 0.14, 0.52 + Math.floor(i / 4) * 0.06, 1.05, 0, i * 0.15, 0))); },
  hat: (o, w) => { for (let s = 0; s < 2; s++) { table(o, 0, 0.35 + s * 0.55, w * 0.85, 0.5, 1.15 - s * 0.5); for (let i = 0; i < 7; i++) o.push(P(CYL(0.15, 0.16, 0.13, 10), ['#5a3420', '#3a2418', '#7a4a24', '#2f3a5a'][(i + s) % 4], M(-w * 0.36 + i * w * 0.12, 1.26 - s * 0.5, 0.35 + s * 0.55)), P(ICO(0.06, 0), '#c98a3a', M(-w * 0.36 + i * w * 0.12, 1.27 - s * 0.5, 0.2 + s * 0.55))); } },
  medicine: (o, w) => { o.push(P(BOX(w * 0.8, 0.9, 0.5), '#ffffff', M(0, 0.45, 0.4)), P(BOX(w * 0.78, 0.12, 0.02), '#2e9c6a', M(0, 0.6, 0.66)), P(BOX(0.6, 0.18, 0.08), '#2e9c6a', M(0, 2.1, 0.2), 0), P(BOX(0.18, 0.6, 0.08), '#2e9c6a', M(0, 2.1, 0.2), 0)); for (let i = 0; i < 12; i++) i % 2 ? jar(o, -w * 0.35 + i * w * 0.063, 0.9, 0.4, '#8a5a2a', 0.8, '#ffffff') : o.push(P(BOX(0.2, 0.14, 0.14), ['#2f6fd0', '#d9573b', '#f2c94c'][i / 2 % 3], M(-w * 0.35 + i * w * 0.063, 0.98, 0.4))); },
  sandal: (o, w) => { for (let s = 0; s < 3; s++) { o.push(P(BOX(w * 0.82, 0.05, 0.42), '#8a5f3e', M(0, 0.3 + s * 0.35, 0.9 - s * 0.3, 0.2, 0, 0))); for (let i = 0; i < 12; i++) o.push(P(BOX(0.11, 0.04, 0.28), ['#7a4520', '#a8683a', '#3a2418'][(Math.floor(i / 2) + s) % 3], M(-w * 0.37 + i * w * 0.067, 0.36 + s * 0.35, 0.9 - s * 0.3, 0.2, 0, 0)), P(BOX(0.12, 0.05, 0.05), '#2a1a10', M(-w * 0.37 + i * w * 0.067, 0.4 + s * 0.35, 0.95 - s * 0.3))); } },
  bag: (o, w) => { for (let s = 0; s < 2; s++) for (let i = 0; i < 6; i++) { const x = -w * 0.38 + i * w * 0.152, y = 1.65 - s * 0.75; o.push(P(BOX(0.42, 0.38, 0.16), ['#7a4a24', '#d9573b', '#2f3a5a', '#c98a3a', '#2f5a4a'][(i + s * 2) % 5], M(x, y, 0.35 + s * 0.2)), P(new THREE.TorusGeometry(0.13, 0.018, 5, 10, Math.PI), '#2a1a10', M(x, y + 0.19, 0.35 + s * 0.2)), P(BOX(0.42, 0.06, 0.17), '#f2dcae', M(x, y - 0.05, 0.35 + s * 0.2))); } },
  jamu: (o, w) => { table(o, 0, 0.5, w * 0.75, 0.7, 0.8); ['#e9b23a', '#7a4520', '#6a9a3a', '#d9803a', '#a83a2a', '#f2dca0'].forEach((c, i) => { for (const z of [0.35, 0.65]) o.push(P(CYL(0.08, 0.09, 0.34, 8), c, M(-w * 0.3 + i * w * 0.12, 1.0, z)), P(CYL(0.035, 0.06, 0.12, 8), c, M(-w * 0.3 + i * w * 0.12, 1.23, z))); }); o.push(P(CYL(0.4, 0.28, 0.34, 12), '#c9a05a', M(-w * 0.2, 0.17, 1.25))); for (let i = 0; i < 8; i++) o.push(P(BOX(0.2, 0.09, 0.09), '#c98a3a', M(-w * 0.2 + Math.cos(i) * 0.2, 0.38, 1.25 + Math.sin(i) * 0.2, 0, i, 0.4))); },
  gudeg: (o, w) => { table(o, 0, 0.5, w * 0.8, 0.8, 0.7); [['#7a3f1e', -0.9], ['#f7f3e6', -0.3], ['#c98a4a', 0.3], ['#5c3018', 0.9]].forEach(([c, x]) => o.push(P(LATHE([[0.2, 0], [0.31, 0.2], [0.28, 0.34]], 12), '#8a4428', M(x, 0.74, 0.5)), P(ICO(0.24, 1), c, M(x, 1.07, 0.5, 0, 0, 0, 1, 0.4, 1)))); steam(o, -0.9, 1.35, 0.5); seats(o, w, 1.75); },
  snack: (o, w) => { for (let k = 0; k < 7; k++) for (let i = 0; i < 4; i++) o.push(P(BOX(0.24, 0.2, 0.05), ['#d9573b', '#f2c94c', '#2e9c6a', '#2f6fd0', '#e07ab0'][(k + i) % 5], M(-w * 0.38 + k * w * 0.127, 2.1 - i * 0.24, 0.35), 0)); crate(o, -w * 0.25, 0.9, '#f2e2c4', 11, 0.08); crate(o, w * 0.2, 0.9, ['#e9b23a', '#f2d23a'], 8, 0.1); o.push(P(CYL(0.16, 0.16, 0.45, 10), '#3a9a4a', M(w * 0.42, 0.22, 0.8)), P(CYL(0.16, 0.16, 0.45, 10), '#3a9a4a', M(w * 0.42, 0.22, 1.2))); },
  flower: (o, w) => { for (let i = 0; i < 8; i++) { const x = -w * 0.4 + (i % 4) * w * 0.27, z = 0.4 + Math.floor(i / 4) * 0.75, c = ['#e0305a', '#ffffff', '#f7a8c0', '#f2c94c'][(i * 3) % 4]; o.push(P(CYL(0.3, 0.2, 0.34, 10), '#c9a05a', M(x, 0.17, z)), P(ICO(0.27, 0), '#4a8a3a', M(x, 0.36, z, 0, 0, 0, 1, 0.5, 1))); for (let k = 0; k < 8; k++) o.push(P(ICO(0.075, 0), c, M(x + Math.cos(k * 2.4) * 0.05 * (k % 5), 0.48 + (k % 3) * 0.04, z + Math.sin(k * 2.4) * 0.05 * (k % 5)), 0)); } }
};
// 정면이 다른 다섯 가지 건물. 반환: 앞 진열대가 놓일 z
const SHOPS = [];
function bStore(r, m, form, type, text) {
  const out = [], sg = signOf(text, ...pick(r, SPAL)); let w = 5, z0 = 0, sy = 3.2, sz = 0, sw = 4;
  if (form === 'ruko') {
    w = 5 + r() * 1.4; const wall = pick(r, ['#f2ead8', '#cfe2d6', '#f2d0b8', '#d6e4ee', '#f4e2a6', '#e8d0dc']), h = 6.2;
    out.push(P(BOX(w, 3, 7), '#9a958c', M(0, -1.4, 0)), P(BOX(w, h, 7), wall, M(0, h / 2, 0)), P(BOX(w + 0.3, 0.8, 0.3), wall, M(0, h + 0.4, 3.4)), P(BOX(w * 0.86, 2.4, 0.1), '#2a2622', M(0, 1.25, 3.5)), P(BOX(w, 0.1, 1.5), pick(r, ['#d9573b', '#2f6fd0', '#2e9c6a', '#e9b23a']), M(0, 2.85, 4.2, 0.24, 0, 0)));
    for (const x of [-1, 1]) win(out, m, x * w / 4, 4.8, 3.55, 1, 1.2, r); z0 = 3.6; sy = 3.55; sz = 3.6; sw = w * 0.86; addBoxCol(m, w, 7);
  } else if (form === 'toko') {
    w = 5.4; const wall = pick(r, ['#f4ecd8', '#dfeadf', '#f2dcc4', '#e4e8f0']);
    out.push(P(BOX(w + 0.6, 2.6, 5.6), '#9a958c', M(0, -1.2, 0)), P(BOX(w, 3, 4.6), wall, M(0, 1.6, -0.3)), P(prism(6.8, 1.8, w + 1.2), pick(r, ['#a8503a', '#8a4434', '#b8643c']), M(0, 3.05, 0, 0, Math.PI / 2, 0)), P(BOX(w * 0.8, 2.2, 0.1), '#2e2620', M(0, 1.2, 2.02)));
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) out.push(P(BOX(0.16, 3, 0.16), '#6a4a30', M(x, 1.5, 2.9))); z0 = 2.2; sy = 2.72; sz = 3.02; sw = 4.2; addBoxCol(m, w, 4.6);
  } else if (form === 'gubuk') {
    w = 4.6; const wood = pick(r, ['#8a5f3e', '#a0714a', '#75543a']);
    out.push(P(BOX(w, 2.5, 3), wood, M(0, 1.25, -0.6))); for (let k = -3; k <= 3; k++) out.push(P(BOX(0.05, 2.5, 0.05), '#4a3020', M(k * 0.7, 1.25, 0.92)));
    out.push(P(BOX(w * 0.76, 1.6, 0.1), '#241d18', M(0, 1.35, 0.93)), P(BOX(w + 0.9, 0.12, 5), pick(r, ['#9aa5ab', '#b0866a', '#8a9398']), M(0, 2.85, 0.1, 0.13, 0, 0)));
    for (const x of [-w / 2, w / 2]) out.push(P(BOX(0.12, 2.5, 0.12), '#5a4030', M(x, 1.25, 2.2))); z0 = 1.05; sy = 2.4; sz = 2.32; sw = 3.4; addBoxCol(m, w, 3);
  } else if (form === 'kios') {
    w = 3.8; const c = pick(r, ['#2f7a8a', '#c8553a', '#4a8a4a', '#d9a02a']);
    out.push(P(BOX(w, 2.7, 2.2), c, M(0, 1.35, -0.5)), P(BOX(w - 0.4, 1.5, 0.1), '#201c1a', M(0, 1.6, 0.62)), P(BOX(w + 0.4, 0.16, 2.8), '#f2efe6', M(0, 2.78, -0.3)), P(BOX(w, 0.08, 1.1), '#f2efe6', M(0, 2.45, 1.1, 0.3, 0, 0))); z0 = 0.7; sy = 3.1; sz = 0.95; sw = 3.4; out.push(P(BOX(3.4, 0.05, 0.1), '#444', M(0, 2.82, 0.92))); addBoxCol(m, w, 2.2);
  } else {
    w = 4.4; const c = pick(r, ['#d9573b', '#2f6fd0', '#e9b23a', '#2e9c6a']);
    for (const x of [-w / 2, w / 2]) for (const z of [-0.9, 2]) out.push(P(CYL(0.045, 0.045, 2.6, 5), '#dddddd', M(x, 1.3, z)));
    for (let k = 0; k < 6; k++) out.push(P(BOX(w / 6 + 0.02, 0.06, 3.4), k % 2 ? '#f7f3e8' : c, M(-w / 2 + (k + 0.5) * w / 6, 2.72, 0.55, 0.12, 0, 0)), P(BOX(w / 6 + 0.02, 0.34, 0.05), k % 2 ? '#f7f3e8' : c, M(-w / 2 + (k + 0.5) * w / 6, 2.36, 2.22)));
    out.push(P(BOX(w, 1.7, 0.05), '#e9e2d0', M(0, 1.3, -0.95))); z0 = -0.2; sy = 3.0; sz = 1.9; sw = 3.4; out.push(P(BOX(3.4, 0.4, 0.05), '#555', M(0, 3.0, 1.86))); addBoxCol(m.clone().multiply(M(0, 0, 0.1)), w * 0.8, 1.2);
  }
  const g = []; (GOODSVIEW[type] || GOODSVIEW.snack)(g, w * (form === 'tenda' ? 1 : 0.95)); g.forEach(q => q.applyMatrix4(M(0, 0, z0))); out.push(...g);
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, sy, sz + 0.04)), w: sw, h: sw / 6, type: sg });
  const c0 = V3(0, 0, z0 + 0.8).applyMatrix4(m); addCol(c0.x, c0.z, 0.9);
  return { parts: out, x: c0.x, z: c0.z, w, m, z0, y0: 0 };
}
// 말리오보로 상가: 회랑 밑에 물건을 내놓음
function bRukoM(r, m, type, text, w) {
  const dp = 10, ar = 2.6, fl = 1 + (r() < 0.6 ? 1 : 0), h1 = 3.4, out = [], sg = signOf(text, ...pick(r, SPAL));
  const wall = pick(r, ['#f7f1e2', '#f2dcb0', '#dfeaf0', '#f4cfb8', '#d5e8d0', '#f6ead6', '#e9c89a', '#e4d4e8']), trim = pick(r, ['#2f7a52', '#8a2f26', '#2f558a', '#5a4030']);
  out.push(P(BOX(w, 3, dp), '#9a958c', M(0, -1.45, 0)), P(BOX(w, h1, dp - ar), wall, M(0, h1 / 2, -ar / 2)), P(BOX(w, 0.22, ar), '#e9e4d8', M(0, h1 - 0.1, dp / 2 - ar / 2)), P(BOX(w, 0.06, ar), pick(r, ['#c8b494', '#a89a88', '#d9c8a6']), M(0, 0.09, dp / 2 - ar / 2)));
  for (const x of [-w / 2 + 0.22, w / 2 - 0.22]) out.push(P(BOX(0.4, h1, 0.4), wall, M(x, h1 / 2, dp / 2 - 0.22)), P(BOX(0.52, 0.3, 0.52), trim, M(x, 0.2, dp / 2 - 0.22)));
  const H2 = fl * 3; out.push(P(BOX(w, H2, dp), wall, M(0, h1 + H2 / 2, 0)), P(BOX(w + 0.15, 0.16, 0.36), '#ffffff', M(0, h1 + 0.05, dp / 2 + 0.1)));
  for (let f = 0; f < fl; f++) for (const sx of (w > 6.4 ? [-w / 3, 0, w / 3] : [-w / 4, w / 4])) { win(out, m, sx, h1 + f * 3 + 1.75, dp / 2 + 0.05, 0.9, 1.4, r); for (const q of [-0.68, 0.68]) out.push(P(BOX(0.4, 1.5, 0.06), trim, M(sx + q, h1 + f * 3 + 1.75, dp / 2 + 0.07))); }
  const top = h1 + H2, k0 = r(); if (k0 < 0.35) out.push(P(BOX(w, 1, 0.3), wall, M(0, top + 0.5, dp / 2 - 0.15)), P(prism(w * 0.55, 1.1, 0.3), wall, M(0, top + 1, dp / 2 - 0.15))); else if (k0 < 0.65) out.push(P(prism(dp + 0.6, 2, w + 0.2), pick(r, ['#a8503a', '#8a4030']), M(0, top, 0, 0, Math.PI / 2, 0))); else { out.push(P(BOX(w, 0.9, 0.3), wall, M(0, top + 0.45, dp / 2 - 0.15))); for (let k = -2; k <= 2; k++) out.push(P(ICO(0.2, 1), trim, M(k * w / 5, top + 1, dp / 2 - 0.15))); }
  out.push(P(BOX(w * 0.86, 2.6, 0.08), '#3a2e24', M(0, 1.35, dp / 2 - ar)));
  litParts.push(P(BOX(w * 0.78, 1.7, 0.05), '#8a7048', M(0, 1.5, dp / 2 - ar + 0.05).premultiply(m), 0.02));
  const g = []; (GOODSVIEW[type] || GOODSVIEW.snack)(g, w * 0.86); g.forEach(q => q.applyMatrix4(M(0, 0.12, dp / 2 - ar + 0.6))); out.push(...g);
  tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, h1 + 0.6, dp / 2 + 0.3)), w: w * 0.88, h: w * 0.88 / 6, type: sg }); addBoxCol(m.clone().multiply(M(0, 0, -ar / 2)), w, dp - ar);
  const c0 = V3(0, 0, dp / 2 - 0.8).applyMatrix4(m); addCol(c0.x, c0.z, 0.8); return { parts: out, x: c0.x, z: c0.z, w, m, z0: dp / 2 - ar + 0.6, y0: 0.18 };
}
// 지역마다 다른 살림집
function bRumah(r, m, zone) {
  const out = [], k = r(); let w = 6.5, d = 5.4;
  if (zone === 'dieng' || zone === 'bromo') { // 산마을: 두 색으로 칠한 낮은 벽, 함석지붕
    const A = pick(r, zone === 'bromo' ? ['#4a9ad0', '#e9a0b8', '#7ac08a', '#f2c95a', '#b08ad0'] : ['#e9e2d0', '#8ac0c8', '#e0a878', '#b8d098']), B = pick(r, ['#f7f3e8', '#d9573b', '#2f6a8a', '#ffffff']); w = 5.6 + r() * 1.6;
    out.push(P(BOX(w + 0.5, 2.6, d + 0.5), '#8a857c', M(0, -1.1, 0)), P(BOX(w, 1.1, d), B, M(0, 0.7, 0)), P(BOX(w, 1.8, d), A, M(0, 2.1, 0)), P(prism(d + 1.3, 1.5, w + 0.9), pick(r, ['#9aa8b0', '#b0604a', '#7a98a8', '#c8c8c4']), M(0, 2.95, 0, 0, Math.PI / 2, 0)));
  } else if (k < 0.35) { const wall = pick(r, ['#f4ead2', '#e6dcc2', '#dce8dc']); out.push(P(BOX(w + 0.6, 2.4, d + 0.8), '#9a958c', M(0, -0.95, 0)), P(BOX(w, 2.7, d), wall, M(0, 1.6, 0)), P(pyramid(6.1, 2.1), pick(r, ['#b5513a', '#a04432', '#c4694a']), M(0, 3.95, 0, 0, 0, 0, 1.3, 1, 1.05))); for (const x of [-3.2, 3.2]) out.push(P(BOX(0.16, 2.7, 0.16), '#6b5440', M(x, 1.6, 3.2))); }
  else if (k < 0.7) { const wall = pick(r, ['#c8a874', '#b89464', '#d8bc88']); w = 6; out.push(P(BOX(w + 0.4, 2.4, d + 0.4), '#8a857c', M(0, -0.95, 0)), P(BOX(w, 2.6, d), wall, M(0, 1.5, 0))); for (let i = -3; i <= 3; i++) out.push(P(BOX(0.06, 2.6, 0.05), '#8a6a40', M(i * 0.95, 1.5, d / 2 + 0.03))); out.push(P(prism(d + 1.6, 2, w + 1), pick(r, ['#9a4a34', '#7a5a48', '#a8583c']), M(0, 2.75, 0, 0, Math.PI / 2, 0))); }
  else { const wall = pick(r, ['#f0b8a0', '#a8d4c4', '#f2dc90', '#c4d0ec']); w = 5.8; out.push(P(BOX(w, 5.4, d), wall, M(0, 1.9, 0)), P(BOX(w + 0.5, 0.2, 1.3), '#f2efe6', M(0, 2.55, d / 2 + 0.5)), P(pyramid(5.4, 1.7), '#a8503a', M(0, 5.4, 0, 0, 0, 0, 1.25, 1, 1.1))); win(out, m, -1.4, 3.6, d / 2 + 0.05, 1, 1, r); win(out, m, 1.4, 3.6, d / 2 + 0.05, 1, 1, r); }
  out.push(P(BOX(1, 2, 0.08), pick(r, ['#6b4a30', '#2f6a5a', '#8a3a2a']), M(0.2, 1.25, d / 2 + 0.04))); win(out, m, -1.9, 1.75, d / 2 + 0.05, 1, 0.9, r); win(out, m, 2.1, 1.75, d / 2 + 0.05, 0.9, 0.9, r);
  if (r() < 0.6) { const x = (r() < 0.5 ? -1 : 1) * 2.4; for (let i = 0; i < 3; i++) out.push(P(CYL(0.16, 0.11, 0.24, 7), '#b5603a', M(x + (i - 1) * 0.4, 0.35, d / 2 + 0.6)), P(ICO(0.2, 0), '#4a9a3a', M(x + (i - 1) * 0.4, 0.6, d / 2 + 0.6))); }
  if (r() < 0.35) { for (const x of [-1.6, 1.6]) out.push(P(BOX(0.06, 1.8, 0.06), '#7a5a3a', M(w / 2 + 2 + x, 0.9, 1))); for (let i = 0; i < 5; i++) out.push(P(BOX(0.42, 0.7, 0.03), pick(r, ['#ffffff', '#d9573b', '#2f6fd0', '#f2c94c', '#7ac08a']), M(w / 2 + 0.8 + i * 0.6, 1.4, 1))); }
  { const q = r(), sx = (r() < 0.5 ? -1 : 1) * (w / 2 + 1.1);
    if (q < 0.28) { const c = pick(r, ['#d9573b', '#2f6fd0', '#1d1d1d', '#2e9c6a']); for (const z of [0.2, 1.3]) out.push(P(new THREE.TorusGeometry(0.25, 0.07, 7, 14), '#222', M(sx, 0.32, d / 2 - z, 0, Math.PI / 2, 0))); out.push(P(BOX(0.28, 0.34, 0.9), c, M(sx, 0.62, d / 2 - 0.8)), P(BOX(0.26, 0.1, 0.7), '#26221f', M(sx, 0.86, d / 2 - 0.95)), P(BOX(0.24, 0.5, 0.1), c, M(sx, 0.75, d / 2 - 0.28, 0.25, 0, 0)), P(BOX(0.6, 0.04, 0.04), '#333', M(sx, 1.05, d / 2 - 0.3))); }
    else if (q < 0.5) { out.push(P(CYL(0.42, 0.38, 0.85, 12), '#3f8ac0', M(sx, 0.42, 0.4)), P(CYL(0.44, 0.44, 0.06, 12), '#2f6a98', M(sx, 0.87, 0.4))); }
    else if (q < 0.7) for (let k = 0; k < 3; k++) out.push(P(ICO(0.13, 1), k ? '#c8803a' : '#f2efe6', M(sx + (k - 1) * 0.6, 0.18, d / 2 + 0.6 + k * 0.4, 0, k, 0, 1, 0.95, 1.4)), P(ICO(0.07, 0), k ? '#c8803a' : '#f2efe6', M(sx + (k - 1) * 0.6, 0.36, d / 2 + 0.78 + k * 0.4)), P(ICO(0.03, 0), '#d9322a', M(sx + (k - 1) * 0.6, 0.44, d / 2 + 0.78 + k * 0.4)));
    if (r() < 0.4) out.push(P(new THREE.SphereGeometry(0.42, 12, 6, 0, 6.283, 0, 1.1), '#d8dcde', M(w * 0.3, 4.4, 0.4, -0.9, 0.5, 0)), P(CYL(0.03, 0.03, 1, 5), '#888', M(w * 0.3, 3.9, 0.3))); }
  tr(out, m); addBoxCol(m, w, d); return out;
}
// 고대 사원(짠디): 기단, 몸채, 층층이 줄어드는 지붕과 라트나 장식
function candi(o, x, y, z, s, tall, col = ['#94958c', '#a6a79d', '#80817a'], tiers = 3) {
  const B = (w, h, d, c, px, py, pz) => o.push(P(BOX(w * s, h * s, d * s), c, M(x + px * s, y + py * s, z + pz * s)));
  B(6, 0.7, 6, col[2], 0, 0.35, 0); B(5.3, 0.5, 5.3, col[0], 0, 0.95, 0); B(4.8, 0.3, 4.8, col[1], 0, 1.35, 0);
  B(3.6, 3.0, 3.6, col[0], 0, 3.0, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a); B(1.7 - Math.abs(dx) * 0.0, 2.5, 1.7, col[1], dx * 1.35, 2.7, dz * 1.35); o.push(P(BOX((Math.abs(dz) * 0.8 + Math.abs(dx) * 0.1) * s, 1.6 * s, (Math.abs(dx) * 0.8 + Math.abs(dz) * 0.1) * s), '#2c2c2a', M(x + dx * 2.18 * s, y + 2.4 * s, z + dz * 2.18 * s))); B(1.9, 0.35, 1.9, col[2], dx * 1.35, 4.05, dz * 1.35); }
  B(4.3, 0.35, 4.3, col[2], 0, 4.6, 0); B(4.0, 0.2, 4.0, col[1], 0, 4.9, 0);
  let yy = 5, w = 3.5; for (let t = 0; t < tiers; t++) { const h = 1.25 * tall * (1 - t * 0.1); B(w, h, w, t % 2 ? col[1] : col[0], 0, yy + h / 2, 0); B(w * 1.1, 0.22, w * 1.1, col[2], 0, yy + h, 0); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]]) o.push(P(CYL(0.02, 0.26 * s * w / 3, 1.0 * tall * s * w / 3, 6), col[1], M(x + a * w * 0.46 * s, y + (yy + h + 0.5 * tall * w / 3) * s, z + b * w * 0.46 * s))); yy += h + 0.1; w *= 0.72; }
  o.push(P(LATHE([[0.75, 0], [0.8, 0.25], [0.55, 0.6], [0.5, 1.0], [0.18, 1.5], [0.03, 2.3]], 10), col[0], M(x, y + yy * s, z, 0, 0, 0, s * w / 1.5, s * tall * 0.9, s * w / 1.5)));
}
const stoneMat = withClouds(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'stone');
function addMesh(parts, mat = stoneMat) { const m = new THREE.Mesh(merge(parts), mat); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
function lmArjuna() {
  const o = [], x0 = -1052, z0 = -870, y = H(x0, z0) - 0.1; o.push(P(BOX(34, 1.2, 46), '#6d8a4a', M(x0, y - 0.45, z0)));
  [[-6, -15, 1.15], [-6, 0, 1.0], [-6, 13, 1.05]].forEach(([a, b, s]) => { candi(o, x0 + a, y, z0 + b, s, 0.95, undefined, 2); addCol(x0 + a, z0 + b, 3.6); });
  o.push(P(BOX(4.6, 0.6, 7.6), '#6d6e69', M(x0 + 6, y + 0.3, z0 - 15)), P(BOX(3.4, 2.4, 6.2), '#83847d', M(x0 + 6, y + 1.8, z0 - 15)), P(prism(4.2, 2.6, 7), '#74756f', M(x0 + 6, y + 3, z0 - 15)), P(BOX(0.1, 1.5, 1), '#2c2c2a', M(x0 + 4.26, y + 1.4, z0 - 15))); addCol(x0 + 6, z0 - 15, 3.4);
  for (let k = 0; k < 26; k++) { const a = k * 2.4; o.push(P(BOX(0.7, 0.45, 0.5), k % 2 ? '#8c8d86' : '#6d6e69', M(x0 + 7 + Math.cos(a) * 4, y + 0.3, z0 + 6 + (k - 13) * 1.0, 0, a, 0))); }
  addMesh(o);
}
function lmSikidang() { // 끓는 웅덩이와 나무 데크
  const o = [], y = (x, z) => H(x, z);
  for (const [x, z, r, c] of [[-1112, -648, 5, '#8f9a92'], [-1098, -632, 2.6, '#a8a890'], [-1128, -662, 3.2, '#8f9a92']]) { const g = LATHE([[r + 1.6, 0], [r + 0.8, 0.8], [r, 0.7], [r - 0.3, 0.2]], 16); o.push(P(g, '#d8cfae', M(x, y(x, z) - 0.2, z)), P(CYL(r, r, 0.1, 16), c, M(x, y(x, z) + 0.15, z))); addCol(x, z, r + 1); }
  for (let k = 0; k < 14; k++) { const x = -1078 - k * 2, z = -684 + k * 1.6; o.push(P(BOX(2.2, 0.12, 1.6), k % 2 ? '#a07a50' : '#8f6c46', M(x, y(x, z) + 0.45, z, 0, 0.67, 0)), P(BOX(0.08, 0.9, 0.08), '#6a4a30', M(x, y(x, z) + 0.9, z + 0.8))); }
  for (let k = 0; k < 22; k++) { const a = k * 1.7, d = 12 + (k * 7 % 24), x = -1112 + Math.cos(a) * d, z = -648 + Math.sin(a) * d; o.push(P(new THREE.DodecahedronGeometry(0.5 + (k % 4) * 0.3), k % 3 ? '#c8c2b2' : '#e2d06a', M(x, y(x, z) + 0.1, z, k, k, 0))); }
  addMesh(o);
}
function lmBorobudur() {
  const x0 = -486, z0 = -252, o = [], y0 = H(x0, z0) - 0.4, C = ['#8f9088', '#a3a49a', '#7e7f76']; let y = y0;
  o.push(P(CYL(46, 52, 3, 28), '#5f8a44', M(x0, y0 - 1.2, z0)));
  const W = [58, 52, 46, 40, 34, 29]; W.forEach((w, i) => { const h = i ? 2.0 : 1.5; o.push(P(BOX(w, h, w * 0.72), C[i % 3], M(x0, y + h / 2, z0)), P(BOX(w * 0.72, h, w), C[i % 3], M(x0, y + h / 2, z0)), P(BOX(w * 0.87, h, w * 0.87), C[(i + 1) % 3], M(x0, y + h / 2, z0)));
    if (i) { const n = Math.floor(w * 0.72 / 3.2); for (let k = 0; k <= n; k++) for (const sg of [-1, 1]) for (const ax of [0, 1]) { const u = (k / n - 0.5) * w * 0.7, v = sg * (w / 2 - 0.45), px = ax ? v : u, pz = ax ? u : v; if (Math.abs(u) < 2) continue; o.push(P(BOX(1.1, 1.15, 1.1), C[1], M(x0 + px, y + h + 0.5, z0 + pz)), P(new THREE.ConeGeometry(0.5, 0.95, 6), C[0], M(x0 + px, y + h + 1.55, z0 + pz))); } }
    y += h; });
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, n = 13; for (let i = 0; i < n; i++) { const t = i / n, d = 30 - t * 16; o.push(P(BOX(3.2, 0.9, 1.4), C[2], M(x0 + Math.sin(a) * d, y0 + 0.3 + t * 11.2, z0 + Math.cos(a) * d, 0, a, 0))); } for (const i of [0.3, 0.62]) { const d = 30 - i * 16; for (const q of [-1.9, 1.9]) o.push(P(BOX(0.7, 3, 0.9), C[1], M(x0 + Math.sin(a) * d + Math.cos(a) * q, y0 + 1.4 + i * 11.2, z0 + Math.cos(a) * d - Math.sin(a) * q, 0, a, 0))); o.push(P(BOX(4.6, 0.8, 1), C[0], M(x0 + Math.sin(a) * d, y0 + 3.2 + i * 11.2, z0 + Math.cos(a) * d, 0, a, 0))); } }
  const bell = merge([P(LATHE([[0.95, 0], [1.0, 0.12], [0.86, 0.22], [0.9, 0.7], [0.72, 1.2], [0.34, 1.5], [0.3, 1.72], [0.2, 1.75], [0.06, 2.35], [0, 2.4]], 12), '#a9aaa0', null)]), pos = [];
  [[12.6, 32, 1.05], [9.4, 24, 1], [6.3, 16, 0.95]].forEach(([rad, n, s], i) => { o.push(P(CYL(rad + 1.3, rad + 1.5, 0.85, 36), C[(i + 1) % 3], M(x0, y + 0.42, z0))); y += 0.85; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; pos.push([x0 + Math.cos(a) * rad, y, z0 + Math.sin(a) * rad, s]); } });
  o.push(P(LATHE([[3.6, 0], [3.7, 0.4], [3.2, 0.7], [3.35, 2.4], [2.8, 3.9], [1.3, 4.8], [1.1, 5.4], [0.8, 5.5], [0.25, 8.2], [0, 8.4]], 20), '#8c8d86', M(x0, y, z0)));
  addMesh(o); const im = new THREE.InstancedMesh(bell, stoneMat, pos.length); pos.forEach(([x, yy, z, s], i) => im.setMatrixAt(i, _m4.compose(_p3.set(x, yy, z), _q2.identity(), _s3.set(s, s, s)))); im.castShadow = true; im.computeBoundingSphere(); scene.add(im);
  for (let a = 0; a < 40; a++) addCol(x0 + Math.cos(a / 40 * 6.283) * 33, z0 + Math.sin(a / 40 * 6.283) * 33, 3); addCol(x0, z0, 30);
}
function lmPrambanan() {
  const x0 = 295, z0 = -44, o = [], y = H(x0, z0) - 0.2; o.push(P(BOX(64, 1.8, 56), '#77786f', M(x0, y - 0.1, z0)), P(BOX(60, 0.5, 52), '#8a8b80', M(x0, y + 1, z0)));
  const yy = y + 1.2; for (const [b, s, t] of [[-16, 1.35, 1.35], [0, 1.85, 1.5], [16, 1.35, 1.35]]) candi(o, x0 - 6, yy, z0 + b, s, t, undefined, 4); for (const b of [-13, 0, 13]) candi(o, x0 + 14, yy, z0 + b, 0.85, 1.1, undefined, 3);
  for (const sg of [-1, 1]) for (let k = -7; k <= 7; k++) { o.push(P(BOX(3.8, 1.3, 0.8), '#74756c', M(x0 + k * 4, yy + 0.4, z0 + sg * 25.5))); if (k > -7 && k < 7) o.push(P(BOX(0.8, 1.3, 3.6), '#74756c', M(x0 + sg * 29.5, yy + 0.4, z0 + k * 3.7))); }
  for (let k = 0; k < 46; k++) { const a = k / 46 * 6.283, rr = 40 + (k % 3) * 4, x = x0 + Math.cos(a) * rr, z = z0 + Math.sin(a) * rr * 0.92, q = roadQuery(x, z); if (q && Math.abs(q.lat) < q.hw + 5) continue; o.push(P(BOX(2.4, 0.5, 2.4), '#6d6e66', M(x, H(x, z) + 0.2, z, 0, a, 0))); if (k % 4 === 0) candi(o, x, H(x, z), z, 0.42, 1.2, undefined, 2); else for (let j = 0; j < 4; j++) o.push(P(BOX(0.7, 0.5, 0.6), j % 2 ? '#8a8b82' : '#77786f', M(x + (j % 2) * 0.9 - 0.4, H(x, z) + 0.6 + (j > 2 ? 0.4 : 0), z + (j > 1 ? 0.8 : -0.5), 0, j, 0))); }
  addMesh(o); addBoxCol(M(x0, 0, z0), 64, 56);
}
function lmPoten() { // 어두운 돌담, 갈라진 문(짠디 븐타르), 가운데 파드마사나
  const x0 = 1165, z0 = 762, o = [], y = H(x0, z0) - 0.2, C = ['#75706a', '#87817a', '#5f5a55'];
  o.push(P(BOX(34, 0.8, 30), C[1], M(x0, y + 0.1, z0)));
  for (const [x, z, w, d] of [[0, 15, 34, 0.8], [17, 0, 0.8, 30], [-17, 0, 0.8, 30], [-11, -15, 12, 0.8], [11, -15, 12, 0.8]]) { o.push(P(BOX(w, 2.2, d), C[0], M(x0 + x, y + 1.4, z0 + z)), P(BOX(w + 0.3, 0.3, d + 0.4), C[2], M(x0 + x, y + 2.6, z0 + z))); addBoxCol(M(x0 + x, 0, z0 + z), Math.max(w, 1.6), Math.max(d, 1.6)); }
  for (const sg of [-1, 1]) for (let k = 0; k < 7; k++) o.push(P(BOX(3.4 - k * 0.45, 1.1, 2.6 - k * 0.2), k % 2 ? C[0] : C[1], M(x0 + sg * (3.5 + (k * 0.0) - k * 0.225 + 0.0 + 0) - sg * 0, y + 1 + k * 1.05, z0 - 15)));
  for (const [x, z, s] of [[0, 8, 1.5], [-9, 6, 1], [9, 6, 1], [-9, -5, 0.8], [9, -5, 0.8]]) { for (let k = 0; k < 6; k++) o.push(P(BOX((2.6 - k * 0.33) * s, 0.9 * s, (2.6 - k * 0.33) * s), k % 2 ? C[1] : C[0], M(x0 + x, y + (0.9 + k * 0.85) * s, z0 + z))); o.push(P(BOX(0.7 * s, 0.9 * s, 0.4 * s), '#d9a02a', M(x0 + x, y + 5.7 * s, z0 + z))); }
  o.push(P(BOX(8, 0.5, 6), C[1], M(x0, y + 0.7, z0 - 3))); for (const a of [-1, 1]) for (const b of [-1, 1]) o.push(P(BOX(0.3, 3, 0.3), '#7a4a2a', M(x0 + a * 3.5, y + 2.4, z0 - 3 + b * 2.5))); o.push(P(pyramid(8, 2), '#3a3632', M(x0, y + 4.8, z0 - 3, 0, 0, 0, 1.2, 1, 0.9)));
  for (const sg of [-1, 1]) o.push(P(BOX(0.7, 1.5, 0.5), '#f7f3e8', M(x0 + sg * 6.2, y + 1.6, z0 - 17)), P(BOX(0.74, 0.5, 0.54), '#f2c94c', M(x0 + sg * 6.2, y + 1.3, z0 - 17)));
  addMesh(o);
  // 분화구로 오르는 계단
  const st = []; for (let k = 0; k < 46; k++) { const t = k / 46, x = 1160 - 2 * t, z = 855 - 74 + t * 54, yy = H(x, z); st.push(P(BOX(3, 0.35, 1.5), k % 2 ? '#8a857c' : '#7a756c', M(x, yy + 0.25, z))); if (k % 3 === 0) for (const a of [-1.5, 1.5]) st.push(P(BOX(0.08, 1, 0.08), '#c8c4b8', M(x + a, yy + 0.8, z))); } addMesh(st);
}
function lmViewpoint() { const x0 = 1100, z0 = 490, o = []; for (let k = 0; k < 11; k++) { const x = 1068 + k * 5.4, z = 497 - Math.abs(k - 5) * 0.6, y = H(x, z); o.push(P(BOX(0.12, 1.1, 0.12), '#f2efe6', M(x, y + 0.5, z)), P(BOX(5.4, 0.08, 0.08), '#d9573b', M(x + 2.7, y + 1, z)), P(BOX(5.4, 0.06, 0.06), '#f2efe6', M(x + 2.7, y + 0.6, z))); } addMesh(o); }
function lmTugu() { bTugu(-17, H(-17, 63) + 0.05, 62); }

// 파사르: 대나무 천막 셋이 나란히, 가운데가 내 자리
function bPasarTent(r, m, P0, sign) {
  const out = [], c = ['#d9573b', '#f2c94c', '#2f7a8a'];
  for (let t = -1; t <= 1; t++) { const x = t * 5; for (const a of [-2.2, 2.2]) for (const z of [-1.4, 2.2]) out.push(P(CYL(0.05, 0.06, 2.9, 7), '#b89a5a', M(x + a, 1.45, z))); for (let k = 0; k < 9; k++) out.push(P(BOX(0.52, 0.05, 4.2), k % 2 ? '#f7f1e2' : c[t + 1], M(x - 2.08 + k * 0.52, 3.0 - Math.abs(k - 4) * 0.05, 0.4, 0.1, 0, 0)), P(new THREE.ConeGeometry(0.24, 0.3, 4), k % 2 ? '#f7f1e2' : c[t + 1], M(x - 2.08 + k * 0.52, 2.62, 2.5, Math.PI, 0.78, 0, 1, 1, 0.2))); out.push(P(BOX(4.4, 0.03, 3.2), ['#b8885a', '#c8a26a', '#a87a50'][t + 1], M(x, 0.03, 0.4))); }
  for (const [t, ty] of [[-1, P0.near[0]], [1, P0.near[1]]]) { const g = []; GOODSVIEW[ty](g, 4); g.forEach(q => q.applyMatrix4(M(t * 5, 0.04, 0.2))); out.push(...g); }
  for (let k = 0; k < 13; k++) out.push(P(BOX(0.34, 0.36, 0.012), ['#d9573b', '#f2c94c', '#2e9c6a', '#ffffff', '#2f6fa8'][k % 5], M(-7 + k * 1.16, 3.35 - Math.sin(k / 12 * Math.PI) * 0.3, 2.75)));
  out.push(P(BOX(1.9, 0.05, 1.1), '#7a2a3a', M(0, 0.07, 0.75))); for (let k = 0; k < 7; k++) out.push(P(BOX(0.05, 0.055, 1.1), '#e2b86a', M(-0.84 + k * 0.28, 0.072, 0.75)));
  out.push(P(BOX(3.6, 0.6, 0.06), '#5a4030', M(0, 3.75, 2.3))); tr(out, m); SHOPSIGNS.push({ m: m.clone().multiply(M(0, 3.75, 2.35)), w: 3.5, h: 0.58, type: sign }); for (const x of [-5, 5]) { const q = V3(x, 0, 0.7).applyMatrix4(m); addCol(q.x, q.z, 1.3); } return out;
}

// ============================================================
// 11. 배치: 랜드마크 → 가게 → 살림집
// ============================================================
const SIGNS = [], NPCPOS = {}, BURMA = false, LANDMARKS = [], FOODS = [], INNS = [], PASARS = [], PROPT = [];
const NODE = name => NODES[NODEI[name]];
{
  const r = mulberry32(SEED + 4242), RES = [];
  const reserve = (x, z, rad) => RES.push([x, z, rad]), free = (x, z, rad = 0) => !RES.some(([a, b, c]) => (x - a) ** 2 + (z - b) ** 2 < (c + rad) ** 2);
  const at = (e, s, lat) => { const p = placeAt(e, s, lat, true); return { p, m: M(p.x, p.y, p.z, 0, p.yaw, 0) }; };
  const put = (x, z, list) => pushProp(x, z, list), mAt = (x, z, yaw) => M(x, H(x, z), z, 0, yaw, 0);
  const offRoad = (x, z, pad) => { const q = roadQuery(x, z); return !q || Math.abs(q.lat) > q.hw + pad; };
  const swOf = st => st === 'malioboro' || st === 'city' ? SW : 0;
  for (const n of R.npcs) { const q = roadFrac(n.road, n.f), st = SECS[n.road].style; NPCPOS[n.id] = { ...q, side: n.side }; const p = placeAt(q.e, q.s, n.side * (SECS[n.road].hw + (swOf(st) ? 1.1 : 2.2)), false); reserve(p.x, p.z, 2.4); }
  // 랜드마크
  lmArjuna(); reserve(-1052, -868, 27); lmSikidang(); reserve(-1112, -648, 42); for (const L of TARNS) reserve(L.x, L.z, Math.max(L.rx, L.rz) + 5);
  lmBorobudur(); reserve(-486, -252, 50); lmPrambanan(); reserve(295, -44, 52); lmPoten(); reserve(1165, 762, 26); lmViewpoint(); reserve(1100, 505, 26);
  { const o = [], x = -338, z = -206; candi(o, x, H(x, z), z, 1.1, 1, undefined, 2); addMesh(o); addCol(x, z, 4); reserve(x, z, 11); }
  lmTugu(); reserve(-17, 62, 12);
  { const S = SQUARES[0], y = SQ_H[0]; banyan(S.x - 11, y, S.z + 4); banyan(S.x + 11, y, S.z + 4); reserve(S.x, S.z, S.half + 2); const mx = S.x - S.half - 15; put(mx, S.z, bMasjid(mAt(mx, S.z, Math.PI / 2))); reserve(mx, S.z, 12); put(S.x, 352, bPendopo(mAt(S.x, 350, Math.PI))); reserve(S.x, 350, 14); put(S.x, 400, bKraton(mAt(S.x, 396, Math.PI))); reserve(S.x, 396, 54); }
  put(-66, 249, bColonial(r, mAt(-68, 251, Math.PI), 22, 'bank')); reserve(-68, 251, 17); put(0, 250, bColonial(r, mAt(2, 252, Math.PI), 22, 'post')); reserve(2, 252, 17);
  for (const s of R.sights) LANDMARKS.push({ x: (s.at || s.g)[0], z: (s.at || s.g)[1], ko: s.ko, id: s.id });
  // 주유소 · 숙소
  const stSign = signOf('SPBU', '#d23a2a', '#ffffff', 'bold'), innSign = signOf('Penginapan', '#2f7a5a', '#ffffff', 'bold');
  for (const S of R.stations) { const q = roadFrac(S.road, S.f), hw = SECS[S.road].hw, st = swOf(SECS[S.road].style), { p, m } = at(q.e, q.s, S.side * (hw + st + 5)); put(p.x, p.z, bStation(m, stSign)); reserve(p.x, p.z, 11); const t = placeAt(q.e, q.s + 7, S.side * (hw + st + 1.4), false); put(t.x, t.z, [P(BOX(0.35, 8, 0.35), '#e9e6dc', M(t.x, t.y + 4, t.z)), P(BOX(2.2, 2.2, 0.4), '#d23a2a', M(t.x, t.y + 8.4, t.z, 0, t.h, 0)), P(BOX(1.1, 1.3, 0.46), '#ffffff', M(t.x, t.y + 8.4, t.z, 0, t.h, 0)), P(BOX(0.7, 0.4, 0.5), '#d23a2a', M(t.x, t.y + 8.7, t.z, 0, t.h, 0))]); addCol(t.x, t.z, 0.4); }
  for (const S of R.inns) { const q = roadFrac(S.road, S.f), { p, m } = at(q.e, q.s, S.side * (SECS[S.road].hw + 9)); put(p.x, p.z, bInn(r, m, innSign)); reserve(p.x, p.z, 8); INNS.push({ x: p.x, z: p.z }); }
  // 파사르
  for (const Q of R.pasars) { const q = roadFrac(Q.road, Q.f), st = SECS[Q.road].style, { p, m } = at(q.e, q.s, Q.side * (SECS[Q.road].hw + swOf(st) + 5)); put(p.x, p.z, bPasarTent(r, m, Q, signOf(Q.l, '#5a2f1e', '#f6e3c0', 'brush'))); reserve(p.x, p.z, 8.5); PASARS.push({ ...Q, x: p.x, z: p.z, m }); LANDMARKS.push({ x: p.x, z: p.z, ko: Q.ko, id: 'pasar-' + Q.id, pasar: 1 }); }
  for (const p of PASARS) R.clear.push([p.x, p.z, 5]);
  reserve(296, 20, 11); R.clear.push([296, 20, 10]); reserve(302, 32, 7); R.clear.push([302, 32, 8]);
  // 이름과 물건이 모두 다른 가게
  const addShop = (S, d) => { const s = { ...d, t: S.t, type: S.type, good: S.good || null, food: S.food || null, id: SHOPS.length }; if (s.food) { const rr = mulberry32(SEED + 31 * SHOPS.length + 7); s.menu = s.food.map(id => ({ id, p: Math.max(4, Math.round(R.foods[id].p * (0.82 + rr() * 0.4))) })); } SHOPS.push(s); R.clear.push([s.x, s.z, 4.4]); return s; };
  for (const S of R.shops) { const q = roadFrac(S.road, S.f), st = SECS[S.road].style, dz = { ruko: 5.8, toko: 5.4, gubuk: 4.4, kios: 3.6, tenda: 3.6 }[S.form]; const { p, m } = at(q.e, q.s, S.side * (SECS[S.road].hw + swOf(st) + dz)); const d = bStore(r, m, S.form, S.type, S.t); put(p.x, p.z, d.parts); reserve(p.x, p.z, 5.2); addShop(S, d); }
  // 말리오보로: 회랑 상가가 빈틈없이 이어짐
  { const k = EDGES.findIndex(E => SECS[E.road].style === 'malioboro'), E = EDGES[k], hw = SECS[E.road].hw;
    [1, -1].forEach((side, ri) => { // 남쪽으로 달릴 때 오른쪽(+1)이 서쪽
      let s = 13; for (const [t, type, good, food] of R.row[ri]) { if (type === 'MARKET') { const { p, m } = at(k, s + 17, side * (hw + SW + 9.5)); const mm2 = m.clone().multiply(new THREE.Matrix4().makeScale(0.74, 0.86, 0.72)); put(p.x, p.z, bPasar(mm2, signOf('Pasar Beringharjo', '#2f7a5a', '#ffffff', 'bold'))); reserve(p.x, p.z, 17); s += 35; continue; }
        const w = 5.6 + r() * 1.5; if (s + w > E.L - 12) break; const { p, m } = at(k, s + w / 2, side * (hw + SW + 5)); const d = bRukoM(r, m, type, t, w); put(p.x, p.z, d.parts); reserve(p.x, p.z, 4.5); addShop({ t, type, good, food }, d); s += w + 0.05; }
      const furn = []; for (let q = 14; q < E.L - 10; q += 15) { const p = placeAt(k, q, side * (hw + 0.7), false); malLamp(furn, p.x, H(p.x, p.z) + 0.18, p.z, p.h); const b = placeAt(k, q + 7, side * (hw + 0.9), false); if (free(b.x, b.z, 0.6)) { bench(furn, b.x, H(b.x, b.z) + 0.18, b.z, b.h + (side > 0 ? -Math.PI / 2 : Math.PI / 2)); addCol(b.x, b.z, 0.4); } }
      roadAt(k, E.L / 2, _ra); put(_ra.x, _ra.z, furn); });
    // 손님을 기다리는 베짝과 안동
    [[0.24, 1, 'becak'], [0.3, 1, 'becak'], [0.36, 1, 'becak'], [0.62, 1, 'andong'], [0.74, -1, 'andong'], [0.5, -1, 'becak'], [0.86, 1, 'becak']].forEach(([f, sd, kind]) => { const p = placeAt(k, f * E.L, sd * (hw + 1.9), false); if (!free(p.x, p.z, 0.4)) return; const v = vehModel(kind, r); v.g.position.set(p.x, H(p.x, p.z) + 0.18, p.z); v.g.rotation.y = p.h + (sd > 0 ? Math.PI : 0); scene.add(v.g); PROPT.push({ t: kind === 'becak' ? 'becak' : 'horse', x: p.x, y: H(p.x, p.z), z: p.z }); addCol(p.x, p.z, 0.8); }); }
  // 모래바다의 지프와 말
  { const N = NODE('POTEN'), JC = ['#d9573b', '#2f6fd0', '#e9b23a', '#2e9c6a', '#f2efe6', '#e07a9a', '#5aa0b0']; for (let i = 0; i < 7; i++) { const x = N.x + 14 + i * 3.4, z = N.z + 26 + (i % 2) * 0.6; if (!offRoad(x, z, 3)) continue; const v = vehModel('jeep', r, JC[i]); v.g.position.set(x, H(x, z), z); v.g.rotation.y = Math.PI; scene.add(v.g); PROPT.push({ t: 'jeep', x, y: H(x, z), z }); addCol(x, z, 1.3); }
    for (let i = 0; i < 6; i++) { const x = 1138 + i * 5, z = 725 + (i % 3) * 3, o = []; if (!offRoad(x, z, 3)) continue; horse(o, 0, 0, pick(r, ['#7a4a2a', '#4a3020', '#c8b8a0', '#2a1e18'])); o.push(P(BOX(0.6, 0.12, 0.7), pick(r, JC), M(0, 1.46, 0))); const m = new THREE.Mesh(merge(o), solidMat); m.position.set(x, H(x, z), z); m.rotation.y = r() * 6; m.castShadow = true; scene.add(m); PROPT.push({ t: 'horse', x, y: H(x, z), z }); addCol(x, z, 0.8); }
    const V = NODE('VIEW'); for (let i = 0; i < 4; i++) { const x = 1052 - i * 3.4, z = 474 - i * 2.2 - 0; const q = roadQuery(x, z); const zz = q && Math.abs(q.lat) < 6 ? z + 9 : z; const v = vehModel('jeep', r, JC[i + 2]); v.g.position.set(x, H(x, zz), zz); v.g.rotation.y = 0.4; scene.add(v.g); addCol(x, zz, 1.5); }
    put(1112, 508, bSala(mAt(1122, 503, 0))); }
  // 살림집: 지역마다 다른 모양과 밀도
  const cityTree = (x, z) => { const y = H(x, z); put(x, z, [P(CYL(0.16, 0.24, 2.8, 6), '#6a5a48', M(x, y + 1.4, z)), P(new THREE.DodecahedronGeometry(1.7, 1), pick(r, ['#4b8c3c', '#5a9c46', '#3f7d38']), M(x, y + 3.9, z, 0, r() * 3, 0, 1.15, 0.85, 1.15))]); addCol(x, z, 0.35); };
  const DENS = { city: [8.5, 1], town: [12, 0.85], highland: [15, 0.75], rural: [62, 0.5], mountain: [70, 0.4], sand: [15, 0.8], malioboro: [0, 0] };
  for (let k = 0; k < EDGES.length; k++) {
    const E = EDGES[k], rd = SECS[E.road], st = rd.style, hw = rd.hw, [gap, pr] = DENS[st]; if (!gap) continue;
    for (let s = 12; s < E.L - 10; s += gap * (0.85 + r() * 0.35)) for (const side of [-1, 1]) {
      if (r() > pr) continue; if (E.road === 13) continue; if (E.road === 14 && s < E.L * 0.55) continue;
      const off = hw + swOf(st) + (st === 'city' ? 4.4 : st === 'rural' || st === 'mountain' ? 9 + r() * 14 : 7 + r() * 3), { p, m } = at(k, s, side * off); if (!free(p.x, p.z, 4.6) || !offRoad(p.x, p.z, 4.6)) continue;
      baseH(p.x, p.z); if (SURF.water || SURF.ash || SURF.pale > 0.05) continue; if (Math.abs(H(p.x + 4, p.z) - H(p.x - 4, p.z)) > 3 || Math.abs(H(p.x, p.z + 4) - H(p.x, p.z - 4)) > 3) continue;
      const zone = zoneAt(p.x, p.z); put(p.x, p.z, r() < 0.16 && zone !== 'dieng' && zone !== 'bromo' ? bJoglo(r, m) : bRumah(r, m, zone)); reserve(p.x, p.z, 4.6);
      if (st !== 'rural' && st !== 'mountain' && r() < 0.6) { const b = at(k, s + 5, side * (off + 11 + r() * 5)); if (free(b.p.x, b.p.z, 4.6) && offRoad(b.p.x, b.p.z, 5)) { baseH(b.p.x, b.p.z); if (!SURF.water && !SURF.ash && !SURF.pale) { put(b.p.x, b.p.z, bRumah(r, b.m, zone)); reserve(b.p.x, b.p.z, 4.6); } } }
    }
    if (st === 'city') for (let s = 14; s < E.L - 10; s += 13) for (const side of [-1, 1]) { const p = placeAt(k, s, side * (hw + 0.8), false); if (free(p.x, p.z, 0.4)) cityTree(p.x, p.z); }
    if (st === 'highland') for (let s = 10; s < E.L - 8; s += 7) for (const side of [-1, 1]) { if (r() < 0.4) continue; const p = placeAt(k, s, side * (hw + 1.6), false); if (free(p.x, p.z, 0.5)) { put(p.x, p.z, [P(ICO(0.35, 0), '#4a8a3a', M(p.x, p.y + 0.2, p.z)), P(ICO(0.16, 0), pick(r, ['#e07ab0', '#ffffff', '#f2c94c', '#8a6ad0']), M(p.x + 0.15, p.y + 0.5, p.z), 0)]); } }
  }
  // 다리 난간·교각, 전신주
  const wires = [];
  for (let k = 0; k < EDGES.length; k++) {
    const E = EDGES[k], st = SECS[E.road].style;
    for (let i = E.a; i < E.b; i++) if (RB[i]) { const h = RH[i], [rx, rz] = rightOf(h), hw = RW[i] + 1.25; if ((i - E.a) % 3 === 0) for (const sg of [-1, 1]) put(RX[i], RZ[i], [P(BOX(0.12, 1.0, 0.12), '#e9e6dc', M(RX[i] + rx * hw * sg, RE[i] + 0.5, RZ[i] + rz * hw * sg)), P(BOX(0.1, 0.1, 6.1), '#d9573b', M(RX[i] + rx * hw * sg, RE[i] + 1.0, RZ[i] + rz * hw * sg, 0, h, 0)), P(BOX(0.08, 0.08, 6.1), '#e9e6dc', M(RX[i] + rx * hw * sg, RE[i] + 0.55, RZ[i] + rz * hw * sg, 0, h, 0))]); if ((i - E.a) % 9 === 0) { const y0 = baseH(RX[i], RZ[i]); put(RX[i], RZ[i], [P(CYL(0.8, 1, RE[i] - y0 + 2, 10), '#b8b8b2', M(RX[i], (RE[i] + y0) / 2 - 1.2, RZ[i]))]); } }
    if (st === 'malioboro' || st === 'sand' || st === 'city') continue;
    let prev = null; for (let s = 16; s < E.L - 8; s += 34) { roadAt(k, s, _ra); if (RB[_ra.i] || _ra.node < 10) { prev = null; continue; } const p = placeAt(k, s, -SIDE * (_ra.hw + 2), false); if (!free(p.x, p.z, 0.4)) { prev = null; continue; }
      put(p.x, p.z, [P(CYL(0.1, 0.14, 7.6, 6), '#b9b4aa', M(p.x, p.y + 3.8, p.z)), P(BOX(1.6, 0.1, 0.1), '#8d8a84', M(p.x, p.y + 7.1, p.z, 0, p.h + Math.PI / 2, 0))]); addCol(p.x, p.z, 0.25); const [rx, rz] = rightOf(p.h), ends = [-0.7, 0, 0.7].map(o => [p.x + rx * o, p.y + 7.2, p.z + rz * o]);
      if (prev) for (let w = 0; w < 3; w++) { const a = prev[w], b = ends[w]; for (let t = 0; t < 6; t++) { const t0 = t / 6, t1 = (t + 1) / 6; wires.push(lerp(a[0], b[0], t0), lerp(a[1], b[1], t0) - Math.sin(Math.PI * t0) * 0.6, lerp(a[2], b[2], t0), lerp(a[0], b[0], t1), lerp(a[1], b[1], t1) - Math.sin(Math.PI * t1) * 0.6, lerp(a[2], b[2], t1)); } } prev = ends; }
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x2c2f33 })));
  for (const rs of R.roadSigns) { const f = roadFrac(rs.road, rs.f); SIGNS.push({ e: f.e, s: f.s, ...rs }); }
  for (const [, list] of propParts) { const m = new THREE.Mesh(merge(list), solidMat); m.castShadow = true; m.receiveShadow = true; roadGroup.add(m); }
  if (litParts.length) scene.add(new THREE.Mesh(merge(litParts), litMat));
}

// --- 라우산 계단논: 등고선을 따라 논바닥 · 논두렁 · 비탈을 이음 ---
const terraceMesh = (() => {
  const dx = 2.6, N = Math.round((TER.x1 - TER.x0 + 20) / dx), A = 22, B = 150, du = 1.2, st = TER.step, cols = []; let lo = 1e9, hi = -1e9;
  const rz = x => x < 500 ? lerp(60, 100, (x - 400) / 100) : lerp(100, 172, (x - 500) / 100);
  for (let i = 0; i <= N; i++) { const x = TER.x0 - 10 + i * dx, r = rz(x), up = []; let m = -1e9, last = null; for (let u = A; u <= B; u += du) { const b = baseH0(x, r - u), g = (b + 30 * Math.pow(clamp((u - 14) / 126, 0, 1), 1.15) + 2.2 * Math.sin(x * 0.045) + 1.2 * Math.sin(x * 0.11 + 2)) / st; if (last == null) { m = g; up.n0 = Math.floor(g); } while (m < g) { const nx = Math.floor(m) + 1; if (nx > g) { m = g; break; } up[nx] = u; m = nx; } last = g; } cols.push({ x, r, up, q: m }); lo = Math.min(lo, up.n0); hi = Math.max(hi, Math.floor(m)); }
  for (let pass = 0; pass < 2; pass++) for (let n = lo; n <= hi; n++) { const v = cols.map(c => c.up[n]); for (let i = 1; i < cols.length - 1; i++) if (v[i - 1] != null && v[i] != null && v[i + 1] != null) cols[i].up[n] = (v[i - 1] + v[i] * 2 + v[i + 1]) / 4; }
  const at = (c, n) => n <= c.up.n0 ? A : c.up[n] ?? B, pos = [], col = [], c3 = new THREE.Color(), quad = (a, b, c, d, hex, j = 0) => { c3.set(hex); const k = 1 + j; for (const p of [a, b, c, a, c, d]) { pos.push(...p); col.push(c3.r * k, c3.g * k, c3.b * k); } }, tuft = [], r0 = mulberry32(4242), P3 = (c, u, h) => [c.x, h, c.r - u];
  for (let n = lo; n <= hi; n++) { const y = n * st; for (let i = 0; i < N; i++) { const c = cols[i], d = cols[i + 1], a0 = at(c, n), a1 = at(c, n + 1), b0 = at(d, n), b1 = at(d, n + 1); if (a1 - a0 < 0.05 && b1 - b0 < 0.05) continue; const kind = hashInt(n, Math.floor((i + n * 5) / 15), SEED) % 6, wet = kind === 0 || kind === 3, hex = wet ? '#a9c6cf' : kind === 1 ? '#d2b93f' : kind === 2 ? '#4f9a35' : kind === 4 ? '#8cc44a' : '#68ae3c', bw = Math.min(0.45, (a1 - a0) * 0.3), bw2 = Math.min(0.45, (b1 - b0) * 0.3);
    quad(P3(c, a0 + 0.3, y - 0.02), P3(d, b0 + 0.3, y - 0.02), P3(d, b1, y - 0.02), P3(c, a1, y - 0.02), hex, ((n * 7 + Math.floor(i / 15)) % 3 - 1) * 0.04); if (n > c.up.n0) { quad(P3(c, a0 - 0.3, y - st), P3(d, b0 - 0.3, y - st), P3(d, b0, y + 0.13), P3(c, a0, y + 0.13), '#a3b455', (i % 3) * 0.05); quad(P3(c, a0, y + 0.13), P3(d, b0, y + 0.13), P3(d, b0 + bw2, y + 0.13), P3(c, a0 + bw, y + 0.13), '#b9cf62'); quad(P3(c, a0 + bw, y + 0.13), P3(d, b0 + bw2, y + 0.13), P3(d, b0 + bw2, y - 0.02), P3(c, a0 + bw, y - 0.02), '#8f9a48'); }
    if (!wet && a1 - a0 > 1.6) for (let k = 0; k < 2; k++) for (let u = a0 + 0.9; u < a1 - 0.4; u += 1.05) tuft.push([c.x + (k + 0.5) * dx / 2 + (r0() - 0.5) * 0.3, y, c.r - u - (d.r - c.r) * 0.5 * 0, kind]); } 
    for (const c of [cols[0], cols[N]]) { const a0 = at(c, n), a1 = at(c, n + 1); if (a1 - a0 > 0.05) { quad(P3(c, a0, y - 4), P3(c, a1, y - 4), P3(c, a1, y), P3(c, a0, y), '#93a04a'); quad(P3(c, a1, y - 4), P3(c, a0, y - 4), P3(c, a0, y), P3(c, a1, y), '#93a04a'); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, withClouds(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'none')); m.receiveShadow = true; scene.add(m);
  const tg = merge([P(new THREE.ConeGeometry(0.17, 0.5, 4), '#ffffff', M(0, 0.22, 0), 0), P(new THREE.ConeGeometry(0.1, 0.62, 3), '#ffffff', M(0.1, 0.25, 0.05, 0, 0, -0.35), 0)]), T = new THREE.InstancedMesh(tg, withClouds(new THREE.MeshLambertMaterial({ vertexColors: true }), 'none'), tuft.length), mm = new THREE.Matrix4(); tuft.forEach((t, i) => { mm.compose(V3(t[0], t[1], t[2]), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), i), V3(1, 0.8 + (i % 5) * 0.1, 1)); T.setMatrixAt(i, mm); T.setColorAt(i, c3.set(t[3] === 1 ? '#e0c64e' : t[3] === 2 ? '#3f8a2c' : '#7cc242')); }); T.frustumCulled = false; T.visible = false; scene.add(T); m.userData.tuft = T; return m; })();
// 표지판과 가게 간판 (폰트가 준비된 뒤 글자를 그림)
async function makeSigns() {
  try { await Promise.race([Promise.all(['700 60px "Noto Sans Myanmar"', '700 60px "Padauk"', '700 60px "Noto Sans Javanese"', '700 60px "Rubik"', '400 60px "Pacifico"', '700 40px "Noto Sans KR"'].map(f => document.fonts.load(f, 'ꦢa'))), new Promise(r => setTimeout(r, 3500))]); } catch (e) { }
  for (const S of SIGNS) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = S.bg; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(12, 12, 488, 232); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (S.local) { x.font = '700 70px ' + FONT_LOCAL; x.fillText(S.local, 256, 100, 460); x.font = '700 40px "Rubik","Noto Sans KR",sans-serif'; x.fillText(S.latin, 256, 196, 460); }
    else { x.font = '700 76px "Rubik","Noto Sans KR",sans-serif'; x.fillText(S.latin, 256, 128, 460); }
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    roadAt(S.e, S.s, _ra); const p = placeAt(S.e, S.s, SIDE * (_ra.hw + (SECS[_ra.road].style === 'malioboro' || SECS[_ra.road].style === 'city' ? SW - 0.6 : 2.4)), false);
    const g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.h + Math.PI;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshLambertMaterial({ map: tex })); board.position.y = 2.7; g.add(board);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), new THREE.MeshLambertMaterial({ color: 0x9a9a9a })); back.position.set(0, 2.7, -0.02); back.rotation.y = Math.PI; g.add(back);
    for (const sx of [-1.1, 1.1]) { const post = new THREE.Mesh(CYL(0.06, 0.06, 3.5, 6), new THREE.MeshLambertMaterial({ color: 0xb0b0b0 })); post.position.set(sx, 1.75, -0.05); g.add(post); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); addCol(p.x, p.z, 1.4);
  }
  const types = SIGNTYPES, CW = 768, CHH = 128;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CHH * types.length; const x = cv.getContext('2d');
  types.forEach((t, i) => {
    const y0 = i * CHH; x.fillStyle = t.bg; x.fillRect(0, y0, CW, CHH); x.strokeStyle = t.fg; x.globalAlpha = 0.6; x.lineWidth = 6; x.strokeRect(8, y0 + 8, CW - 16, CHH - 16); x.globalAlpha = 1;
    x.fillStyle = t.fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = t.font === 'my' ? (i % 2 ? '700 66px "Padauk","Noto Sans Myanmar",sans-serif' : '700 66px "Noto Sans Myanmar","Padauk",sans-serif') : t.font === 'brush' ? '400 68px "Pacifico",sans-serif' : '700 70px "Rubik",sans-serif';
    x.fillText(t.t, CW / 2, y0 + CHH / 2 + 4, CW - 80);
  });
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
  const pos = [], uv = [];
  for (const S of SHOPSIGNS) {
    const v0 = 1 - (S.type + 1) / types.length, v1 = 1 - S.type / types.length;
    const c = [[-S.w / 2, -S.h / 2, 0, v0], [S.w / 2, -S.h / 2, 1, v0], [S.w / 2, S.h / 2, 1, v1], [-S.w / 2, S.h / 2, 0, v1]].map(([a, b, u, v]) => { const p = V3(a, b, 0).applyMatrix4(S.m); return [p.x, p.y, p.z, u, v]; });
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(c[k][0], c[k][1], c[k][2]); uv.push(c[k][3], c[k][4]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, withClouds(new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 }))));
}

// ============================================================
// 12. 하늘 · 물 · 구름 · 먼 산 · 화산 · 비 · 흙먼지
// ============================================================
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: V3(0, 1, 0) }, sunVis: { value: 1 }, moonDir: { value: V3(0, 1, 0) }, night: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(12000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 top,hor,sunCol,sunDir,moonDir;uniform float sunVis,night;
  float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.5));if(y<0.)c=hor;
  float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,6.)*.28+pow(s,48.)*.45)*sunVis;c=mix(c,vec3(1.6,1.5,1.35),smoothstep(.99935,.9996,s)*sunVis);
  vec3 cell=floor(d*380.);float h=hs(cell);c+=vec3(.9,.95,1.)*step(.9972,h)*smoothstep(.04,.35,y)*night*1.2;
  float m=max(dot(d,moonDir),0.);c+=vec3(.55,.62,.85)*pow(m,90.)*.35*night;c=mix(c,vec3(1.35,1.38,1.5),smoothstep(.99955,.9997,m)*night);
  gl_FragColor=vec4(c,1.);}`
}));
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const WSEG = 120, WSIZE = 6000, WCELL = WSIZE / WSEG;
const waterGeo = new THREE.PlaneGeometry(WSIZE, WSIZE, WSEG, WSEG).toNonIndexed(); waterGeo.rotateX(-Math.PI / 2);
const waterBase = waterGeo.attributes.position.array.slice();
const waterMat = new THREE.MeshPhongMaterial({ color: R.water, flatShading: true, shininess: 70, specular: 0x666666, transparent: true, opacity: 0.88 });
const water = new THREE.Mesh(waterGeo, waterMat); water.receiveShadow = true; scene.add(water);
const WAVE = R.waveAmp;
function updateWater(t, cx, cz) {
  const ox = Math.round(cx / WCELL) * WCELL, oz = Math.round(cz / WCELL) * WCELL; water.position.set(ox, 0, oz);
  const p = waterGeo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x = waterBase[i] + ox, z = waterBase[i + 2] + oz; p[i + 1] = Math.sin(x * 0.05 + t * 0.9) * 0.22 * WAVE * 2 + Math.sin(z * 0.07 - t * (COAST ? 1.6 : 0.7) + x * 0.02) * 0.18 * WAVE * 2; }
  waterGeo.attributes.position.needsUpdate = true; waterGeo.computeVertexNormals();
}
const clouds = [];
{
  const r = mulberry32(SEED + 55), cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  for (let k = 0; k < 34; k++) {
    const all = [], n = 3 + Math.floor(r() * 4);
    for (let b = 0; b < n; b++) { const cx = (b - n / 2) * 70 + (r() - 0.5) * 50, cy = (r() - 0.3) * 40, rad = 45 + r() * 60, pts = [], m = 7 + Math.floor(r() * 4); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2 + r() * 0.4; pts.push(new THREE.Vector2(cx + Math.cos(a) * rad * (0.7 + r() * 0.4), cy + Math.sin(a) * rad * 0.55 * (0.7 + r() * 0.4))); } all.push(new THREE.ShapeGeometry(new THREE.Shape(pts)).toNonIndexed()); }
    let total = 0; all.forEach(g => total += g.attributes.position.array.length); const arr = new Float32Array(total); let o = 0; all.forEach(g => { arr.set(g.attributes.position.array, o); o += g.attributes.position.array.length; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const s = 1 + r() * 1.6, mm = new THREE.Mesh(geo, cloudMat); mm.scale.set(s, s, s); mm.renderOrder = -5; mm.frustumCulled = false; scene.add(mm);
    clouds.push({ m: mm, bx: (r() - 0.5) * 9000, bz: (r() - 0.5) * 9000, y: 380 + r() * 700, sp: 2 + r() * 4 });
  }
}
const farLayers = [];
{
  const mkMat = () => new THREE.MeshBasicMaterial({ color: 0x8899aa, fog: false, side: THREE.DoubleSide });
  for (const F of (R.far || [])) {
    const P0 = F.pts, pts = [];
    for (let i = 0; i < P0.length - 1; i++) for (let k = 0; k < 20; k++) { const t = k / 20, a = P0[i], b = P0[i + 1]; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t) * (0.55 + 0.45 * ridge(N3, (i * 20 + k) * 0.05, F.depth * 9))]); }
    const pos = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az, ah] = pts[i], [bx, bz, bh] = pts[i + 1]; pos.push(ax, -60, az, bx, -60, bz, bx, bh, bz, ax, -60, az, bx, bh, bz, ax, ah, az); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.Mesh(g, mkMat()); m.renderOrder = -6; m.frustumCulled = false; scene.add(m); farLayers.push({ m, depth: F.depth });
  }
  { // 섬을 두른 먼 산줄기
    const pos = [], n = 150, rad = 3300, hAt = k => 60 + 210 * ridge(N3, Math.cos(k / n * 6.2832) * 2.2 + 5, Math.sin(k / n * 6.2832) * 2.2 + 5); for (let k = 0; k < n; k++) { const a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832, ax = Math.cos(a0) * rad, az = Math.sin(a0) * rad, bx = Math.cos(a1) * rad, bz = Math.sin(a1) * rad, h0 = hAt(k), h1 = hAt((k + 1) % n); pos.push(ax, -80, az, bx, -80, bz, bx, h1, bz, ax, -80, az, bx, h1, bz, ax, h0, az); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Mesh(g, mkMat()); m.renderOrder = -8; m.frustumCulled = false; scene.add(m); farLayers.push({ m, depth: 0.7 }); }
  for (const pk of (R.peaks || [])) { // 화산: 오목한 원뿔
    const [x, z] = pk.g, pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(pk.r * (1 - t) ** 1.6 + 16, pk.h * t)); }
    const g = new THREE.LatheGeometry(pts, 32); const m = new THREE.Mesh(g, mkMat()); m.position.set(x, 0, z); m.renderOrder = -7; m.frustumCulled = false; scene.add(m); farLayers.push({ m, depth: 0.45 });
  }
}
// 강과 바다의 배
const boats = [];
{
  const r = mulberry32(SEED + 99), parts = [];
  parts.push(P(BOX(1.4, 0.55, 7), BURMA ? '#7a5a3a' : '#3a6ea5', M(0, 0.25, 0)), P(BOX(1.2, 0.5, 2.2), BURMA ? '#7a5a3a' : '#e9e2d0', M(0, 0.55, 3.8, -0.35, 0, 0)), P(BOX(1.5, 0.1, 7.2), '#e9e2d0', M(0, 0.55, 0)));
  if (BURMA) parts.push(P(prism(1.6, 0.8, 2.6), '#8a8478', M(0, 0.6, -1)));
  else parts.push(P(BOX(4.6, 0.08, 0.1), '#5a4030', M(0, 0.7, 0.8)), P(BOX(4.6, 0.08, 0.1), '#5a4030', M(0, 0.7, -1.4)), P(BOX(0.08, 0.08, 3), '#5a4030', M(2.3, 0.4, -0.3)), P(BOX(0.08, 0.08, 3), '#5a4030', M(-2.3, 0.4, -0.3)));
  const geo = merge(parts);
  for (let k = 0; k < 0; k++) {
    const x = (r() - 0.5) * 9000, z = (r() - 0.2) * 9000, h = baseH(x, z); if (h > -1.5) continue;
    if (Math.hypot(x, z) > 6500) continue;
    const m = new THREE.Mesh(geo, solidMat); m.position.set(x, 0, z); m.rotation.y = r() * 6.28; m.castShadow = true; scene.add(m); boats.push({ m, ph: r() * 6.28 });
  }
}
const RAIN_N = 2400, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6), rainSeed = new Float32Array(RAIN_N * 3);
for (let i = 0; i < RAIN_N; i++) { rainSeed[i * 3] = Math.random() * 80 - 40; rainSeed[i * 3 + 1] = Math.random() * 40; rainSeed[i * 3 + 2] = Math.random() * 80 - 40; }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xcfdbe6, transparent: true, opacity: 0 }), rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; scene.add(rain);
// 고원 호수
for (const L of TARNS) { const g = new THREE.CircleGeometry(1.08, 40); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: L.c, shininess: 90, specular: 0x99bbaa, transparent: true, opacity: 0.93 })); m.scale.set(L.rx, 1, L.rz); m.position.set(L.x, L.y, L.z); m.receiveShadow = true; scene.add(m); }
// 화산 연기와 유황 김: 천천히 피어오르는 덩어리
const SMOKE = []; const smokeMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555, flatShading: true, transparent: true, opacity: 0.62, depthWrite: false });
for (const s of R.smokes) for (let k = 0; k < s.n; k++) SMOKE.push({ x: s.g[0], y: s.y, z: s.g[1], s: s.s, ph: k / s.n + (k % 3) * 0.03, w: (k * 7 % 5) / 5 - 0.4 });
const smokeMesh = new THREE.InstancedMesh(ICO(1, 1), smokeMat, SMOKE.length); smokeMesh.frustumCulled = false; scene.add(smokeMesh);
function updateSmoke(t) { for (let i = 0; i < SMOKE.length; i++) { const p = SMOKE[i], k = (p.ph + t * 0.022) % 1, r = p.s * (0.45 + k * 2.1) * smoothstep(0, 0.06, k) * smoothstep(1, 0.7, k); _m4.compose(_p3.set(p.x + p.s * (k * k * 6 + p.w * k * 2), p.y + p.s * k * 9, p.z + p.s * p.w * k * 2.5), _q2.setFromAxisAngle(_Y, p.ph * 9 + t * 0.1), _s3.set(r, r * 0.8, r)); smokeMesh.setMatrixAt(i, _m4); } smokeMesh.instanceMatrix.needsUpdate = true; }
const DUST_N = 60, dust = new THREE.InstancedMesh(ICO(0.45, 0), new THREE.MeshLambertMaterial({ color: 0xc9a27a, flatShading: true }), DUST_N);
dust.instanceMatrix.setUsage(THREE.DynamicDrawUsage); dust.frustumCulled = false; scene.add(dust); dust.setColorAt(0, _col.set('#c9a27a'));
const dustP = Array.from({ length: DUST_N }, () => ({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, t: 1, life: 1 })); let dustI = 0;
function puff(x, y, z, color) { const p = dustP[dustI = (dustI + 1) % DUST_N]; Object.assign(p, { x, y, z, vx: (Math.random() - 0.5) * 1.2, vy: 0.6 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 1.2, t: 0, life: 0.9 + Math.random() * 0.6 }); dust.setColorAt(dustI, _col.set(color)); dust.instanceColor.needsUpdate = true; }
function updateDust(dt) { for (let i = 0; i < DUST_N; i++) { const p = dustP[i]; p.t += dt; const k = p.t / p.life, s = k < 1 ? Math.sin(Math.PI * Math.min(1, k * 1.4)) * (0.5 + k) : 0; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; _m4.compose(_p3.set(p.x, p.y, p.z), _q2.identity(), _s3.set(s, s * 0.8, s)); dust.setMatrixAt(i, _m4); } dust.instanceMatrix.needsUpdate = true; }

// ============================================================
// 13. 사람 (정교화: 얼굴, 손, 론지, 타나카, 승복)
// ============================================================
const personMat = withClouds(new THREE.MeshLambertMaterial({ vertexColors: true }), 'none');
function soften(g) { // 둥근 면은 매끈하게, 꺾인 모서리는 그대로
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), N = p.count, key = i => Math.round(p.getX(i) * 2500) + ',' + Math.round(p.getY(i) * 2500) + ',' + Math.round(p.getZ(i) * 2500), src = n.array.slice(); for (let i = 0; i < N; i++) { const k = key(i), a = m.get(k); a ? a.push(i) : m.set(k, [i]); }
  for (const L of m.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) { const d = src[i * 3] * src[j * 3] + src[i * 3 + 1] * src[j * 3 + 1] + src[i * 3 + 2] * src[j * 3 + 2]; if (d > 0.62) { x += src[j * 3]; y += src[j * 3 + 1]; z += src[j * 3 + 2]; } } const l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); } return g; }
function buildPerson(o = {}) {
  const skin = o.skin || '#b98a62', shirt = o.shirt || '#3a8fb7', pants = o.skirt || '#3b4a55', E = (r, x, y, z, a, b, c, col, j = 0.03) => P(new THREE.SphereGeometry(r, 16, 11), col, M(x, y, z, 0, 0, 0, a, b, c), j);
  const root = new THREE.Group(), mk = geo => { const m = new THREE.Mesh(soften(geo), personMat); m.castShadow = true; return m; };
  const _c0 = new THREE.Color(shirt).offsetHSL(0, 0, -0.07), shade = '#' + _c0.getHexString(), tp = [];
  tp.push(P(new THREE.LatheGeometry([[0, 0.9], [0.19, 0.9], [0.205, 0.98], [0.185, 1.1], [0.2, 1.25], [0.225, 1.38], [0.18, 1.47], [0.075, 1.5], [0, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)), 16), shirt, M(0, 0, 0, 0, 0, 0, 1.06, 1, 0.74), 0.03), P(CYL(0.062, 0.07, 0.12, 10), skin, M(0, 1.53, 0), 0.02));
  tp.push(P(new THREE.TorusGeometry(0.075, 0.018, 6, 14), shade, M(0, 1.49, 0.005, Math.PI / 2, 0, 0)), P(BOX(0.02, 0.44, 0.012), shade, M(0, 1.2, 0.158))); for (let k = 0; k < 4; k++) tp.push(P(ICO(0.011, 0), '#f2ead8', M(0.012, 1.07 + k * 0.1, 0.165)));
  if (o.batik) for (let k = 0; k < 26; k++) { const a = k * 2.399, y = 0.97 + (k % 7) * 0.068; tp.push(P(BOX(0.03, 0.03, 0.008), k % 2 ? '#e2b86a' : shade, M(Math.sin(a) * 0.218, y, Math.cos(a) * 0.155, 0, a, Math.PI / 4), 0)); }
  const torso = mk(merge(tp)); root.add(torso);
  const head = new THREE.Group(); head.position.set(0, 1.55, 0); root.add(head);
  // 얼굴은 점 두 개와 작은 코만. 머리카락과 히잡은 얼굴 앞면과 겹치지 않는 반구로 덮음
  const cap = (r, th, tilt, col, sy = 1, y = 0.14, z = -0.006) => P(new THREE.SphereGeometry(r, 22, 12, 0, 6.2832, 0, th), col, M(0, y, z, tilt, 0, 0, 0.97, sy, 1), 0.02);
  const hp = [E(0.138, 0, 0.14, 0, 0.94, 1.06, 0.97, skin, 0.01), E(0.018, 0, 0.125, 0.136, 0.9, 1, 0.8, skin, 0)];
  for (const sx of [-1, 1]) hp.push(E(0.0155, sx * 0.049, 0.158, 0.124, 0.9, 1.15, 0.5, '#1e1612', 0)); hp.push(P(BOX(0.034, 0.007, 0.006), '#7a4034', M(0, 0.083, 0.124), 0));
  const hair = o.hair || '#1e1814', ears = () => { for (const sx of [-1, 1]) hp.push(E(0.024, sx * 0.13, 0.135, -0.005, 0.5, 1.1, 0.8, skin)); };
  if (o.hat === 'bucket') { ears(); hp.push(cap(0.15, 1.75, -0.42, hair), P(CYL(0.13, 0.155, 0.11, 18), '#e8dcc0', M(0, 0.275, 0)), P(CYL(0.155, 0.24, 0.05, 18), '#e8dcc0', M(0, 0.215, 0)), P(CYL(0.157, 0.157, 0.02, 18), '#7a5a3a', M(0, 0.24, 0))); }
  else if (o.hat === 'caping') { ears(); hp.push(cap(0.15, 1.75, -0.42, hair)); for (let k = 0; k < 5; k++) hp.push(P(CYL(0.02 + k * 0.075, 0.09 + k * 0.075, 0.045, 20), k % 2 ? '#d9c38a' : '#cbb274', M(0, 0.38 - k * 0.04, 0))); }
  else if (o.hat === 'blangkon') { ears(); hp.push(cap(0.157, 1.42, -0.2, '#5a3a2a', 0.98, 0.15), P(new THREE.TorusGeometry(0.15, 0.014, 6, 24), '#3a2418', M(0, 0.172, -0.01, Math.PI / 2 - 0.2, 0, 0)), E(0.045, 0, 0.17, -0.165, 1, 1, 1, '#5a3a2a')); for (let k = 0; k < 6; k++) hp.push(P(BOX(0.02, 0.02, 0.008), '#d9a85a', M(Math.sin(k - 2.5) * 0.147, 0.232 + Math.cos(k - 2.5) * 0.012, Math.cos(k - 2.5) * 0.138, 0, k - 2.5, 0.78), 0)); }
  else if (o.hijab) hp.push(cap(0.162, 2.05, -0.66, o.hijab, 1.05), P(new THREE.TorusGeometry(0.122, 0.02, 7, 24), o.hijab, M(0, 0.142, 0.062, 0.02, 0, 0, 0.98, 1.12, 1.2)), P(new THREE.LatheGeometry([[0.1, 0.06], [0.17, -0.02], [0.215, -0.16], [0.2, -0.2]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 18), o.hijab, null));
  else if (o.g === 'f') { ears(); hp.push(cap(0.153, 1.85, -0.5, hair, 1.02), E(0.07, 0, 0.17, -0.175, 1, 1, 1, hair)); if (o.flower) hp.push(E(0.035, 0.07, 0.22, -0.16, 1, 1, 1, o.flower)); }
  else { ears(); hp.push(cap(0.153, 1.62, -0.38, hair, 1.02)); }
  if (o.glasses) { for (const sx of [-1, 1]) hp.push(P(new THREE.TorusGeometry(0.033, 0.0055, 5, 18), '#1a1a1a', M(sx * 0.049, 0.158, 0.14), 0), P(BOX(0.005, 0.005, 0.13), '#1a1a1a', M(sx * 0.112, 0.163, 0.075, 0, -sx * 0.3, 0), 0)); hp.push(P(BOX(0.032, 0.006, 0.006), '#1a1a1a', M(0, 0.163, 0.143), 0)); }
  const headMesh = mk(merge(hp)); head.add(headMesh);
  const arm = sx => { const sh = new THREE.Group(); sh.position.set(sx * 0.235, 1.43, 0); root.add(sh); sh.add(mk(merge([E(0.066, 0, 0, 0, 1, 1, 1, shirt), P(CYL(0.066, 0.06, 0.22, 10), shirt, M(0, -0.1, 0)), P(CYL(0.062, 0.062, 0.02, 10), shade, M(0, -0.21, 0)), P(CYL(0.046, 0.041, 0.12, 9), skin, M(0, -0.25, 0), 0.02)]))); const el = new THREE.Group(); el.position.set(0, -0.3, 0); sh.add(el); const hd = [E(0.043, 0, 0, 0, 1, 1, 1, skin), P(CYL(0.042, 0.031, 0.25, 9), skin, M(0, -0.13, 0), 0.02), E(0.038, 0, -0.285, 0.008, 1.05, 1.15, 0.62, skin)]; for (let k = 0; k < 4; k++) hd.push(P(CYL(0.0085, 0.0075, 0.06, 5), skin, M(-0.027 + k * 0.018, -0.35, 0.012, 0.15, 0, 0), 0.02)); hd.push(P(CYL(0.009, 0.008, 0.05, 5), skin, M(sx * -0.042, -0.3, 0.02, 0.3, 0, sx * -0.6), 0.02)); if (sx > 0 && o.glasses) hd.push(P(CYL(0.036, 0.036, 0.022, 10), '#5a3a22', M(0, -0.22, 0)), P(CYL(0.02, 0.02, 0.012, 10), '#f2ead8', M(0.035, -0.22, 0, 0, 0, Math.PI / 2))); el.add(mk(merge(hd))); return { sh, el }; };
  const lc = pants, leg = sx => { const h = new THREE.Group(); h.position.set(sx * 0.095, 0.9, 0); root.add(h); h.add(mk(merge([E(0.09, 0, -0.02, 0, 1, 1, 1, lc), P(CYL(0.088, 0.066, 0.42, 10), lc, M(0, -0.21, 0))]))); const k = new THREE.Group(); k.position.y = -0.42; h.add(k); k.add(mk(merge([E(0.064, 0, 0, 0, 1, 1, 1, lc), P(CYL(0.063, 0.047, 0.34, 10), o.longyi ? skin : lc, M(0, -0.18, 0)), P(CYL(0.036, 0.034, 0.08, 8), skin, M(0, -0.38, 0)), E(0.05, 0, -0.43, 0.05, 0.92, 0.6, 1.85, skin), P(BOX(0.095, 0.02, 0.21), '#4a3020', M(0, -0.463, 0.045)), P(BOX(0.1, 0.018, 0.035), '#2e1d12', M(0, -0.405, 0.075))]))); h.userData.k = k; return h; };
  const p = { root, torso, head, headMesh, aL: arm(1), aR: arm(-1), lL: leg(1), lR: leg(-1) };
  if (o.longyi) { const sp = [P(new THREE.LatheGeometry([[0.25, 0.1], [0.235, 0.35], [0.21, 0.65], [0.2, 0.93]].map(([x, y]) => new THREE.Vector2(x, y)), 18), pants, M(0, 0, 0, 0, 0, 0, 1, 1, 0.84))]; for (let k = 0; k < 40; k++) { const a = k * 2.399, y = 0.16 + (k % 9) * 0.085, r = 0.247 - y * 0.05; sp.push(P(BOX(0.034, 0.034, 0.008), k % 3 ? '#c8964a' : '#e9d3a0', M(Math.sin(a) * r, y, Math.cos(a) * r * 0.84, 0, a, Math.PI / 4), 0)); } const sk = mk(merge(sp)); root.add(sk); p.skirt = sk; }
  if (o.camera) { const cam = mk(merge([P(BOX(0.15, 0.095, 0.06), '#26262a', M(0, 0, 0)), P(BOX(0.152, 0.03, 0.062), '#b8bcc0', M(0, 0.035, 0)), P(CYL(0.036, 0.036, 0.07, 16), '#111111', M(0, 0, 0.06, Math.PI / 2, 0, 0)), P(CYL(0.026, 0.026, 0.006, 16), '#5a7a9a', M(0, 0, 0.097, Math.PI / 2, 0, 0), 0), P(CYL(0.01, 0.01, 0.014, 8), '#d9573b', M(0.05, 0.057, 0))])); cam.position.set(0, 1.64, 0.28); root.add(cam); p.cam = cam; }
  return p;
}
function poseArm(a, t, k) { a.sh.rotation.x = lerp(a.sh.rotation.x, t[0], k); a.sh.rotation.z = lerp(a.sh.rotation.z, t[1], k); a.el.rotation.x = lerp(a.el.rotation.x, t[2], k); }
const LOOK = BURMA
  ? { f: { g: 'f', skin: '#b98a62', shirt: '#f2e8d8', skirt: '#7a3a5a', longyi: 1, thanaka: 1, flower: '#ffd24a', glasses: 0 }, m: { g: 'm', skin: '#a87a52', shirt: '#ffffff', skirt: '#3a5a7a', longyi: 1 } }
  : { f: { g: 'f', skin: '#b8865c', shirt: '#7a4a2a', skirt: '#3a2a1a', batik: 1, longyi: 1 }, m: { g: 'm', skin: '#a8784e', shirt: '#6a4a2a', skirt: '#2a2a2a', batik: 1, hat: 'blangkon' } };
const DRIVER_LOOK = { ...LOOK[GENDER], glasses: true };

// ============================================================
// 14. 오픈카 · 운전자 · 멍멍이
// ============================================================
const car3d = new THREE.Group(), body = new THREE.Group(); car3d.add(body); scene.add(car3d);
const wheels = []; let gearStick, steerWheel, tailMat; const cargoSlots = [];
const ext = (pts, w, bevel) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth: w, bevelEnabled: !!bevel, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 6 });
{
  const paint = [], dark = [], chrome = [];
  const prof = [[-1.78, 0.34], [-1.0, 0.3], [1.0, 0.3], [1.78, 0.34], [1.84, 0.56], [1.8, 0.7], [1.5, 0.8], [1.15, 0.86], [0.62, 0.9], [0.5, 0.74], [-0.95, 0.74], [-1.05, 0.9], [-1.55, 0.9], [-1.8, 0.82]];
  paint.push(P(ext(prof, 1.42, 1), '#f1c453', M(0.71, 0, 0, 0, -Math.PI / 2, 0), 0.02));
  for (const [x, z] of [[0.72, 1.15], [-0.72, 1.15], [0.72, -1.15], [-0.72, -1.15]]) paint.push(P(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 14, 1, true, 0, Math.PI), '#e9b23a', M(x, 0.36, z, 0, 0, Math.PI / 2)));
  paint.push(P(BOX(1.3, 0.04, 0.6), '#e9b23a', M(0, 0.9, 1.2, -0.06, 0, 0)));
  dark.push(P(BOX(1.36, 0.1, 1.5), '#3a3330', M(0, 0.5, -0.2)), P(BOX(1.4, 0.24, 0.25), '#2f3438', M(0, 0.8, 0.45)));
  for (const sx of [-0.36, 0.36]) { dark.push(P(BOX(0.52, 0.16, 0.52), '#8a4a32', M(sx, 0.6, -0.3)), P(BOX(0.5, 0.56, 0.12), '#8a4a32', M(sx, 0.93, -0.6, -0.15, 0, 0)), P(BOX(0.28, 0.14, 0.12), '#8a4a32', M(sx, 1.27, -0.66, -0.15, 0, 0))); for (let k = 0; k < 3; k++) dark.push(P(BOX(0.46, 0.02, 0.13), '#6a3a28', M(sx, 0.75 + k * 0.15, -0.53, -0.15, 0, 0))); }
  for (const sx of [-0.7, 0.7]) dark.push(P(BOX(0.05, 0.5, 0.05), '#2f3438', M(sx, 1.0, 0.56, -0.45, 0, 0)));
  dark.push(P(BOX(1.45, 0.05, 0.05), '#2f3438', M(0, 1.22, 0.45, -0.45, 0, 0)));
  for (const sx of [-0.78, 0.78]) dark.push(P(BOX(0.04, 0.1, 0.16), '#2f3438', M(sx, 0.98, 0.52)), P(BOX(0.06, 0.08, 0.12), '#bfe0ee', M(sx * 1.02, 0.98, 0.52), 0));
  dark.push(P(BOX(1.2, 0.04, 0.6), '#555b60', M(0, 0.945, -1.4)));
  for (const sx of [-0.745, 0.745]) { dark.push(P(BOX(0.012, 0.36, 0.016), '#8a6a20', M(sx * 1.045, 0.62, 0.42)), P(BOX(0.012, 0.36, 0.016), '#8a6a20', M(sx * 1.045, 0.62, -0.72)), P(BOX(0.012, 0.016, 1.14), '#8a6a20', M(sx * 1.045, 0.44, -0.15))); chrome.push(P(BOX(0.03, 0.035, 0.16), '#d8dde2', M(sx * 1.05, 0.72, -0.5), 0), P(BOX(0.02, 0.03, 3.2), '#d8dde2', M(sx * 1.045, 0.36, 0), 0)); }
  dark.push(P(BOX(0.44, 0.13, 0.02), '#17181a', M(0, 0.44, -1.94)), P(BOX(0.44, 0.13, 0.02), '#17181a', M(0, 0.36, 1.94)), P(BOX(0.3, 0.05, 0.022), '#f2efe6', M(0, 0.445, -1.95), 0), P(BOX(0.3, 0.05, 0.022), '#f2efe6', M(0, 0.365, 1.95), 0));
  for (let k = 0; k < 7; k++) dark.push(P(BOX(0.46, 0.012, 0.02), '#26262a', M(0, 0.51 + k * 0.022, 1.875))); for (let k = 0; k < 3; k++) dark.push(P(CYL(0.045, 0.045, 0.012, 14), '#f2ead8', M(-0.52 + k * 0.13, 0.86, 0.32, 1.2, 0, 0), 0)); dark.push(P(BOX(0.3, 0.09, 0.02), '#1a2a30', M(0.02, 0.84, 0.322)), P(CYL(0.008, 0.008, 0.75, 5), '#c8c8c8', M(0.68, 1.2, 0.72, -0.3, 0, 0)));
  for (const sx of [-0.3, 0.3]) dark.push(P(BOX(0.42, 0.012, 0.018), '#222', M(sx, 0.88, 0.7, 0, 0.15, 0))); for (const z of [-1.24, -1.4, -1.56]) chrome.push(P(BOX(1.2, 0.025, 0.03), '#d8dde2', M(0, 0.982, z), 0));
  dark.push(P(BOX(0.54, 0.02, 0.5), '#c8553a', M(0.36, 0.69, -0.3)), P(BOX(0.05, 0.02, 0.5), '#f2dcae', M(0.36, 0.702, -0.3)), P(BOX(0.05, 0.02, 0.5), '#f2dcae', M(0.2, 0.702, -0.3)), P(BOX(0.05, 0.02, 0.5), '#f2dcae', M(0.52, 0.702, -0.3)));
  chrome.push(P(BOX(1.56, 0.13, 0.14), '#d8dde2', M(0, 0.42, 1.86), 0), P(BOX(1.56, 0.13, 0.14), '#d8dde2', M(0, 0.42, -1.86), 0));
  for (const sx of [-0.52, 0.52]) chrome.push(P(CYL(0.13, 0.13, 0.08, 12), '#d8dde2', M(sx, 0.68, 1.81, Math.PI / 2, 0, 0), 0));
  chrome.push(P(BOX(0.5, 0.16, 0.04), '#d8dde2', M(0, 0.58, 1.85), 0));
  const pm = new THREE.Mesh(merge(paint), paintMat); pm.castShadow = true; pm.receiveShadow = true; body.add(pm);
  const dm = new THREE.Mesh(merge(dark), solidMat); dm.castShadow = true; dm.receiveShadow = true; body.add(dm);
  const cm = new THREE.Mesh(merge(chrome).deleteAttribute('color'), chromeMat); cm.castShadow = true; body.add(cm);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.45), glassMat); glass.position.set(0, 1.0, 0.52); glass.rotation.x = -0.45; body.add(glass);
  body.add(new THREE.Mesh(merge([P(CYL(0.1, 0.1, 0.05, 12), '#fff3c8', M(-0.52, 0.68, 1.86, Math.PI / 2, 0, 0), 0), P(CYL(0.1, 0.1, 0.05, 12), '#fff3c8', M(0.52, 0.68, 1.86, Math.PI / 2, 0, 0), 0)]), lampMat));
  tailMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  body.add(new THREE.Mesh(merge([P(BOX(0.28, 0.13, 0.05), '#d23a2a', M(-0.56, 0.76, -1.84), 0), P(BOX(0.28, 0.13, 0.05), '#d23a2a', M(0.56, 0.76, -1.84), 0)]), tailMat));
  steerWheel = new THREE.Group(); steerWheel.position.set(-0.36, 0.96, 0.3); steerWheel.rotation.x = -0.9; body.add(steerWheel);
  steerWheel.add(new THREE.Mesh(merge([P(new THREE.TorusGeometry(0.17, 0.022, 6, 16), '#222222', null, 0), P(BOX(0.3, 0.03, 0.03), '#222222', null, 0), P(BOX(0.03, 0.15, 0.03), '#222222', M(0, -0.075, 0), 0)]), solidMat));
  gearStick = new THREE.Group(); gearStick.position.set(0, 0.56, 0.12); body.add(gearStick);
  gearStick.add(new THREE.Mesh(merge([P(CYL(0.015, 0.015, 0.26, 6), '#333333', M(0, 0.13, 0)), P(new THREE.SphereGeometry(0.04, 8, 6), '#111111', M(0, 0.27, 0))]), solidMat));
  const wp = [P(new THREE.TorusGeometry(0.235, 0.078, 10, 28), '#2b2b2d', M(0, 0, 0, 0, Math.PI / 2, 0, 1, 1, 1.25), 0.05), P(CYL(0.18, 0.18, 0.13, 20), '#4a4c4e', M(0, 0, 0, 0, 0, Math.PI / 2)), P(CYL(0.045, 0.045, 0.21, 10), '#e2e4e0', M(0, 0, 0, 0, 0, Math.PI / 2))]; for (const sx of [-1, 1]) { wp.push(P(new THREE.TorusGeometry(0.17, 0.018, 6, 22), '#e2e4e0', M(sx * 0.075, 0, 0, 0, Math.PI / 2, 0))); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; wp.push(P(BOX(0.018, 0.13, 0.026), '#d0d2ce', M(sx * 0.075, Math.cos(a) * 0.105, Math.sin(a) * 0.105, a, 0, 0))); } } for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; wp.push(P(BOX(0.17, 0.014, 0.03), '#1d1d1f', M(0, Math.cos(a) * 0.312, Math.sin(a) * 0.312, a, 0, 0))); }
  const wg = merge(wp);
  for (const [x, z] of [[0.7, 1.15], [-0.7, 1.15], [0.7, -1.15], [-0.7, -1.15]]) { const w = new THREE.Mesh(wg, solidMat); w.position.set(x, 0.31, z); w.castShadow = true; w.rotation.order = 'YXZ'; car3d.add(w); wheels.push(w); }
  for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.set(-0.42 + (k % 2) * 0.84, 0.95, -1.25 - Math.floor(k / 2) * 0.32); g.visible = false; body.add(g); cargoSlots.push(g); }
}
const driver = buildPerson(DRIVER_LOOK); driver.root.position.set(-0.36, -0.3, -0.32); body.add(driver.root); driver.lL.rotation.x = driver.lR.rotation.x = -1.4; driver.lL.userData.k.rotation.x = driver.lR.userData.k.rotation.x = 0.75; if (driver.skirt) driver.skirt.visible = false;
// 함께 갈 강아지: 큰 개 · 프렌치 불독 · 온라인 소장각의 웨스티 봉식이
const DOGS = { by: { ko: '큰 개 · 노랑', k: 'big', tan: '#c98a4a', dk: '#a86c34', cream: '#f2e2c4' }, bw: { ko: '큰 개 · 하양', k: 'big', tan: '#f1ebdf', dk: '#dccdb6', cream: '#ffffff' }, bs: { ko: '큰 개 · 점박이', k: 'big', tan: '#f3ece0', dk: '#4a342a', cream: '#ffffff', spot: '#4a342a' },
  sy: { ko: '프렌치 불독 · 노랑', k: 'small', tan: '#d3a468', dk: '#b98a50', cream: '#f0dfc2', mask: '#4a3830' }, sw: { ko: '프렌치 불독 · 하양', k: 'small', tan: '#f3ede3', dk: '#e4d3c2', cream: '#ffffff' }, ss: { ko: '프렌치 불독 · 점박이', k: 'small', tan: '#f3ede3', dk: '#3c312e', cream: '#ffffff', spot: '#3c312e' }, bong: { ko: '웨스티 · 봉식이', k: 'westie', tan: '#fbf8f1', dk: '#f3ede2', cream: '#ffffff' } };
const DOGT = DOGS[hD] ? hD : 'by', DOGNAME = (() => { try { return decodeURIComponent(hN || '').slice(0, 8); } catch (e) { return ''; } })();
// 이름에 받침이 있으면 '이'를 붙여 부름 (봉식 → 봉식이). 뒤 조사는 그대로 맞음
const dogCall = DOGNAME ? DOGNAME + (/[가-힣]$/.test(DOGNAME) && (DOGNAME.charCodeAt(DOGNAME.length - 1) - 0xac00) % 28 ? '이' : '') : '멍멍이', dn = s => typeof s === 'string' && DOGNAME ? s.replace(/멍멍이/g, dogCall) : s;
function buildDog(type = DOGT) {
  const S = DOGS[type], big = S.k === 'big', fr = S.k === 'small', we = S.k === 'westie', { tan, dk, cream } = S, d = { root: new THREE.Group(), head: new THREE.Group(), ears: [], tail: new THREE.Group() }, b = [], E = (r, x, y, z, a, bb, c, col, rx = 0) => P(new THREE.SphereGeometry(r, 16, 11), col, M(x, y, z, rx, 0, 0, a, bb, c), 0.01), mk = g => { const m = new THREE.Mesh(soften(g), personMat); m.castShadow = true; return m; }, R0 = mulberry32(77);
  const g = new THREE.Group(); g.scale.setScalar(big ? 1 : fr ? 0.76 : 0.78); d.root.add(g); d.lift = big ? 0 : 0.14; const lf = big ? 1 : fr ? 0.72 : 0.6, W = fr ? 1.2 : we ? 1.12 : 1; d.drop = 0.38 * (1 - lf); d.hs = we ? 0.462 : 0.55; d.ht = we ? 0.575 : 0.67; const nk = we ? 1 : 0;
  const collar = we ? '#2f6fa8' : '#d9422e';
  b.push(E(0.17, 0, 0.13, -0.08, W, 0.95, 1.05, tan), E(0.145, 0, 0.3, 0.05, W, 1.35, 0.95, tan, -0.25), E(0.105, 0, 0.29, 0.125, 0.9 * W, 1.35, 0.75, cream, -0.2), E(0.1, 0, 0.43, 0.07, 0.95 * W, 1.1, 0.95, tan)); for (const sx of [-1, 1]) b.push(E(0.09, sx * 0.13 * W, 0.06, -0.06, 0.7, 0.95, 1.3, S.spot ? tan : dk), E(0.045, sx * 0.13 * W, -0.02, 0.09, 1, 0.6, 1.6, cream), P(CYL(0.038, 0.032, 0.3, 9), tan, M(sx * 0.075 * W, 0.11, 0.17)), E(0.043, sx * 0.075 * W, -0.035, 0.19, 1, 0.65, 1.35, cream));
  b.push(P(new THREE.TorusGeometry(0.098, 0.022, 7, 18), collar, M(0, 0.455 - nk * 0.07, 0.08 + nk * 0.022, Math.PI / 2 - 0.3 + nk * 0.12, 0, 0, W * (1 + nk * 0.28), 1 + nk * 0.52, 1)), P(CYL(0.026, 0.026, 0.008, 12), '#e9c04a', M(0, 0.415 - nk * 0.085, 0.185 + nk * 0.05, Math.PI / 2, 0, 0)));
  if (S.spot) b.push(E(0.09, 0.09, 0.2, -0.17, 1, 1.1, 0.8, S.spot), E(0.07, -0.11, 0.32, 0.0, 0.7, 1.1, 1, S.spot));
  d.sit = mk(merge(b)); g.add(d.sit); d.stand = new THREE.Group(); d.stand.visible = false; g.add(d.stand); d.legs = [];
  const st = [P(new THREE.CapsuleGeometry(0.132, 0.32, 8, 18), tan, M(0, 0.415, -0.04, Math.PI / 2, 0, 0, 0.92 * W, 1, fr ? 1.1 : 1), 0.01), E(0.142, 0, 0.42, 0.12, 0.93 * W, 1.04, 1.1, tan), E(0.1, 0, 0.37, 0.2, 0.9 * W, 1.15, 0.9, cream), E(0.095, 0, 0.53, 0.24, 0.9 * W, 1.35, 0.9, tan, 0.5), P(new THREE.TorusGeometry(0.092, 0.021, 7, 18), collar, M(0, 0.57 - nk * 0.055, 0.265 - nk * 0.022, Math.PI / 2 - 0.1 + nk * 0.45, 0, 0, W * (1 + nk * 0.06), 1 + nk * 0.16, 1)), P(CYL(0.024, 0.024, 0.008, 12), '#e9c04a', M(0, 0.52 - nk * 0.07, 0.35 - nk * 0.005, Math.PI / 2, 0, 0))];
  if (S.spot) st.push(E(0.1, 0.06, 0.47, -0.12, 0.9, 0.9, 1.2, S.spot), E(0.08, -0.08, 0.43, 0.08, 0.7, 1, 1.1, S.spot), E(0.07, -0.05, 0.46, -0.27, 1, 0.9, 1, S.spot));
  d.stand.add(mk(merge(st)));
  for (const [x, z] of [[0.08, 0.17], [-0.08, 0.17], [0.085, -0.24], [-0.085, -0.24]]) { const hip = new THREE.Group(), kn = new THREE.Group(), f = z > 0, th = fr ? 1.25 : we ? 1.35 : 1; hip.position.set(x * W, 0.38, z); hip.scale.y = lf; hip.add(mk(merge([E(f ? 0.062 : 0.078, 0, 0, 0, 0.75 * th, 1.15, 1, tan), P(CYL(0.042 * th, 0.032 * th, 0.18, 9), tan, M(0, -0.1, 0))]))); kn.position.y = -0.18; kn.add(mk(merge([P(CYL(0.032 * th, 0.026 * th, 0.16, 9), tan, M(0, -0.08, 0)), E(0.038 * th, 0, -0.165, 0.016, 0.95, 0.6 / lf, 1.35, cream)]))); hip.add(kn); d.stand.add(hip); d.legs.push({ hip, kn, fr: f, x }); }
  d.pose = s => { d.st = s; d.sit.visible = !s; d.stand.visible = !!s; d.stand.position.y = s ? -d.drop : 0; if (s) { d.tail.position.set(0, 0.46 - d.drop, -0.34); d.head.position.set(0, d.ht - d.drop, 0.32 + nk * 0.03); } else { d.tail.position.set(0, 0.12, -0.22); d.head.position.set(0, d.hs, 0.1 + nk * 0.015); } };
  d.tail.position.set(0, 0.12, -0.22); g.add(d.tail); const tl = []; if (big) for (let k = 0; k < 9; k++) { const t = k / 8; tl.push(E(0.042 - t * 0.014, 0, Math.sin(t * 2) * 0.19, -Math.sin(t * 2.6) * 0.14, 1, 1, 1, t > 0.75 ? cream : tan)); } else if (fr) tl.push(E(0.035, 0, 0.02, -0.02, 1, 1.1, 1, tan)); else tl.push(P(new THREE.ConeGeometry(0.045, 0.2, 9), tan, M(0, 0.09, -0.03, -0.25, 0, 0))); d.tail.add(mk(merge(tl)));
  d.head.position.set(0, d.hs, 0.1 + nk * 0.015); g.add(d.head); const h = [], nose = '#1c1614';
  if (big) { h.push(E(0.135, 0, 0.06, 0, 1, 0.95, 1, tan), E(0.075, 0, 0.02, 0.15, 0.95, 0.78, 1.35, cream), E(0.05, 0, 0.055, 0.12, 0.8, 0.7, 1.7, tan), E(0.027, 0, 0.045, 0.252, 1.2, 0.85, 0.8, nose), E(0.03, 0.012, -0.045, 0.2, 0.9, 0.35, 1.5, '#ea7a8c', 0.35)); for (const sx of [-1, 1]) h.push(E(0.021, sx * 0.055, 0.095, 0.112, 1, 1.05, 0.6, '#1c1210'), E(0.006, sx * 0.05, 0.103, 0.127, 1, 1, 1, '#ffffff'), E(0.018, sx * 0.055, 0.14, 0.1, 1.3, 0.5, 0.6, cream)); if (S.spot) h.push(E(0.07, 0.062, 0.095, 0.045, 0.9, 1, 0.95, S.spot), E(0.022, 0.058, 0.096, 0.118, 1, 1.05, 0.6, '#1c1210'), E(0.007, 0.052, 0.105, 0.133, 1, 1, 1, '#ffffff')); }
  else if (fr) { const mz = S.mask || cream; h.push(E(0.16, 0, 0.06, 0, 1.1, 0.98, 0.95, tan), E(0.072, 0.052, 0.005, 0.115, 1, 0.95, 0.9, mz), E(0.072, -0.052, 0.005, 0.115, 1, 0.95, 0.9, mz), E(0.07, 0, -0.045, 0.09, 1.25, 0.6, 1, mz), E(0.034, 0, 0.055, 0.17, 1.3, 0.8, 0.7, nose), E(0.03, 0, -0.045, 0.15, 1, 0.4, 1, '#ea7a8c', 0.5), E(0.03, 0, 0.115, 0.14, 2.2, 0.35, 0.6, dk)); for (const sx of [-1, 1]) h.push(E(0.028, sx * 0.085, 0.085, 0.122, 1, 1.05, 0.65, '#1c1210'), E(0.008, sx * 0.078, 0.097, 0.142, 1, 1, 1, '#ffffff')); if (S.spot) h.push(E(0.085, 0.085, 0.1, 0.05, 1, 1, 0.9, S.spot), E(0.029, 0.086, 0.086, 0.128, 1, 1.05, 0.65, '#0e0908'), E(0.009, 0.079, 0.099, 0.148, 1, 1, 1, '#ffffff')); }
  else { h.push(E(0.15, 0, 0.065, 0, 1.08, 1, 1, tan), E(0.085, 0, 0.005, 0.12, 1.05, 0.8, 1.15, cream), E(0.032, 0, 0.035, 0.225, 1.2, 0.9, 0.8, nose), E(0.022, 0, -0.045, 0.19, 1, 0.4, 1.2, '#ea7a8c', 0.4)); for (const sx of [-1, 1]) h.push(E(0.025, sx * 0.06, 0.085, 0.142, 1, 1.05, 0.6, '#140d0b'), E(0.007, sx * 0.055, 0.095, 0.158, 1, 1, 1, '#ffffff')); for (const sx of [-1, 1]) h.push(E(0.07, sx * 0.075, 0.015, 0.06, 1, 1.05, 1, tan)); }
  d.head.add(mk(merge(h)));
  for (const sx of [-1, 1]) { const ear = new THREE.Group(); ear.position.set(sx * (fr ? 0.105 : 0.085), fr ? 0.17 : 0.17, -0.02); const ec = S.spot && sx > 0 ? S.spot : S.spot && !fr ? tan : big || fr ? (S.spot ? tan : dk) : tan; ear.add(mk(merge(fr ? [E(0.05, 0, 0.06, 0, 0.95, 1.7, 0.45, ec), E(0.034, 0, 0.055, 0.016, 0.8, 1.6, 0.35, '#e8b0a2')] : [P(new THREE.ConeGeometry(we ? 0.042 : 0.052, we ? 0.11 : 0.14, 10), ec, M(0, 0.05, 0, 0, 0, 0, 1, 1, 0.5)), P(new THREE.ConeGeometry(0.028, 0.08, 8), '#e0a898', M(0, 0.042, 0.016, 0, 0, 0, 1, 1, 0.4))]))); d.head.add(ear); d.ears.push({ ear, sx }); }
  return d;
}
const dog = buildDog(); dog.root.position.set(0.36, 0.62 + dog.lift, -0.32); body.add(dog.root);
const dogOut = buildDog(); dogOut.root.visible = false; scene.add(dogOut.root);
const walker = buildPerson({ ...DRIVER_LOOK, camera: true }); walker.root.visible = false; scene.add(walker.root);
const tripodMesh = new THREE.Mesh(merge([P(CYL(0.02, 0.02, 1.5, 5), '#333', M(0.2, 0.75, 0, 0, 0, 0.25)), P(CYL(0.02, 0.02, 1.5, 5), '#333', M(-0.2, 0.75, 0, 0, 0, -0.25)), P(CYL(0.02, 0.02, 1.5, 5), '#333', M(0, 0.75, -0.2, 0.25, 0, 0)), P(BOX(0.16, 0.11, 0.1), '#222', M(0, 1.5, 0))]), solidMat); tripodMesh.visible = false; scene.add(tripodMesh);
const camp = new THREE.Group(); camp.visible = false; scene.add(camp);
{
  camp.add(Object.assign(new THREE.Mesh(merge([P(prism(2.2, 1.6, 2.4), '#e98a3a', M(0, 0, 0)), P(BOX(0.6, 1.0, 0.05), '#5a3a2a', M(0, 0.5, 1.21))]), solidMat), { castShadow: true }));
  const fire = new THREE.Mesh(merge([P(new THREE.ConeGeometry(0.25, 0.5, 6), '#ffb340', M(0, 0.3, 0), 0), P(new THREE.ConeGeometry(0.15, 0.4, 6), '#ff6a2a', M(0.1, 0.25, 0.08), 0)]), lampMat); fire.position.set(2, 0, 1.4); camp.add(fire); camp.userData.fire = fire;
}
const headL = new THREE.SpotLight(0xfff1c8, 0, 90, 0.5, 0.45, 1.1); headL.position.set(0, 0.8, 1.9); headL.target.position.set(0, -0.5, 16); car3d.add(headL, headL.target);
const beamU = { inten: { value: 0 }, col: { value: new THREE.Color(1, 0.95, 0.8) } };
const beamMat = new THREE.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform float inten;uniform vec3 col;void main(){float a=pow(vUv.y,2.2)*inten;gl_FragColor=vec4(col*a,a);}' });
const beams = []; for (const sx of [-0.52, 0.52]) { const g = new THREE.ConeGeometry(2.6, 18, 12, 1, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, 9); const m = new THREE.Mesh(g, beamMat); m.position.set(sx, 0.7, 1.9); m.rotation.x = 0.06; m.frustumCulled = false; body.add(m); beams.push(m); }
const car = { x: 0, z: 0, y: 0, yaw: 0, v: 0, steer: 0, s: 0, edge: 0, pitch: 0, pv: 0, roll: 0, rv: 0, bounce: 0, bv: 0, wheelRot: 0, gear: 0, brake: 0, bumpT: 0 };
// 구간 e의 s 지점, dir(+1: 구간 방향, -1: 반대)으로 차를 세움
function placeCarAt(e, s, dir = 1) { roadAt(e, s, _ra); const [rx, rz] = rightOf(_ra.h); car.x = _ra.x + rx * 1.5 * SIDE * dir; car.z = _ra.z + rz * 1.5 * SIDE * dir; car.yaw = _ra.h + (dir > 0 ? 0 : Math.PI); car.v = 0; car.steer = 0; car.y = _ra.e; car.edge = e; car.s = s; }
const HERD = []; HERD.on = false; // 길을 건너는 염소 떼

// ============================================================
// 15. 탈것 (지역별) · 교통
// ============================================================
function horse(parts, x, z, col) {
  parts.push(P(BOX(0.5, 0.55, 1.4), col, M(x, 1.15, z)), P(BOX(0.3, 0.6, 0.3), col, M(x, 1.55, z + 0.7, -0.6, 0, 0)), P(BOX(0.24, 0.26, 0.5), col, M(x, 1.85, z + 0.95, 0.3, 0, 0)), P(BOX(0.06, 0.4, 0.1), '#2a1a12', M(x, 1.7, z + 0.55, -0.5, 0, 0)), P(BOX(0.08, 0.6, 0.08), '#2a1a12', M(x, 1.0, z - 0.75, 0.4, 0, 0)));
  for (const [dx, dz] of [[-0.17, 0.55], [0.17, 0.55], [-0.17, -0.55], [0.17, -0.55]]) parts.push(P(BOX(0.1, 0.9, 0.1), col, M(x + dx, 0.45, z + dz)));
}
function rider(parts, x, y, z, r, opt = {}) {
  const sh = pick(r, ['#2e9c6a', '#f2c94c', '#ffffff', '#c8352c', '#5a6a8a', '#e07a9a']);
  parts.push(P(CYL(0.17, 0.2, 0.5, 8), sh, M(x, y + 0.25, z, opt.lean || 0, 0, 0)), P(ICO(0.14, 1), opt.helmet ? pick(r, ['#222', '#d9573b', '#2f6fd0', '#ffffff']) : '#b98a62', M(x, y + 0.65, z + 0.05)));
  if (opt.hijab) parts.push(P(ICO(0.155, 1), pick(r, ['#e07a9a', '#2f5a8a', '#f2e2c4', '#3a7a5a']), M(x, y + 0.66, z + 0.03)));
}
function vehModel(kind, r, col) {
  const body = [], lamps = [], c = pick(r, ['#d9573b', '#2f6fd0', '#e9b23a', '#2e9c6a', '#ffffff', '#c8c8c8', '#5a7aa8']);
  const wheel = (x, z, rad = 0.32) => body.push(P(CYL(rad, rad, 0.18, 12), '#222222', M(x, rad, z, 0, 0, Math.PI / 2)));
  const head = (x, z, y) => lamps.push(P(BOX(0.18, 0.12, 0.05), '#fff3c8', M(x, y, z), 0));
  const tail = (x, z, y) => lamps.push(P(BOX(0.16, 0.1, 0.05), '#d23a2a', M(x, y, z), 0));
  let len = 4.5;
  if (kind === 'bike') { len = 1.9; wheel(0, 0.7, 0.3); wheel(0, -0.7, 0.3); body.push(P(BOX(0.25, 0.35, 1.3), c, M(0, 0.6, 0)), P(BOX(0.6, 0.05, 0.05), '#333', M(0, 1.05, 0.5))); rider(body, 0, 0.75, -0.15, r, { helmet: r() < 0.7, hijab: !BURMA && r() < 0.3, lean: -0.2 }); if (r() < 0.35) rider(body, 0, 0.75, -0.55, r, { helmet: r() < 0.4, hijab: !BURMA && r() < 0.5 }); head(0, 0.75, 0.85); tail(0, -0.7, 0.7); }
  else if (kind === 'trishaw') { len = 2.2; wheel(0, 0.7, 0.33); wheel(0, -0.6, 0.33); wheel(0.85, -0.2, 0.3); body.push(P(BOX(0.08, 0.5, 1.3), '#2a3a5a', M(0, 0.7, 0)), P(BOX(0.8, 0.35, 1.2), pick(r, ['#2f6a8a', '#7a3a2a', '#3a6a3a']), M(0.75, 0.6, -0.2)), P(BOX(0.7, 0.5, 0.08), '#5a4a3a', M(0.75, 1.0, -0.2))); rider(body, 0, 0.9, -0.35, r, {}); if (r() < 0.6) rider(body, 0.75, 0.75, 0.1, r, {}); head(0, 0.75, 0.9); }
  else if (kind === 'becak') { len = 2.6; wheel(-0.5, 0.6, 0.3); wheel(0.5, 0.6, 0.3); wheel(0, -1.0, 0.33); body.push(P(BOX(1.0, 0.5, 0.8), pick(r, ['#2f6fd0', '#d9573b', '#2e9c6a']), M(0, 0.75, 0.55)), P(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 10, 1, true, -Math.PI / 2, Math.PI), '#e9e2d0', M(0, 1.2, 0.4, 0, 0, Math.PI / 2)), P(BOX(0.08, 0.6, 1.2), '#333', M(0, 0.7, -0.4))); rider(body, 0, 0.95, -0.9, r, { lean: -0.2 }); if (r() < 0.6) rider(body, 0, 0.7, 0.55, r, { hijab: r() < 0.5 }); }
  else if (kind === 'horsecart' || kind === 'andong') {
    len = 4.6; const hc = pick(r, ['#7a4a2a', '#5a3a2a', '#e9e2d0', '#3a2a1a']); horse(body, 0, 1.6, hc);
    if (kind === 'andong') { for (const z of [0.2, -1.3]) { body.push(P(CYL(0.45, 0.45, 0.08, 14), '#5a3a1a', M(0.7, 0.45, z, 0, 0, Math.PI / 2)), P(CYL(0.45, 0.45, 0.08, 14), '#5a3a1a', M(-0.7, 0.45, z, 0, 0, Math.PI / 2))); } body.push(P(BOX(1.3, 0.5, 2.0), '#2a2a2a', M(0, 0.95, -0.55)), P(BOX(1.4, 0.06, 2.1), pick(r, ['#2a2a2a', '#5a3a2a']), M(0, 2.0, -0.55))); for (const [x, z] of [[-0.62, 0.4], [0.62, 0.4], [-0.62, -1.5], [0.62, -1.5]]) body.push(P(BOX(0.05, 1, 0.05), '#cfa84a', M(x, 1.5, z))); }
    else { body.push(P(CYL(0.6, 0.6, 0.08, 14), '#5a3a1a', M(0.75, 0.6, -0.6, 0, 0, Math.PI / 2)), P(CYL(0.6, 0.6, 0.08, 14), '#5a3a1a', M(-0.75, 0.6, -0.6, 0, 0, Math.PI / 2)), P(BOX(1.3, 0.4, 1.8), '#7a5a3a', M(0, 0.95, -0.6)), P(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 10, 1, true, -Math.PI / 2, Math.PI), '#8a7a5a', M(0, 1.2, -0.7, Math.PI / 2, 0, 0))); }
    rider(body, 0, 1.0, 0.25, r, {});
  }
  else if (kind === 'lainka' || kind === 'angkot') {
    len = 4.8; for (const z of [1.4, -1.3]) { wheel(0.8, z); wheel(-0.8, z); }
    if (kind === 'angkot') { const ac = pick(r, ['#2f6fd0', '#e9b23a', '#3a9a5a', '#c8352c']); body.push(P(BOX(1.7, 1.4, 4.4), ac, M(0, 1.15, -0.1)), P(BOX(1.72, 0.5, 3.4), '#2f3e48', M(0, 1.55, -0.3)), P(BOX(1.6, 0.6, 0.06), '#2f3e48', M(0, 1.55, 2.13, 0.3, 0, 0))); head(-0.6, 2.15, 0.85); head(0.6, 2.15, 0.85); }
    else { body.push(P(BOX(1.75, 0.9, 1.6), c, M(0, 0.95, 1.5)), P(BOX(1.6, 0.5, 1.3), '#2f3e48', M(0, 1.6, 1.45)), P(BOX(1.8, 0.5, 3), c, M(0, 0.75, -0.9)), P(BOX(1.85, 0.1, 3.1), '#5a6a7a', M(0, 2.25, -0.9))); for (const x of [-0.85, 0.85]) for (const z of [0.5, -2.35]) body.push(P(BOX(0.06, 1.4, 0.06), '#ddd', M(x, 1.6, z))); for (let k = 0; k < 3; k++) rider(body, (k - 1) * 0.5, 1.0, -1.2 - (k % 2) * 0.6, r, {}); head(-0.6, 2.31, 0.85); head(0.6, 2.31, 0.85); }
    tail(-0.75, -2.42, 0.8); tail(0.75, -2.42, 0.8);
  }
  else if (kind === 'truck') { len = 6; for (const z of [2, -1.8]) { wheel(0.9, z, 0.42); wheel(-0.9, z, 0.42); } body.push(P(BOX(2, 1.5, 1.6), pick(r, ['#2f6fd0', '#3a7a5a', '#e9e2d0']), M(0, 1.35, 2.2)), P(BOX(1.9, 0.5, 0.06), '#2f3e48', M(0, 1.75, 3.01)), P(BOX(2.1, 1.6, 3.8), pick(r, ['#7a8a5a', '#a09080', '#5a6a7a']), M(0, 1.55, -0.6))); head(-0.7, 3.02, 0.9); head(0.7, 3.02, 0.9); tail(-0.85, -2.52, 0.9); tail(0.85, -2.52, 0.9); }
  else if (kind === 'jeep') { len = 4; const jc = col || c; for (const z of [1.25, -1.15]) { wheel(0.75, z, 0.4); wheel(-0.75, z, 0.4); } body.push(P(BOX(1.55, 0.7, 3.5), jc, M(0, 0.95, 0)), P(BOX(1.5, 0.25, 1.2), jc, M(0, 1.38, 1.05)), P(BOX(1.5, 0.75, 1.9), '#2f3e48', M(0, 1.65, -0.65)), P(BOX(1.6, 0.1, 2.1), '#f2efe6', M(0, 2.06, -0.65)), P(BOX(1.65, 0.14, 0.12), '#2a2a2a', M(0, 0.7, 1.82)), P(new THREE.TorusGeometry(0.3, 0.12, 7, 14), '#26262a', M(0, 1.2, -1.85))); for (const x of [-0.72, 0.72]) for (const z of [0.3, -0.6, -1.6]) body.push(P(BOX(0.1, 0.75, 0.1), jc, M(x, 1.65, z))); head(-0.5, 1.78, 1.05); head(0.5, 1.78, 1.05); tail(-0.6, -1.78, 1.0); tail(0.6, -1.78, 1.0); }
  else if (kind === 'horserider') { len = 2.4; horse(body, 0, 0, pick(r, ['#7a4a2a', '#4a3020', '#c8b8a0'])); body.push(P(BOX(0.6, 0.12, 0.7), pick(r, ['#d9573b', '#2f6fd0', '#e9b23a']), M(0, 1.46, 0))); rider(body, 0, 1.45, 0, r, {}); }
  else { len = 5; for (const z of [1.5, -1.4]) { wheel(0.8, z, 0.36); wheel(-0.8, z, 0.36); } body.push(P(BOX(1.8, 0.75, 4.9), c, M(0, 0.8, 0)), P(BOX(1.65, 0.6, 1.9), c, M(0, 1.45, 0.45)), P(BOX(1.6, 0.45, 1.95), '#2f3e48', M(0, 1.48, 0.47))); if (r() < 0.6) body.push(P(BOX(1.2, 0.5, 1.2), pick(r, ['#2e9c6a', '#e9b23a', '#7a5030']), M(0, 1.43, -1.4))); head(-0.6, 2.46, 0.9); head(0.6, 2.46, 0.9); tail(-0.75, -2.46, 0.9); tail(0.75, -2.46, 0.9); }
  const g = new THREE.Group(), bm = new THREE.Mesh(merge(body), solidMat); bm.castShadow = true; g.add(bm); if (lamps.length) g.add(new THREE.Mesh(merge(lamps), lampMat));
  return { g, len };
}
// --- 교통: 구간을 따라 달리고, 교차점에서 다음 구간을 고름. 내 차를 보면 속도를 줄이거나 비켜 감 ---
const traffic = [];
{ const r = mulberry32(SEED + 5150); R.vehicles.forEach(k => { const v = vehModel(k, r); scene.add(v.g); traffic.push({ g: v.g, len: v.len, kind: k, e: -1, s: 0, dir: 1, v: 0, vT: 0, wob: r() * 6, x: 0, z: 0, off: 0, offT: 0, stuck: 0 }); }); }
const SLOW = { bike: [8, 5], trishaw: [3.5, 1.5], becak: [3, 1.5], horsecart: [3.5, 1], andong: [4, 1.5], lainka: [9, 4], angkot: [7, 3], jeep: [7, 3], horserider: [2, 1.5], truck: [9, 3], pickup: [10, 5] };
function spawnTraffic(t) {
  for (let tries = 0; tries < 12; tries++) {
    const e = Math.floor(Math.random() * EDGES.length), E = EDGES[e], s = Math.random() * E.L;
    roadAt(e, s, _tp); const d = Math.hypot(_tp.x - car.x, _tp.z - car.z); if (d < 80 || d > 460) continue; const KZ = KINDZONE[t.kind], zn = zoneAt(_tp.x, _tp.z); if (KZ && !KZ.includes(zn)) continue; if (zn === 'bromo' && t.kind === 'truck') continue;
    if (Math.abs(_tp.x - camera.position.x) < 60 && Math.abs(_tp.z - camera.position.z) < 60) continue;
    t.e = e; t.s = s; t.dir = Math.random() < 0.5 ? 1 : -1; const [b, v] = SLOW[t.kind] || [9, 4]; t.vT = (b + Math.random() * v) * (SECS[E.road].style === 'malioboro' ? 0.55 : 1); t.v = t.vT; t.off = 0; t.offT = 0; return;
  }
  t.e = -1;
}
// 교차점에서 다음 구간 고르기 (되돌아가지 않음, 막다른 길이면 돌아섬)
function nextEdge(e, atEnd, prefer) {
  const E = EDGES[e], n = atEnd ? E.n1 : E.n0; if (n < 0) return { e, dir: atEnd ? -1 : 1, s: atEnd ? E.L : 0 };
  const opts = NODES[n].edges.filter(o => o.e !== e); if (!opts.length) return { e, dir: atEnd ? -1 : 1, s: atEnd ? E.L : 0 };
  let o = prefer != null ? opts.find(x => x.e === prefer) : null; if (!o) o = opts[Math.floor(Math.random() * opts.length)];
  return { e: o.e, dir: o.end === 0 ? 1 : -1, s: o.end === 0 ? 0 : EDGES[o.e].L };
}
const KINDZONE = { jeep: ['bromo'], horserider: ['bromo'], becak: ['yogya', 'solo'], andong: ['yogya', 'kedu'], angkot: ['yogya', 'solo', 'kedu', 'lawu'] };
const _tp = { x: 0, z: 0, e: 0, h: 0, hw: 3 };
function updateTraffic(dt) {
  for (const t of traffic) {
    if (t.e < 0 || Math.hypot(t.x - car.x, t.z - car.z) > 620) { spawnTraffic(t); if (t.e < 0) { t.g.visible = false; continue; } roadAt(t.e, t.s, _tp); t.x = _tp.x; t.z = _tp.z; }
    let limit = t.vT; const fx = Math.sin(t.g.rotation.y), fz = Math.cos(t.g.rotation.y);
    for (const o of traffic) { if (o === t || o.e < 0) continue; const dx = o.x - t.x, dz = o.z - t.z, ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 0 && ahead < 10 && side < 1.6) limit = Math.min(limit, o.v * 0.8); }
    // 내 차가 앞에 있으면: 느리게 → 멈춘 차라면 옆으로 비켜 지나감
    { const dx = car.x - t.x, dz = car.z - t.z, ahead = dx * fx + dz * fz, side = dx * fz - dz * fx; if (ahead > 0 && ahead < 18 && Math.abs(side - t.off * SIDE) < 2.4) { limit = Math.min(limit, Math.max(0, Math.abs(car.v) * 0.85 - 0.5)); if (Math.abs(car.v) < 1) t.stuck += dt; } else t.stuck = Math.max(0, t.stuck - dt); }
    t.offT = t.stuck > 1.2 ? -2.7 : (AP.over > 0.3 && Math.hypot(car.x - t.x, car.z - t.z) < 14 ? 0.35 : 0); t.off = lerp(t.off, t.offT, 1 - Math.exp(-dt * 1.2)); if (t.stuck > 1.2) limit = Math.max(limit, 2);
    t.v = lerp(t.v, limit, 1 - Math.exp(-dt * 1.5)); t.s += t.v * t.dir * dt;
    const E = EDGES[t.e]; if (t.s > E.L || t.s < 0) { const atEnd = t.s > E.L, over = atEnd ? t.s - E.L : -t.s, nx = nextEdge(t.e, atEnd); t.e = nx.e; t.dir = nx.dir; t.s = nx.s + over * nx.dir; }
    roadAt(t.e, t.s, _tp); const lat = SIDE * t.dir * (1.5 + t.off), [rx, rz] = rightOf(_tp.h);
    t.x = _tp.x + rx * lat; t.z = _tp.z + rz * lat; t.g.position.set(t.x, _tp.e + 0.02, t.z);
    const yaw = _tp.h + (t.dir > 0 ? 0 : Math.PI); t.g.rotation.y = t.g.rotation.y + wrapA(yaw - t.g.rotation.y) * Math.min(1, dt * 8);
    { roadAt(t.e, clamp(t.s + 1.7, 0, E.L), _tp); const e1 = _tp.e; roadAt(t.e, clamp(t.s - 1.7, 0, E.L), _tp); t.g.rotation.order = 'YXZ'; t.g.rotation.x = lerp(t.g.rotation.x, -Math.atan((e1 - _tp.e) / 3.4) * t.dir, Math.min(1, dt * 8)); } if (t.kind === 'bike') t.g.rotation.z = Math.sin(performance.now() / 600 + t.wob) * 0.03; t.g.visible = true;
  }
}
// --- 길 사람들: 보도를 걷다가 차가 다가오면 길가로 비켜섬 ---
const villagers = [];
{
  const r = mulberry32(SEED + 6262), pool = [];
  EDGES.forEach((E, k) => { const st = SECS[E.road].style, w = st === 'malioboro' ? 15 : st === 'city' ? 3.5 : st === 'town' || st === 'highland' ? 1.6 : st === 'sand' ? 1.2 : 0.25; for (let i = 0; i < Math.round(w * E.L / 100); i++) pool.push(k); });
  for (let i = 0; i < 78 && pool.length; i++) {
    const k = pick(r, pool), E = EDGES[k], st = SECS[E.road].style, g = r() < 0.5 ? 'f' : 'm';
    const look = { g, skin: pick(r, ['#b8865c', '#a8784e', '#c8966a', '#9a6a48']), shirt: pick(r, ['#ffffff', '#7a4a2a', '#2f5a8a', '#e07a9a', '#4ab04a', '#f2c94c', '#1d1d1d']), skirt: pick(r, ['#2a2a2a', '#3a2a1a', '#2a3a5a', '#5a3a2a']), batik: r() < 0.4, sarong: 1, longyi: g === 'f' && r() < 0.4, hijab: g === 'f' && r() < 0.55 ? pick(r, ['#e07a9a', '#2f5a8a', '#f2e2c4', '#3a7a5a', '#ffffff']) : null, hat: g === 'm' && r() < 0.2 ? (st === 'rural' ? 'caping' : 'blangkon') : null };
    const p = buildPerson(look); p.root.scale.setScalar(0.92 + r() * 0.1); scene.add(p.root);
    const sw = st === 'malioboro' || st === 'city';
    villagers.push({ p, e: k, s: 8 + r() * (E.L - 16), side: r() < 0.5 ? -1 : 1, off: sw ? 1.5 + r() * 1.7 : 1.4 + r() * 1.2, dodge: 0, v: (0.5 + r() * 0.7) * (r() < 0.5 ? 1 : -1), ph: r() * 6, x: 0, z: 0 });
  }
}
function walkAnim(p, moving, t, ph) { const kk = p.lL.userData.k; if (kk) { const s0 = Math.sin(t * 6 + ph); kk.rotation.x = moving ? Math.max(0, -s0) * 0.9 : 0; p.lR.userData.k.rotation.x = moving ? Math.max(0, s0) * 0.9 : 0; } const sw = moving ? Math.sin(t * 6 + ph) * 0.5 : 0; p.lL.rotation.x = sw; p.lR.rotation.x = -sw; p.aL.sh.rotation.x = -sw * 0.7; p.aR.sh.rotation.x = sw * 0.7; }
// 세워 둔 차와 마주 오는 사람은 옆으로 비켜 지나감. 멈춰 서는 것은 달려오는 차 앞에서만, 그것도 잠깐
function updateVillagers(dt, t) {
  const near = []; for (const w of villagers) { roadAt(w.e, w.s, _tp); if (Math.abs(_tp.x - car.x) > 260 || Math.abs(_tp.z - car.z) > 260) { w.p.root.visible = false; continue; } w.p.root.visible = true; w.ti = [_tp.x, _tp.z, _tp.h, _tp.hw]; if (w.x || w.z) near.push(w); }
  for (const w of villagers) { if (!w.p.root.visible) continue; const [rx0, rz0, h, hw] = w.ti, E = EDGES[w.e], [rx, rz] = rightOf(h), urban = URBAN(SECS[E.road].style) && SECS[E.road].style !== 'town', lo = urban ? hw + 0.5 : hw + 0.55, hi = urban ? hw + SW - 0.35 : hw + 4, base = w.side * (hw + w.off), fx = Math.sin(h), fz = Math.cos(h), sg = w.v > 0 ? 1 : -1; if (w.lat == null) w.lat = base; let want = base, v = Math.abs(w.v), stop = false;
    const px = rx0 + rx * w.lat, pz = rz0 + rz * w.lat, avoid = (ox, oz, rad, ahead) => { const dx = ox - px, dz = oz - pz, al = (dx * fx + dz * fz) * sg, ol = dx * rx + dz * rz; if (al < -rad || al > ahead || Math.abs(ol) > rad + 0.1) return; const pass = s => w.lat + ol + s * (rad + 0.12), a = pass(1), b = pass(-1), ok = q => Math.abs(q) > lo - (urban ? 0.9 : 0.2) && Math.abs(q) < hi + 0.2 && Math.sign(q) === w.side; want = ok(a) && (!ok(b) || Math.abs(a - w.lat) <= Math.abs(b - w.lat)) ? a : ok(b) ? b : (ol > 0 ? b : a); if (al > 0 && al < rad + 0.25) v *= 0.55; };
    const cd = Math.hypot(car.x - px, car.z - pz); if (cd < 9) { const cf = [-1.3, 0, 1.3]; for (const o of cf) avoid(car.x + Math.sin(car.yaw) * o, car.z + Math.cos(car.yaw) * o, 1.35, 3.6); if (Math.abs(car.v) > 2.5) { const ta = (px - car.x) * Math.sin(car.yaw) + (pz - car.z) * Math.cos(car.yaw), ts = Math.abs((px - car.x) * Math.cos(car.yaw) - (pz - car.z) * Math.sin(car.yaw)); if (ta > 0 && ta < 9 && ts < 2.2) { want = w.side * hi; v *= 1.8; } } }
    if (photo && dist2(walkerSt.x - px, walkerSt.z - pz) < 9) { avoid(walkerSt.x, walkerSt.z, 0.6, 2); if (!w.met && dist2(walkerSt.x - px, walkerSt.z - pz) < 5) { w.met = 1; w.hi = 1.5; } } if (w.hi > 0) { w.hi -= dt; stop = true; } else if (w.met && (w.met += dt) > 40) w.met = 0;
    for (const o of near) { if (o === w) continue; const dx = o.x - px, dz = o.z - pz; if (dx * dx + dz * dz > 6) continue; if (o.side === w.side && o.v * w.v > 0) { const al = (dx * fx + dz * fz) * sg; if (al > 0 && al < 0.9 && Math.abs(dx * rx + dz * rz) < 0.55) { v *= 0.35; continue; } } avoid(o.x, o.z, 0.5, 1.6); }
    for (const n of NPC) { const dx = n.x - px, dz = n.z - pz; if (dx * dx + dz * dz < 9) avoid(n.x, n.z, 0.6, 2); }
    w.lat += clamp(want - w.lat, -dt * 1.3, dt * 1.3); if (!stop) w.s += v * sg * dt; if (w.s < 6 || w.s > E.L - 6) { w.v *= -1; w.s = clamp(w.s, 6, E.L - 6); } w.x = rx0 + rx * w.lat; w.z = rz0 + rz * w.lat; const R1 = w.p.root, y = groundH(w.x, w.z); R1.position.set(w.x, R1.position.y && Math.abs(R1.position.y - y) < 1 ? lerp(R1.position.y, y, Math.min(1, dt * 14)) : y, w.z);
    const yw = stop ? Math.atan2(walkerSt.x - w.x, walkerSt.z - w.z) : h + (sg > 0 ? 0 : Math.PI) + clamp((want - w.lat) * 0.9, -0.7, 0.7) * sg; R1.rotation.y += wrapA(yw - R1.rotation.y) * Math.min(1, dt * 7); walkAnim(w.p, !stop, t, w.ph); if (stop) poseArm(w.p.aR, [-2.3, 0.3, -0.5 + Math.sin(t * 9) * 0.35], 0.3); }
}
const dist2 = (a, b) => a * a + b * b;

// ============================================================
// 16. 지역민 · 관계 · 교역 · 낱말
// ============================================================
const LEX = Object.fromEntries(R.lexicon.map(w => [w.id, { ...w, n: 0, quiz: 0 }]));
const GOODS = R.goods;
const NPC = R.npcs.map(n => {
  const P0 = NPCPOS[n.id], hw = RW[EDGES[P0.e].a], st = SECS[EDGES[P0.e].road].style, p = placeAt(P0.e, P0.s, n.side * (hw + (st === 'malioboro' || st === 'city' ? 1.1 : 2.2)), true);
  const person = buildPerson({ ...n.look, longyi: n.look.g === 'f', hijab: n.look.g === 'f' && !n.look.hat ? n.look.hijab || null : null, batik: true });
  person.root.position.set(p.x, groundH(p.x, p.z), p.z); person.root.rotation.y = p.yaw; scene.add(person.root); addCol(p.x, p.z, 0.5);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tex = new THREE.CanvasTexture(cv);
  const mark = new THREE.Object3D(); /* v5: 말풍선은 화면에 직접 그림 */ if (0) new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, fog: false })); 
  return { ...n, e: P0.e, s: P0.s, x: p.x, z: p.z, person, mark, cv, tex, trust: 0, last: '', joy: 0 };
});
const NPCI = Object.fromEntries(NPC.map(n => [n.id, n]));
function drawMark(n, kind) {
  if (n.last === kind) return; n.last = kind; const x = n.cv.getContext('2d'); x.clearRect(0, 0, 128, 128);
  if (!kind) { n.tex.needsUpdate = true; return; }
  x.fillStyle = kind === '!' ? '#e8a33a' : kind === '♥' ? '#d9573b' : kind === '✓' ? '#2e9c6a' : '#ffffff'; x.strokeStyle = '#1d2a2c'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 122); x.lineTo(30, 80); x.arc(64, 56, 46, Math.PI * 0.85, Math.PI * 2.15); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = kind === '…' ? '#1d2a2c' : '#ffffff'; x.font = '900 64px "Noto Sans KR",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kind, 64, 58); n.tex.needsUpdate = true;
}
const trade = { cargo: [], active: [], done: new Set(), rep: 0 };
function reqState(q) { return trade.done.has(q.id) ? 'done' : trade.active.find(a => a.id === q.id) ? 'active' : 'open'; }
function nextOffer(n) { return R.requests.find(q => q.from === n.id && reqState(q) === 'open' && R.requests.filter(o => o.from === n.id && o !== q && reqState(o) === 'active').length === 0); }
function canComplete(n) {
  for (const a of trade.active) {
    const q = R.requests.find(x => x.id === a.id);
    if (q.type === 'deliver' && q.to === n.id && trade.cargo.some(c => c.req === q.id && !c.broken)) return q;
    if (q.type === 'bring' && q.from === n.id && trade.cargo.some(c => c.good === q.good && !c.req && !c.broken)) return q;
    if (q.type === 'photo' && q.from === n.id && a.photo) return q;
  }
  return null;
}
function markFor(n) { if (canComplete(n)) return '✓'; if (nextOffer(n)) return '!'; if (n.sells || n.market) return '…'; return n.trust >= 3 ? '♥' : ''; }
function hearts(n) { return '♥'.repeat(Math.min(5, Math.floor(n.trust))) + '♡'.repeat(Math.max(0, 5 - Math.min(5, Math.floor(n.trust)))); }
// 멀리서 온 물건일수록 값을 더 쳐 줌 (만든 곳과 파는 곳 사이 직선거리)
const sellPrice = (good, n) => { const maker = NPC.find(x => x.sells === good); const d = maker ? Math.hypot(maker.x - n.x, maker.z - n.z) : 0; return Math.round(GOODS[good].price * (1.1 + Math.min(1.4, d / 1400))); };
const buyPrice = (good, n) => Math.max(1, Math.round(GOODS[good].price * (1 - Math.min(0.25, n.trust * 0.05))));
function hearWords(ids) { const learned = []; for (const id of ids) { const w = LEX[id]; if (!w) continue; w.n++; if (w.n === 3) learned.push(w); } if (learned.length) toast('새 낱말을 알아들었어요 · ' + learned.map(w => `${w.s} = ${w.ko}`).join(' · ')); }
function speech(ids) {
  return ids.map(id => { const w = LEX[id]; if (!w) return ''; const cls = /[\ua980-\ua9df]/.test(w.s) ? 'jv' : ''; const known = w.n >= 3; return `<ruby class="w ${cls}${known ? '' : ' unk'}" data-w="${esc(id)}">${esc(w.s)}<rt>${known ? esc(w.ko) : (w.n > 0 ? '뭐였더라?' : '')}</rt></ruby>`; }).join(' ');
}
// 낱말 맞히기: 들어 본 적 있는 말을 누르면 세 가지 뜻 중에서 고름
function quizWord(id) {
  const w = LEX[id]; if (!w || w.n >= 3 || w.n < 1) return;
  const others = R.lexicon.filter(o => o.id !== id && o.ko !== w.ko).map(o => o.ko).sort(() => Math.random() - 0.5).slice(0, 2), opts = [w.ko, ...others].sort(() => Math.random() - 0.5);
  const box = $('quiz'); box.innerHTML = `<p><b class="${/[\ua980-\ua9df]/.test(w.s) ? 'jv' : ''}">${esc(w.s)}</b> 이 말, 뭐였더라?</p><div>${opts.map((o, i) => `<button data-o="${esc(o)}">${i + 1}. ${esc(o)}</button>`).join('')}</div>`;
  box.classList.remove('hide');
  box.querySelectorAll('button').forEach(b => b.onclick = () => {
    if (b.dataset.o === w.ko) { w.n = 3; stats.quizOk++; toast(`맞았어요! ${w.s} = ${w.ko}`); blip(880); blip(1320, 0.1); if (talking) { talking.trust += 0.5; trade.rep += 0.5; } }
    else { w.quiz++; stats.quizNg++; toast(`아쉬워요. 다시 들으면 떠오를 거예요`); blip(220, 0.12); }
    box.classList.add('hide'); if (talking) openDialog(talking, true);
  });
}
let talking = null;
function openDialog(n, again) {
  talking = n; car.v = 0; const d = $('dialog'); const done = canComplete(n), offer = !done && nextOffer(n);
  const ids = done ? ['matur'] : offer ? offer.say : n.sells ? ['sugeng', GOODS[n.sells].word] : n.market ? ['sugeng', 'pasar'] : ['sugeng'];
  const opts = [];
  if (done) opts.push(['done', done.type === 'photo' ? '사진 보여 주기' : `${GOODS[done.good].ko} 건네기`]);
  if (offer) opts.push(['take', '부탁 들어주기']);
  if (n.sells) opts.push(['buy', `${GOODS[n.sells].ko} 사기 · ${money(buyPrice(n.sells, n))}`, life.money < buyPrice(n.sells, n) || trade.cargo.length >= 4]);
  if (n.market) for (const c of trade.cargo) if (!c.req && !c.broken) { opts.push(['sell:' + trade.cargo.indexOf(c), `${GOODS[c.good].ko} 팔기 · ${money(sellPrice(c.good, n))}`]); }
  { const z = !n.gotZine && zines.find(q => q.copies > 0); if (z) opts.push(['zine', `진 「${z.title}」 한 권 선물하기`]); }
  opts.push(['bye', '인사하고 떠나기']);
  let ctx = done ? (done.type === 'photo' ? '부탁한 사진을 보여 줄 수 있어요.' : `${GOODS[done.good].ko}을(를) 기다리고 있어요.`) : offer ? `${offer.ko}` + (offer.reward ? ` · 사례 ${money(offer.reward)}` : '') + (offer.timer ? ` · ⏱ ${offer.timer}초 안에` : '') : n.sells ? `${GOODS[n.sells].from}의 ${GOODS[n.sells].ko}을(를) 파는 사람이에요. 신뢰가 쌓이면 값을 깎아 줘요.` : n.market ? '여러 물건을 사들이는 사람이에요. 멀리서 온 물건을 반가워해요.' : '반갑게 인사해요.';
  if (offer && (offer.to || offer.type === 'photo' || offer.type === 'bring')) { const T = jobTarget({ id: offer.id }); if (T) ctx += ` · 📍 ${T.label} (${dirWord(T.x, T.z, n.x, n.z)} ${fmtD(Math.hypot(T.x - n.x, T.z - n.z))})`; }
  if (offer && trade.cargo.length >= 4 && offer.type === 'deliver') { const b = opts.find(o => o[0] === 'take'); b[1] += ' (짐칸이 가득해요)'; b[2] = true; }
  const quizable = ids.some(id => LEX[id] && LEX[id].n >= 1 && LEX[id].n < 3);
  d.innerHTML = `<div class="who"><b>${esc(n.name)} <span>${esc(n.nameL)}</span></b><span>${esc(n.ko)} · 신뢰 <span class="hearts">${hearts(n)}</span></span></div><div class="speech">${speech(ids)}</div>${quizable ? '<p class="qhint">밑줄 친 말을 누르면 뜻을 맞혀 볼 수 있어요</p>' : ''}<p class="ctx">${esc(ctx)}</p><div class="opts">${opts.map(([k, l, dis], i) => `<button data-k="${k}" ${dis ? 'disabled' : ''}>${i + 1}. ${esc(l)}</button>`).join('')}</div>`;
  d.classList.remove('hide'); if (!again) { hearWords(ids); blip(520, 0.06, 0.05); blip(700, 0.06, 0.04); }
  d.querySelectorAll('.opts button').forEach(b => b.onclick = () => dialogAct(b.dataset.k));
  d.querySelectorAll('ruby.unk').forEach(b => b.onclick = () => quizWord(b.dataset.w));
}
function closeDialog() { talking = null; $('dialog').classList.add('hide'); $('quiz').classList.add('hide'); }
function addTrust(n, k) { n.trust += k; trade.rep += k; }
// 전달 축하 연출: 화면 가운데 도장, 하트가 피어오름, 사람이 폴짝
function celebrate(n, q, title, sub) {
  const c = $('celebrate'); c.innerHTML = `<div class="stamp"><small>${esc(n.nameL)}</small><b>${esc(title)}</b><span>${esc(sub)}</span><i>${'♥'.repeat(Math.max(1, Math.round(q.trust)))}</i></div>`;
  c.classList.remove('hide'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); clearTimeout(celebrate.t); celebrate.t = setTimeout(() => c.classList.add('hide'), 3200);
  n.joy = 2.4; anim.dogHappy = 3; for (let k = 0; k < 18; k++) puff(n.x + (Math.random() - 0.5) * 2, n.person.root.position.y + 1.6 + Math.random(), n.z + (Math.random() - 0.5) * 2, pick(Math.random, ['#ff6a8a', '#ffd24a', '#7ad0ff', '#ffffff']));
  [660, 880, 990, 1320].forEach((f, i) => setTimeout(() => blip(f, 0.12, 0.07), i * 110));
}
function dialogAct(k) {
  const n = talking; if (!n) return;
  if (k === 'bye') { closeDialog(); return; }
  if (k === 'take') {
    const q = nextOffer(n); trade.active.push({ id: q.id, photo: null, t0: stats.time, timer: q.timer || 0 }); if (q.type === 'deliver') trade.cargo.push({ good: q.good, req: q.id, cond: 100 });
    nav.target = q.id; toast(q.type === 'deliver' ? `${GOODS[q.good].ko}을(를) 실었어요 → ${NPCI[q.to].name}` + (q.timer ? ` · ${q.timer}초 안에!` : '') : q.type === 'photo' ? `사진 부탁: ${R.places[q.place].ko}` + (q.hours ? ` (${q.hours[0] | 0}시~${Math.round(q.hours[1])}시 무렵)` : '') : `구해 오기: ${GOODS[q.good].ko}`);
    closeDialog(); return;
  }
  else if (k === 'done') {
    const q = canComplete(n), a = trade.active.find(x => x.id === q.id);
    let bonus = 0, warm = '';
    if (a.timer) { const left = a.timer - (stats.time - a.t0); if (left > 0) { bonus = Math.round(q.reward * 0.4); warm = ' · 따뜻할 때 도착!'; } else warm = ' · 조금 식었지만 반가워해요'; }
    if (q.type === 'deliver') trade.cargo.splice(trade.cargo.findIndex(c => c.req === q.id), 1);
    if (q.type === 'bring') trade.cargo.splice(trade.cargo.findIndex(c => c.good === q.good && !c.req && !c.broken), 1);
    trade.active = trade.active.filter(x => x.id !== q.id); trade.done.add(q.id); if (nav.target === q.id) nav.target = trade.active.length ? trade.active[0].id : null;
    const pay = q.reward + bonus; life.money += pay; stats.earned += pay; stats.jobs++; addTrust(n, q.trust + (bonus ? 1 : 0)); if (q.from !== n.id) addTrust(NPCI[q.from], 1);
    celebrate(n, q, q.type === 'photo' ? '사진을 건넸어요' : '잘 전했어요', `${LEX.matur.n >= 3 ? '“고마워요!”' : '“' + LEX.matur.s + '!”'} · 신뢰 +${q.trust + (bonus ? 1 : 0)}${pay ? ' · ' + money(pay) : ''}${warm}`);
    const nxt = nextOffer(n); if (nxt) toast(`${n.name}이(가) 할 얘기가 더 있는 것 같아요`);
  }
  else if (k === 'buy') { const pr = buyPrice(n.sells, n); life.money -= pr; trade.cargo.push({ good: n.sells, req: null, cond: 100 }); addTrust(n, 0.5); toast(`${GOODS[n.sells].ko}을(를) 샀어요 · -${money(pr)}`); }
  else if (k.startsWith('sell:')) { const c = trade.cargo[+k.slice(5)], pr = sellPrice(c.good, n); trade.cargo.splice(+k.slice(5), 1); life.money += pr; stats.earned += pr; addTrust(n, 0.5); toast(`${GOODS[c.good].ko}을(를) 팔았어요 · +${money(pr)}`); }
  else if (k === 'zine') { const z = zines.find(q => q.copies > 0); if (z) { z.copies--; n.gotZine = 1; addTrust(n, 2); stats.gifts++; celebrate(n, { trust: 2 }, '진을 선물했어요', `「${z.title}」를 한 장 한 장 넘겨 봐요 · 신뢰 +2`); } }
  n.trust = Math.round(n.trust * 2) / 2; openDialog(n, true);
}
const _v3p = V3();
function photoCheck(meta) {
  for (const a of trade.active) {
    const q = R.requests.find(x => x.id === a.id); if (q.type !== 'photo' || a.photo) continue;
    const pl = R.places[q.place], d = Math.hypot(meta.x - pl.g[0], meta.z - pl.g[1]); if (d > pl.r) continue;
    _v3p.set(pl.g[0], pl.y, pl.g[1]).project(camera); if (_v3p.z > 1 || Math.abs(_v3p.x) > 0.95 || Math.abs(_v3p.y) > 1.15) { toast(`${pl.ko}이(가) 화면 안에 들어오게 다시 찍어 볼까요?`); continue; }
    a.photo = meta; toast(`부탁받은 사진을 찍었어요 · ${pl.ko}. ${NPCI[q.from].name}에게 보여 주세요`); return;
  }
}
// 부탁마다 지금 가야 할 곳
function jobTarget(a) {
  const q = R.requests.find(x => x.id === a.id); if (!q) return null;
  if (q.type === 'deliver') { const n = NPCI[q.to]; return { x: n.x, z: n.z, e: n.e, s: n.s, label: n.name, q, who: n }; }
  if (q.type === 'photo' && !a.photo) { const pl = R.places[q.place], [x, z] = pl.g, sn = snapG(x, z); return { x, z, e: sn.e, s: sn.s, label: pl.ko, q, place: 1 }; }
  if (q.type === 'bring' && !trade.cargo.some(c => c.good === q.good && !c.req && !c.broken)) { const n = NPC.find(x => x.sells === q.good); return { x: n.x, z: n.z, e: n.e, s: n.s, label: `${n.name}(${GOODS[q.good].ko})`, q, who: n }; }
  const n = NPCI[q.from]; return { x: n.x, z: n.z, e: n.e, s: n.s, label: n.name, q, who: n };
}
const fmtD = d => d < 1000 ? Math.round(d / 10) * 10 + 'm' : (d / 1000).toFixed(1) + 'km';
function dirWord(tx, tz, fx = car.x, fz = car.z) { const a = Math.atan2(tx - fx, -(tz - fz)), k = Math.round(a / (Math.PI / 4)); return ['북', '북동', '동', '남동', '남', '남서', '서', '북서', '북'][(k + 8) % 8] + '쪽'; }
function jobsText() {
  if (!trade.active.length) return '';
  return '<h3>전할 것, 들은 말</h3>' + trade.active.map(a => { const q = R.requests.find(x => x.id === a.id), T = jobTarget(a); const what = q.type === 'deliver' ? `${GOODS[q.good].ko} → ${NPCI[q.to].name}` : q.type === 'bring' ? `${GOODS[q.good].ko} → ${NPCI[q.from].name}` : a.photo ? `사진 → ${NPCI[q.from].name}` : `사진 · ${R.places[q.place].ko}`; return `<div>${esc(what)} <em>${dirWord(T.x, T.z)}</em></div>`; }).join('');
}
function updateCargoVis() {
  cargoSlots.forEach((g, i) => { const c = trade.cargo[i]; if (!c) { g.visible = false; return; } if (g.userData.good !== c.good + c.broken) { g.clear(); const col = GOODS[c.good].color; const geo = c.good === 'carica' ? merge([P(CYL(0.13, 0.16, 0.24, 10), c.broken ? '#5a4a40' : col, M(0, 0.12, 0))]) : c.good === 'batik' ? merge([P(CYL(0.09, 0.09, 0.5, 10), col, M(0, 0.1, 0, 0, 0, Math.PI / 2))]) : merge([P(BOX(0.34, 0.16, 0.24), '#b57a45', M(0, 0.08, 0)), P(BOX(0.36, 0.03, 0.06), col, M(0, 0.17, 0))]); g.add(new THREE.Mesh(geo, solidMat)); g.userData.good = c.good + c.broken; } g.visible = true; });
}

// ============================================================
// 16-1. 길 안내: 경로 · 다음 갈림길 · 땅 위 화살표 · 미니맵
// ============================================================
const nav = { target: null, route: null, len: 0, t: 0, turn: '', turnD: 0, pts: [] };
const CHEV_N = 34, chevGeo = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.9, 0, -0.5, 0, 0, 0.6, 0, 0, 0.1, -0.9, 0, -0.5, 0, 0, 0.1, -0.9, 0, -0.1, 0.9, 0, -0.5, 0, 0, 0.1, 0, 0, 0.6, 0.9, 0, -0.5, 0.9, 0, -0.1, 0, 0, 0.1], 3)); return g; })();
const chevMat = new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, fog: false });
const chevs = new THREE.InstancedMesh(chevGeo, chevMat, CHEV_N); chevs.frustumCulled = false; chevs.renderOrder = 5; scene.add(chevs);
let navOn = false, goal = null; // goal: 화면에서 눌러 고른 목적지
function updateNav(dt) {
  nav.t -= dt;
  const a = goal || trade.active.find(x => x.id === nav.target); if (!a) { nav.route = null; nav.len = 0; chevs.count = 0; return; }
  const T = goal || jobTarget(a); if (!T) return;
  if (nav.t <= 0) {
    nav.t = 0.5; const q = roadQuery(car.x, car.z); if (!q) return;
    nav.route = findRoute(q.edge, q.s, T.e, T.s); if (!nav.route) return; nav.len = nav.route.len + (T.place ? 0 : 0);
    // 경로를 점으로 (6m 간격)
    const pts = []; for (const L of nav.route.legs) { const d = L.to - L.from, n = Math.max(1, Math.ceil(Math.abs(d) / 6)); for (let i = 0; i <= n; i++) { roadAt(L.e, L.from + d * i / n, _tp); pts.push([_tp.x, _tp.z, _tp.e, _tp.h + (d >= 0 ? 0 : Math.PI)]); } }
    nav.pts = pts;
    // 다음 갈림길에서의 방향
    nav.turn = ''; nav.turnD = 0; let acc = 0;
    for (let k = 0; k < nav.route.legs.length - 1; k++) {
      const L = nav.route.legs[k], L2 = nav.route.legs[k + 1]; acc += Math.abs(L.to - L.from);
      const E2 = EDGES[L2.e], n = L.to === 0 ? EDGES[L.e].n0 : EDGES[L.e].n1; if (n < 0 || NODES[n].edges.length < 3) continue;
      roadAt(L.e, L.to, _tp); const h1 = _tp.h + (L.to >= L.from ? 0 : Math.PI); roadAt(L2.e, L2.from + (L2.to > L2.from ? 8 : -8), _tp); const h2 = _tp.h + (L2.to >= L2.from ? 0 : Math.PI), dh = wrapA(h2 - h1);
      nav.turn = Math.abs(dh) < 0.45 ? '직진' : dh > 0 ? '왼쪽' : '오른쪽'; nav.turnD = acc; nav.turnRoad = SECS[E2.road].ko; break;
    }
  }
  chevs.count = 0; // v5: 땅 위 화살표는 쓰지 않음
}
// ============================================================
// 17. 입력
// ============================================================
const keys = { up: false, down: false, left: false, right: false, shift: false, space: false };
const KMAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'shift', ShiftRight: 'shift' };
let auto = false, autoV = 50, photo = false, tpv = false, tripod = null, pose = 0, countdown = 0, cockpit = false, started = false, intro = 0, hudHidden = false, highBeam = false, sleeping = false;
const overlayOpen = () => ['settings', 'log', 'bigPhoto', 'title', 'region', 'loading', 'night', 'credits', 'words', 'food', 'menu', 'album', 'maker', 'reader'].some(id => !$(id).classList.contains('hide')) || sleeping || !!talking || !!cine || !!vista || !!walkTo;
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  if (cine) { endCine(); e.preventDefault(); return; }
  if (!$('quiz').classList.contains('hide') && /^Digit[1-3]$/.test(e.code)) { const b = $('quiz').querySelectorAll('button')[+e.code.slice(5) - 1]; if (b) b.click(); return; }
  if (talking && /^Digit[1-9]$/.test(e.code)) { const b = $('dialog').querySelectorAll('.opts button')[+e.code.slice(5) - 1]; if (b && !b.disabled) b.click(); return; }
  if (talking && e.code === 'Escape') { closeDialog(); return; }
  if (e.code === 'Space') e.preventDefault(); if (e.code === 'Tab' && started) { e.preventDefault(); if (!e.repeat && (mm.big || !overlayOpen())) toggleMap(); return; } if (e.repeat && !KMAP[e.code]) return;
  if (KMAP[e.code]) {
    if (auto && !photo && /W|S|Up|Down/.test(e.code)) { if (!e.repeat) { autoV = clamp(autoV + (KMAP[e.code] === 'up' ? 10 : -10), 20, 90); toast('자동주행 속도 ' + autoV + 'km/h'); } e.preventDefault(); return; }
    keys[KMAP[e.code]] = true; e.preventDefault(); return;
  }
  if (!started || intro > 0) return;
  if (e.code === 'Escape') { const up = ['reader', 'bigPhoto', 'credits', 'words', 'settings', 'log', 'album'].find(id => !$(id).classList.contains('hide')); if (up) { $(up).classList.add('hide'); return; } if (!$('maker').classList.contains('hide')) { closeMaker(); return; } if (mm.big) { toggleMap(); return; } if (!$('food').classList.contains('hide') || vista) { closeFood(); return; } if (photo && !tpv) { setAim(false); return; } $('menu').classList.contains('hide') ? openMenu() : $('menu').classList.add('hide'); return; }
  if (overlayOpen() && !(e.code === 'KeyM' && mm.big)) return;
  if (e.code === 'KeyC') setAuto(!auto);
  else if (e.code === 'KeyQ' || e.code === 'KeyP') setPhoto(!photo);
  else if (e.code === 'KeyF') { if (photo) setAim(tpv); else shoot(); }
  else if (e.code === 'KeyZ') $('bZine').click();
  else if (e.code === 'KeyX') openAlbum();
  else if (e.code === 'KeyG' && photo) { if (tpv) setAim(true); setTripod(!tripod); }
  else if (photo && /^Digit[1-3]$/.test(e.code)) { pose = pose === +e.code.slice(5) ? 0 : +e.code.slice(5); }
  else if (e.code === 'KeyV' && !photo) { cockpit = !cockpit; $('bView').classList.toggle('on', cockpit); }
  else if (e.code === 'KeyB' || e.code === 'KeyL') { highBeam = !highBeam; toast(highBeam ? '상향등 켬' : '상향등 끔'); }
  else if (e.code === 'KeyE') { if (photo && (!tpv || tripod)) shoot(); else interact(); }
  else if (e.code === 'KeyR' && photo) setPortrait(!portrait);
  else if (e.code === 'KeyT' || e.code === 'KeyK') openBook();
  else if (e.code === 'KeyY') { tsIdx = (tsIdx + 1) % TS.length; timeSpeed = TS[tsIdx]; syncSeg(); toast('시간 흐름 ' + (timeSpeed ? timeSpeed + '×' : '멈춤')); }
  else if (e.code === 'KeyR' && !photo) { const q = roadQuery(car.x, car.z); if (q) { const dir = Math.cos(wrapA(car.yaw - q.h)) >= 0 ? 1 : -1; placeCarAt(q.edge, q.s, dir); } toast('도로로 돌아왔어요'); }
  else if (e.code === 'KeyH') { hudHidden = !hudHidden; $('hud').classList.toggle('hide', hudHidden); }
  else if (e.code === 'KeyM') toggleMap();
  else if (e.code === 'Space' && photo && !e.repeat) setCrouch(!crouch);
  else if (e.code === 'Enter' && photo && (!tpv || tripod)) shoot();
});
addEventListener('keyup', e => { if (e.code === 'Space') keys.space = false; if (KMAP[e.code]) keys[KMAP[e.code]] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.querySelectorAll('#touch button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; b.setPointerCapture(e.pointerId); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { keys[k] = false; }); });
const cam = { yaw: 0, off: 0, pitch: 0.24, dist: 6.2, idle: 0, drag: false, lx: 0, ly: 0, acc: 0, fov: 50, wyaw: 0, wpitch: 0, shake: 0 };
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { if (e.button === 2) { if (started && !overlayOpen()) { if (photo && tpv && !tripod) setAim(true); else shoot(); } else if (vista && sitting) { shotKind = 'walk'; wantShot = true; } return; } cam.drag = true; cam.lx = e.clientX; cam.ly = e.clientY; cam.acc = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
canvas.addEventListener('pointermove', e => {
  if (!cam.drag && !keys.space) { cam.lx = e.clientX; cam.ly = e.clientY; return; }
  const dx = e.clientX - cam.lx, dy = e.clientY - cam.ly; cam.lx = e.clientX; cam.ly = e.clientY;
  // 잡은 화면이 마우스를 따라옴: 오른쪽으로 끌면 왼쪽을, 아래로 끌면 위쪽을 보게 됨
  if (vista) { vista.yo = (vista.yo || 0) + dx * 0.006; vista.po = clamp((vista.po || 0) + dy * (vista.head ? 0.004 : -0.005), vista.head ? -0.9 : -1.3, vista.head ? 0.9 : 1.2); return; }
  if (photo && !tpv) { cam.wyaw += dx * 0.004; cam.wpitch = clamp(cam.wpitch + dy * 0.004, -1.2, 1.2); }
  else { cam.off += dx * 0.006; cam.pitch = clamp(cam.pitch - dy * 0.004, photo ? -0.25 : -0.1, 1.3); }
  cam.acc += Math.abs(dx * 0.006); cam.idle = 0;
});
const endDrag = () => { if (cam.drag && cam.acc > 0.6) stats.looks++; cam.drag = false; canvas.style.cursor = 'grab'; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('dblclick', () => { cam.off = 0; cam.pitch = 0.24; });
canvas.addEventListener('wheel', e => { e.preventDefault(); if (vista) { vista.zm = clamp((vista.zm || 1) * (1 + Math.sign(e.deltaY) * 0.1), 0.5, 1.7); return; } if (photo && !tpv) { cam.fov = clamp(cam.fov + Math.sign(e.deltaY) * 3, 18, 80); $('fov').value = cam.fov; } else cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 3, 24); }, { passive: false });

// ============================================================
// 18. 시간 · 빛 · 날씨
// ============================================================
let hour = CFG.startHour, timeSpeed = 1; const TS = [1, 6, 30, 0]; let tsIdx = 0;
let wxMode = 'auto', wxIdx = 0; const wxBlend = { ...CFG.weather[0] };
const PAL = CFG.palettes.map(p => ({ h: p.h, top: new THREE.Color(p.top), hor: new THREE.Color(p.hor), fog: new THREE.Color(p.fog), sun: new THREE.Color(p.sun), si: p.si, hs: new THREE.Color(p.hs), hg: new THREE.Color(p.hg), hi: p.hi, water: new THREE.Color(p.water), cloud: new THREE.Color(p.cloud) }));
const cur = { top: new THREE.Color(), hor: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), water: new THREE.Color(), cloud: new THREE.Color(), si: 1, hi: 1 };
const _gray = new THREE.Color(), regionWater = new THREE.Color(R.water), dustTint = new THREE.Color(0.86, 0.78, 0.62);
function desat(c, t, dark) { const l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15; _gray.setRGB(l, l, l * 1.03); c.lerp(_gray, t).multiplyScalar(1 - dark); }
function sunDirAt(hr, out) { const lat = R.lat * Math.PI / 180, dec = -9 * Math.PI / 180, Ha = (hr - 12) * 15 * Math.PI / 180; const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(Ha)); let az = Math.acos(clamp((Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat)), -1, 1)); if (Ha > 0) az = Math.PI * 2 - az; out.set(Math.cos(alt) * Math.sin(az), Math.sin(alt), -Math.cos(alt) * Math.cos(az)); return alt; }
const sunDir = V3(), lightDir = V3(), moonDir = V3(); let shadowsOn = true, dayF = 1, nightF = 0;
function applyLight() {
  const h = ((hour % 24) + 24) % 24; let a = PAL[0], b = PAL[1];
  for (let i = 0; i < PAL.length - 1; i++) if (h >= PAL[i].h && h <= PAL[i + 1].h) { a = PAL[i]; b = PAL[i + 1]; break; }
  const t = (h - a.h) / (b.h - a.h || 1);
  for (const k of ['top', 'hor', 'fog', 'sun', 'hs', 'hg', 'water', 'cloud']) cur[k].copy(a[k]).lerp(b[k], t);
  cur.si = lerp(a.si, b.si, t); cur.hi = lerp(a.hi, b.hi, t);
  if (R.climate === 'dry') { cur.fog.lerp(dustTint, 0.18 * cur.si / 2.4); cur.hor.lerp(dustTint, 0.12 * cur.si / 2.4); }
  const W = wxBlend; for (const k of ['top', 'hor', 'fog', 'hs', 'water', 'cloud']) desat(cur[k], W.desat, W.dark);
  if (W.haze > 0) { cur.fog.lerp(_gray.setRGB(0.92, 0.92, 0.9).multiplyScalar(cur.si > 0.6 ? 1 : 0.5), W.haze * 0.5); cur.hor.lerp(cur.fog, W.haze); }
  const alt = sunDirAt(h, sunDir); dayF = smoothstep(-0.08, 0.06, alt); nightF = 1 - smoothstep(-0.2, 0.02, alt);
  moonDir.set(-sunDir.x * 0.6 + 0.3, Math.max(0.45, -sunDir.y * 0.8 + 0.3), -sunDir.z * 0.6 - 0.4).normalize();
  if (dayF > 0.01) lightDir.copy(sunDir); else lightDir.copy(moonDir); if (alt < 0.06 && alt > -0.08) lightDir.copy(sunDir).setY(Math.max(0.06, sunDir.y)).normalize();
  skyU.top.value.copy(cur.top); skyU.hor.value.copy(cur.hor); skyU.sunCol.value.copy(cur.sun); skyU.sunDir.value.copy(sunDir); skyU.sunVis.value = smoothstep(-0.05, 0.02, alt) * (1 - W.desat * 0.9); skyU.moonDir.value.copy(moonDir); skyU.night.value = nightF * (1 - W.desat * 0.85);
  scene.fog.color.copy(cur.fog); scene.fog.near = W.fogNear; scene.fog.far = W.fogFar * (VIEW_R / 7) ** 0.5 * (1 - nightF * 0.25); renderer.setClearColor(cur.fog);
  { const hi = smoothstep(48, 74, H(car.x, car.z)), mist = (started ? 1 : 0) * hi * smoothstep(4.6, 5.6, h) * (1 - smoothstep(7.3, 9, h)); fogNow = mist; if (!started) { scene.fog.near = 500; scene.fog.far = 3800; } if (mist > 0.01) { scene.fog.near = lerp(scene.fog.near, 14, mist); scene.fog.far = lerp(scene.fog.far, 330, mist); scene.fog.color.lerp(_gray.setRGB(0.93, 0.9, 0.88), mist * 0.5); } }
  vLift = lerp(vLift, vista ? 1 : 0, 0.25);
  hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.intensity = cur.hi * 3.0 * (1 + vLift * 0.28) * (1 + nightF * 0.85 + 0.3 * (1 - smoothstep(0.02, 0.4, alt)) * (1 - nightF)); sunL.color.copy(cur.sun); sunL.intensity = cur.si * W.sun * 1.2; sunL.castShadow = shadowsOn && W.sun > 0.25;
  sunL.shadow.radius = 1.2 + (1 - smoothstep(0.1, 0.9, alt)) * 2.5 + W.haze * 6;
  waterMat.color.copy(cur.water).lerp(regionWater, 0.55); waterMat.specular.setScalar(0.45 * W.sun * dayF + 0.12 * nightF);
  roadMat.specular.setScalar(0.07 + W.rain * 0.55); roadMat.shininess = 20 + W.rain * 70; roadMat.color.setScalar(1 - W.rain * 0.25);
  for (const c of clouds) c.m.material.color.copy(cur.cloud).lerp(cur.fog, 0.15 + W.desat * 0.4);
  for (const L of farLayers) { if (L.smoke) { L.m.material.color.copy(cur.cloud).lerp(cur.fog, 0.3); continue; } L.m.material.color.copy(cur.fog).lerp(cur.top, 0.18 * (1 - L.depth) + 0.04).lerp(_gray.setRGB(0.25, 0.32, 0.38).multiplyScalar(0.6 + dayF * 0.4), 0.22 * (1 - L.depth)); }
  const dusk = 1 - smoothstep(-0.02, 0.18, alt), lights = Math.max(dusk, W.rain * 0.6, W.haze > 0.3 ? 0.4 : 0);
  headL.intensity = lights * (highBeam ? 34 : 18); headL.distance = highBeam ? 160 : 80; headL.angle = highBeam ? 0.42 : 0.55; headL.target.position.set(0, highBeam ? 0.5 : -0.6, 16);
  beamU.inten.value = lights * (0.09 + W.haze * 0.25 + W.rain * 0.1) * (highBeam ? 1.6 : 1); beams.forEach(b => b.scale.set(1, 1, highBeam ? 1.8 : 1));
  litMat.color.setRGB(lerp(0.26, 1.7, dusk), lerp(0.32, 1.55, dusk), lerp(0.38, 1.3, dusk)); lampMat.color.setScalar(lerp(0.85, 2.2, dusk)); bloom.strength = lerp(0.18, 0.85, dusk);
  rainMat.opacity = W.rain * 0.55; cloudU.cloudAmt.value = W.cloud * 0.6 * dayF; cloudU.cloudCov.value = 0.52;
  $('beam').textContent = lights > 0.3 ? (highBeam ? '상향등 ●' : '전조등 ●') : '';
}
function updateWeather(dt) {
  if (wxMode === 'auto') { const v = N3(hour * 0.08 + 2.3, SEED * 0.001), w = N2(hour * 0.35, 7.7); wxIdx = R.climate === 'dry' ? (v > 0.3 ? 1 : v > 0.6 && w > 0.3 ? 2 : 0) : (v > 0.42 && w > 0.05 ? 3 : v > 0.38 && w > -0.1 ? 2 : v < -0.5 ? 1 : 0); }
  const T = CFG.weather[wxIdx], k = 1 - Math.exp(-dt * 0.6); for (const key of ['fogNear', 'fogFar', 'desat', 'dark', 'sun', 'rain', 'haze', 'cloud']) wxBlend[key] = lerp(wxBlend[key], T[key], k); wxBlend.ko = T.ko;
}

// ============================================================
// 19. 소리
// ============================================================
let AC = null, snd = null, soundOn = true;
function initAudio() {
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); const master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
    const nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = () => { const s = AC.createBufferSource(); s.buffer = nb; s.loop = true; s.start(); return s; };
    const eg = AC.createGain(); eg.gain.value = 0; const ef = AC.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 500;
    const o1 = AC.createOscillator(); o1.type = 'sawtooth'; const o2 = AC.createOscillator(); o2.type = 'square'; const o2g = AC.createGain(); o2g.gain.value = 0.35; o1.connect(ef); o2.connect(o2g); o2g.connect(ef); ef.connect(eg); eg.connect(master); o1.start(); o2.start();
    const mkN = (type, f, q) => { const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; const g = AC.createGain(); g.gain.value = 0; noise().connect(fl); fl.connect(g); g.connect(master); return g; };
    snd = { master, o1, o2, ef, eg, wg: mkN('bandpass', 700, 0.6), sg: mkN('lowpass', 420), rg: mkN('highpass', 2500), ng: mkN('bandpass', 4200, 8) };
  } catch (e) { AC = null; }
}
function setSound(on) { soundOn = on; if (snd) snd.master.gain.setTargetAtTime(on ? 0.55 : 0, AC.currentTime, 0.1); }
function blip(f, dur = 0.08, vol = 0.08) { if (!AC || !soundOn || !snd) return; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.value = vol; g.gain.setTargetAtTime(0, AC.currentTime + dur * 0.5, dur * 0.3); o.connect(g); g.connect(snd.master); o.start(); o.stop(AC.currentTime + dur * 2); }
function updateAudio(thr, t, nearWater) {
  if (!snd) return; const now = AC.currentTime, v = Math.abs(car.v), gear = Math.max(0, car.gear - 1), lo = [0, 5.5, 10.5, 15.5, 20.5][gear] || 0, frac = clamp((v - lo) / 5.5, 0, 1.2), f = 46 + frac * 60 + gear * 6 + thr * 6;
  snd.o1.frequency.setTargetAtTime(f, now, 0.05); snd.o2.frequency.setTargetAtTime(f * 0.5, now, 0.05); snd.ef.frequency.setTargetAtTime(380 + thr * 700 + v * 12, now, 0.08);
  snd.eg.gain.setTargetAtTime(photo ? 0.02 : 0.05 + thr * 0.07 + v * 0.001, now, 0.08); snd.wg.gain.setTargetAtTime(Math.min(0.14, v * v * 0.0002), now, 0.2);
  snd.sg.gain.setTargetAtTime(nearWater * (0.05 + 0.04 * Math.sin(t * 0.5)) * (COAST ? 1.6 : 0.5), now, 0.4); snd.rg.gain.setTargetAtTime(wxBlend.rain * 0.06, now, 0.5); snd.ng.gain.setTargetAtTime(nightF * 0.012 * (0.6 + 0.4 * Math.sin(t * 9)), now, 0.1);
}

// ============================================================
// 20. 살림 · 밤 · 기록
// ============================================================
const life = { fuel: 100, money: CFG.startMoney, sta: 100, nightCont: false, lastNight: Math.floor((CFG.startHour - 12) / 24) };
const nearPoint = (list, r) => { for (const p of list) if (Math.hypot(p.x - car.x, p.z - car.z) < r) return p; return null; };
const nearNPC = () => NPC.find(n => Math.hypot(n.x - car.x, n.z - car.z) < 11) || null;
function interact() { const b = BUB.find(q => q.show && q.el.classList.contains('near') && q.kind !== 'sight' && !/차에 타기/.test(q.el.textContent)) || BUB.find(q => q.show && q.kind === 'sight'); const t = b && b.el.querySelector('button:not(:disabled)'); if (t) t.click(); }
function checkNight() {
  const h = ((hour % 24) + 24) % 24, key = Math.floor((hour - 12) / 24);
  if (life.nightCont && h > 5 && h < 12) life.nightCont = false;
  if ((h >= 22 || h < 4) && key !== life.lastNight) { life.lastNight = key; openNight(false); }
  if (life.sta <= 0 && $('night').classList.contains('hide')) openNight(true);
}
function openNight(ex) {
  if (photo) setPhoto(false); if (talking) closeDialog();
  $('nightTitle').textContent = ex ? '너무 피곤해요' : '밤이 깊었어요'; $('nightSub').textContent = ex ? '눈꺼풀이 무거워요. 더는 달릴 수 없어요. 어디서 잘까요?' : '멍멍이가 하품을 해요. 오늘은 어떻게 할까요?';
  $('nContinue').classList.toggle('hide', ex); $('nInn').disabled = life.money < CFG.innPrice;
  $('innTxt').textContent = life.money < CFG.innPrice ? `${R.innName} ${money(CFG.innPrice)} · 돈이 모자라요 (지금 ${money(life.money)})` : `${R.innName} ${money(CFG.innPrice)} · 아침 7시 30분, 체력 가득`;
  $('night').classList.remove('hide');
}
function sleep(kind) {
  $('night').classList.add('hide'); sleeping = true; const f = $('fade'); $('fadeTxt').textContent = kind === 'inn' ? '숙소에서 푹 자는 중…' : '별 아래 차박하는 중… 멍멍이가 옆에서 코를 골아요'; f.style.opacity = '1'; car.v = 0;
  setTimeout(() => {
    const base = Math.floor(hour / 24) * 24 + (((hour % 24) + 24) % 24 >= 12 ? 24 : 0);
    if (kind === 'inn') { hour = base + 7.5; life.sta = 100; life.money -= CFG.innPrice; stats.inn++; }
    else { hour = base + 6; life.sta = Math.max(life.sta, 70); stats.camp++; camp.visible = true; const [rx, rz] = rightOf(car.yaw), sx = car.x - rx * SIDE * 3.2, sz = car.z - rz * SIDE * 3.2; camp.position.set(sx, H(sx, sz), sz); camp.rotation.y = car.yaw; camp.userData.x = car.x; camp.userData.z = car.z; }
    life.nightCont = false; life.lastNight = Math.floor((hour - 12) / 24); applyLight();
    setTimeout(() => { f.style.opacity = '0'; sleeping = false; toast(kind === 'inn' ? '상쾌한 아침이에요 · 체력 가득' : '차박하고 일어났어요 · 멍멍이가 먼저 깼네요'); }, 900);
  }, 1500);
}
$('nContinue').onclick = () => { life.nightCont = true; $('night').classList.add('hide'); toast('밤길을 계속 달려요 · 체력이 빨리 닳아요'); };
$('nInn').onclick = () => sleep('inn'); $('nCamp').onclick = () => sleep('camp');
const stats = { sights: 0, zines: 0, printed: 0, sold: 0, pasars: 0, gifts: 0, exports: 0, visits: 0, bumpBy: {}, fmts: {}, browsed: 0, haggles: 0, barters: 0, snacks: 0, quizOk: 0, quizNg: 0, visited: new Set(), time: 0, odo: 0, maxS: 0, stops: 0, looks: 0, photos: 0, quick: 0, walkPhotos: 0, selfies: 0, autoT: 0, stillT: 0, moved: false, arrived: false, arriveT: 0, arriveShown: false, bumps: 0, meals: 0, inn: 0, camp: 0, cockpitT: 0, earned: 0, jobs: 0, talks: 0 };
let q3 = '', dbP = null;
const visitPct = () => Math.round([...stats.visited].reduce((t, k) => t + EDGES[k].L, 0) / ROAD_L * 100);
const fmtT = s => Math.floor(s / 60) + '분 ' + Math.floor(s % 60) + '초';
const knownWords = () => Object.values(LEX).filter(w => w.n >= 3).length;
function openLog(title) {
  $('logTitle').textContent = title || '테스트 기록';
  const items = [[fmtT(stats.time), '주행 시간'], [visitPct() + '%', `가 본 길 (전체 ${(ROAD_L / 1000).toFixed(1)}km)`], [stats.quizOk + ' / ' + (stats.quizOk + stats.quizNg), '낱말 맞히기'], [`${book.sights.size} / ${R.sights.length}`, '만난 풍경'], [`${book.foods.size} / ${Object.keys(R.foods).length}`, '맛본 음식'], [`${stats.zines}권 · ${stats.printed}부`, '만든 진 · 인쇄'], [stats.sold + '권', `파사르에서 판 진 (자리 ${stats.pasars}번)`], [stats.jobs + '개', '들어준 부탁'], [Math.round(trade.rep) + '', '명성(신뢰 합)'], [knownWords() + ' / ' + R.lexicon.length, '알아들은 낱말'], [`${stats.photos}장`, `사진 (셀카 ${stats.selfies})`], [money(stats.earned), '번 돈'], [stats.stops + '번', '스스로 멈춤'], [stats.time ? Math.round(stats.autoT / stats.time * 100) + '%' : '0%', '자동주행 비율']];
  $('stats').innerHTML = items.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  $('qa1').textContent = `→ 길 ${visitPct()}%를 달렸고, 풍경 ${book.sights.size}곳을 만났고, 진 ${stats.zines}권을 만들었어요`;
  $('qa2').textContent = (stats.stops + stats.looks) > 0 ? `→ 멈춤 ${stats.stops}번, 둘러보기 ${stats.looks}번` : '→ 아직 없어요';
  renderHistory(); $('log').classList.remove('hide');
}
function resultObj() { return { version: CFG.version, region: RID, gender: GENDER, at: new Date().toISOString(), timeSec: Math.round(stats.time), visitPct: visitPct(), sights: [...book.sights].join(','), foods: [...book.foods].join(','), overtakes: stats.over || 0, zines: stats.zines, printed: stats.printed, sold: stats.sold, pasars: stats.pasars, exports: stats.exports, zineGifts: stats.gifts, shopVisits: stats.visits, formats: JSON.stringify(stats.fmts), browsed: stats.browsed, haggles: stats.haggles, barters: stats.barters, snacks: stats.snacks, quality, events: [...seenEvents].join(','), bumpBy: JSON.stringify(stats.bumpBy), fps: Math.round(1000 / fpsMs), pixelRatio: +PR.toFixed(2), quizOk: stats.quizOk, quizNg: stats.quizNg, roadKm: +(ROAD_L / 1000).toFixed(2), odoKm: +(stats.odo / 1000).toFixed(2), stops: stats.stops, looks: stats.looks, photos: stats.photos, selfies: stats.selfies, jobs: stats.jobs, reputation: Math.round(trade.rep), wordsKnown: knownWords(), earned: Math.round(stats.earned), autoPct: stats.time ? Math.round(stats.autoT / stats.time * 100) : 0, bumps: stats.bumps, meals: stats.meals, inn: stats.inn, camp: stats.camp, cockpitSec: Math.round(stats.cockpitT), again: q3 || '', memo: $('memo').value.slice(0, 30000) }; }
function resultText() { const o = resultObj(); return `[0단계 v${o.version}] ${R.ko} · 운전자 ${o.gender === 'f' ? '여성' : '남성'}\n주행 ${fmtT(o.timeSec)} · 가 본 길 ${o.visitPct}% · 풍경 [${o.sights}] · 음식 [${o.foods}] · 진 ${o.zines}권 ${o.printed}부 인쇄 ${o.sold}권 판매 · 낱말 맞히기 ${o.quizOk}/${o.quizOk + o.quizNg} · 부탁 ${o.jobs} · 명성 ${o.reputation} · 낱말 ${o.wordsKnown}/${R.lexicon.length}\n사진 ${o.photos} (셀카 ${o.selfies}) · 멈춤 ${o.stops} · 둘러보기 ${o.looks} · 자동주행 ${o.autoPct}% · 부딪힘 ${o.bumps}\n다시 달리고 싶나요? ${o.again || '-'}\n메모: ${o.memo || '-'}`; }
function loadHist() { try { return JSON.parse(localStorage.getItem('saudagar-log') || '[]'); } catch (e) { return []; } }
function renderHistory() { const h = loadHist(), box = $('history'); box.textContent = ''; if (!h.length) return; const t = document.createElement('div'); t.textContent = '이 브라우저에 저장된 기록'; t.style.fontWeight = '700'; box.appendChild(t); h.slice(-6).reverse().forEach(e => { const d = document.createElement('div'); d.textContent = `${e.date} · ${e.region} · ${e.km}km · 다시? ${e.q3 || '-'} · ${e.memo || ''}`; box.appendChild(d); }); }

// ============================================================
// 21. 사진 (바로 찍기 · 내려서 찍기 · 삼각대 셀카)
// ============================================================
let wantShot = false, shotKind = 'quick', lastPhoto = null, lastPhotoMeta = null;
const walkerSt = { x: 0, z: 0, yaw: 0, moving: 0 };
let portrait = false, crouch = false, crK = 0;
function setPortrait(on) { portrait = on; document.body.classList.toggle('port', on); blip(700, 0.04, 0.04); if (!photo) toast(on ? '다음 사진은 세로로 찍어요 · R로 바꾸기' : '다음 사진은 가로로 찍어요'); }
function setCrouch(on) { crouch = on; $('sitB').classList.toggle('on', on); $('sitB').firstChild.textContent = on ? '일어서기' : '앉기'; }
function shoot() { if (!started || intro > 0) return; if (tripod) { if (!countdown) countdown = 5.0; return; } wantShot = true; shotKind = photo ? 'walk' : 'quick'; }
function syncFoot() { document.body.classList.toggle('foot', photo); const aim = photo && (!tpv || !!tripod) && !vista; document.body.classList.toggle('trip', !!tripod); document.body.classList.toggle('aim', aim); $('photoUI').classList.toggle('hide', !aim); $('hud').classList.toggle('hide', aim || hudHidden || !!cine || !!vista || !started); $('bPhoto').firstChild.textContent = photo ? '차에 타기' : '내리기'; $('bPhoto').classList.toggle('on', photo); $('bSnap').firstChild.textContent = photo ? '카메라' : '사진 찍기'; }
function setAim(on) { if (!photo) setPhoto(true); if (tripod && !on) setTripod(false); tpv = !on; if (on) { cam.wyaw = cam.yaw + cam.off; cam.wpitch = 0; cam.fov = +$('fov').value; } else { cam.yaw = cam.wyaw; cam.off = 0; cam.pitch = 0.2; } syncFoot(); }
let hintFoot = 0, vLift = 0;
function setPhoto(on) {
  if (on && !photo && !car.parked && !tween) { const q = roadQuery(car.x, car.z); if (q && Math.abs(q.lat) < q.hw + 0.3) { parkAt(null, () => setPhoto(true)); return; } if (Math.abs(car.v) > 3) { pending = () => setPhoto(true); return; } }
  photo = on; tpv = true; pose = 0; setCrouch(false); setTripod(false); walkTo = null;
  if (on) {
    if (auto) setAuto(false); car.v = 0; const [rx, rz] = rightOf(car.yaw);
    walkerSt.x = car.x + rx * 1.5 - Math.sin(car.yaw) * 0.3; walkerSt.z = car.z + rz * 1.5 - Math.cos(car.yaw) * 0.3; walkerSt.yaw = car.yaw;
    cam.wyaw = car.yaw + cam.off; cam.wpitch = 0; cam.fov = +$('fov').value;
    driver.root.visible = false; dog.root.visible = false; dogOut.root.visible = true; dogOut.root.position.set(car.x - rx * 1.4, groundH(car.x, car.z), car.z - rz * 1.4);
    cam.yaw = car.yaw + cam.off; cam.off = 0; cam.pitch = 0.2; if (!hintFoot) { hintFoot = 1; toast('걸어서 둘러봐요 · F로 카메라 들기 · Q로 다시 타기'); }
  } else { driver.root.visible = true; dog.root.visible = true; dogOut.root.visible = false; walker.root.visible = false; cam.fov = 50; cam.yaw = car.yaw; cam.off = 0; }
  syncFoot();
}
const TIMER = 9;
function setTripod(on) { // 세우는 순간부터 타이머. 시점은 내 뒤로 빠지고, 카메라가 보는 화면은 작은 창으로
  if (on && tpv) { cam.wyaw = cam.yaw + cam.off; cam.wpitch = -0.04; }
  tripod = on ? { x: walkerSt.x, y: groundH(walkerSt.x, walkerSt.z) + 1.5, z: walkerSt.z, yaw: cam.wyaw, pitch: clamp(cam.wpitch, -0.5, 0.6), fov: clamp(cam.fov, 30, 70), shots: 0 } : null; countdown = 0; $('count').classList.add('hide');
  tripodMesh.visible = !!tripod; if (tripod) { setCrouch(false); tripodMesh.position.set(tripod.x, tripod.y - 1.5, tripod.z); tripodMesh.rotation.y = tripod.yaw; const f = [Math.sin(tripod.yaw), Math.cos(tripod.yaw)]; walkerSt.x += f[1] * 0.55; walkerSt.z -= f[0] * 0.55; tpv = true; cam.yaw = tripod.yaw; cam.off = 0; cam.pitch = 0.16; pose = 0; countdown = TIMER; DG.mode = 'zoom'; DG.t = 0; DG.dur = 3.5; DG.a = 0; blip(880, 0.08, 0.06); toast(`찰칵까지 ${TIMER}초! W로 카메라 앞까지 뛰어가요`); }
  else if (!on && photo) { tpv = true; cam.off = 0; }
  syncFoot(); $('tripod').classList.toggle('on', !!tripod); $('tripod').firstChild.textContent = tripod ? '삼각대 걷기' : '삼각대 세우기';
  $('photoHint').textContent = tripod ? 'WASD로 화면 안에 들어가기 · 1~3 포즈 · 스페이스 앉기 · E나 오른쪽 클릭으로 다시 찍기 · G로 삼각대 걷기' : 'WASD 걷기 · 드래그로 구도 · 휠로 화각 · E·오른쪽 클릭 촬영 · 스페이스 앉기 · R 세로 · G 삼각대 · F 내리기';
}
function setAuto(on) { auto = on; $('bAuto').classList.toggle('on', on); $('autoTag').classList.toggle('hide', !on); if (on) { autoV = clamp(Math.round(Math.abs(car.v) * 3.6 / 10) * 10 || 50, 30, 90); toast(`자동주행 ${autoV}km/h · W/S로 속도, 핸들을 돌리면 꺼져요`); } }

// ============================================================
// ============================================================
// 16-2. 지도: 작은 지도(항상 보임)와 전체 지도(M)
// ============================================================
const mm = { big: false, span: 2850, cx: 90, cz: -20, relief: null };
function reliefMap() { // 지형 음영을 한 번만 그려 둠
  if (mm.relief) return mm.relief; const x0 = -2150, z0 = -1650, st = 12, W = 380, Hh = 290, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d'), im = g.createImageData(W, Hh), hs = new Float32Array(W * Hh), info = new Uint8Array(W * Hh);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const k = j * W + i; hs[k] = baseH(x0 + i * st, z0 + j * st); info[k] = SURF.water ? 1 : SURF.ash ? 2 : SURF.sand > 0.3 && x0 + i * st > 730 ? 3 : SURF.pale > 0.2 ? 4 : 0; }
  const C = [[203, 216, 170], [122, 178, 190], [176, 160, 142], [201, 184, 156], [236, 228, 200]];
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const k = j * W + i, a = hs[j * W + Math.max(0, i - 1)], b = hs[Math.max(0, j - 1) * W + i], sh = clamp(1 + ((hs[k] - a) + (hs[k] - b)) * 0.028, 0.66, 1.18), hi = clamp((hs[k] - 14) / 150, 0, 1), c = C[info[k]], q = k * 4; for (let n = 0; n < 3; n++) im.data[q + n] = clamp(lerp(c[n], [168, 156, 128][n], info[k] ? 0 : hi) * (info[k] === 1 ? 1 : sh), 0, 255); im.data[q + 3] = 255; }
  g.putImageData(im, 0, 0); return mm.relief = { cv, x0, z0, st };
}
function drawMap(cv, big) {
  const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, sc = big ? W / mm.span : 0.36, cx = big ? mm.cx : car.x, cz = big ? mm.cz : car.z, rot = big ? 0 : car.yaw, cy = Math.cos(rot), sy = Math.sin(rot), RM = reliefMap(), F = '"Noto Sans KR",sans-serif', u = big ? W / 900 : 1;
  const T = (x, z) => { const dx = (x - cx) * sc, dz = (z - cz) * sc; return big ? [dx, dz] : [-dx * cy + dz * sy, -(dx * sy + dz * cy)]; };
  g.save(); g.fillStyle = '#cbd8aa'; g.fillRect(0, 0, W, Hh); g.translate(W / 2, Hh / 2);
  { g.save(); if (!big) g.rotate(Math.PI + rot); g.imageSmoothingEnabled = true; g.drawImage(RM.cv, (RM.x0 - cx) * sc, (RM.z0 - cz) * sc, RM.cv.width * RM.st * sc, RM.cv.height * RM.st * sc); g.restore(); }
  g.lineCap = g.lineJoin = 'round';
  for (const pass of [0, 1]) for (const E of EDGES) { const st = SECS[E.road].style, seen = stats.visited.has(RG[E.a]); g.strokeStyle = pass ? (st === 'sand' ? '#efe0bd' : seen ? '#ffd86a' : '#ffffff') : '#6d6a5c'; g.lineWidth = pass ? Math.max(big ? 3.2 * u : 3.4, 5.6 * sc) : Math.max(big ? 5.6 * u : 5.6, 5.6 * sc + 2); g.beginPath(); for (let i = E.a; i <= E.b; i += 5) { const [a, b] = T(RX[i], RZ[i]); i === E.a ? g.moveTo(a, b) : g.lineTo(a, b); } const [a, b] = T(RX[E.b], RZ[E.b]); g.lineTo(a, b); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const text = (s, a, b, size, col, w = 700) => { g.font = `${w} ${size}px ${F}`; g.lineWidth = 3.5 * u; g.strokeStyle = 'rgba(255,253,244,.92)'; g.strokeText(s, a, b); g.fillStyle = col; g.fillText(s, a, b); };
  const dot = (x, z, s, bg, col, rr) => { const [a, b] = T(x, z); if (Math.abs(a) > W / 2 + 10 || Math.abs(b) > Hh / 2 + 10) return; g.fillStyle = bg; g.beginPath(); g.arc(a, b, rr, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = col; g.font = `900 ${rr * 1.35}px ${F}`; g.fillText(s, a, b + 0.5); };
  if (big) { for (const V of VOLC) { if (V.id === 'widodaren') continue; const [a, b] = T(V.x, V.z); g.fillStyle = V.ash ? '#7a5a4a' : '#6a7a58'; g.beginPath(); g.moveTo(a, b - 9 * u); g.lineTo(a + 9 * u, b + 6 * u); g.lineTo(a - 9 * u, b + 6 * u); g.fill(); if (V.ash !== 1) text(V.ko + (V.ash ? '' : '산'), a, b + 16 * u, 12 * u, '#4d5a40'); }
    for (const [s, x, z] of [['디엥 고원', -1200, -985], ['보로부두르', -470, -80], ['족자카르타', -150, 330], ['솔로 평원', 430, 180], ['브로모', 1150, 1010]]) { const [a, b] = T(x, z); text(s, a, b, 20 * u, '#1d2a2c', 900); } }
  for (const s of STATIONS) dot(s.x, s.z, 'G', '#d23a2a', '#fff', big ? 7 * u : 8);
  if (big) for (const L of LANDMARKS) { if (L.pasar) continue; const got = book.sights.has(L.id); dot(L.x, L.z, got ? '✓' : '', got ? '#2e7a5a' : '#1f6f86', '#fff', 6 * u); const [a, b] = T(L.x, L.z); if (mm.span < 1500 || ['prambanan'].includes(L.id)) text(L.ko, a, b - 14 * u, 12 * u, '#1f4f5c'); }
  for (const s of SHOPS) if (s.menu && (!big || mm.span < 1700)) dot(s.x, s.z, '', '#e07a3a', '#fff', big ? 4 * u : 4.5);
  for (const p of PASARS) dot(p.x, p.z, '장', '#a8322a', '#fff', big ? 9 * u : 9); for (const s of SHOPS) if (s.type === 'copy') dot(s.x, s.z, '복', '#2f6fa8', '#fff', big ? 7 * u : 7);
  for (const n of NPC) { const k = markFor(n); if (k === '!' || k === '✓') dot(n.x, n.z, k, k === '!' ? '#e8a33a' : '#2e9c6a', '#fff', big ? 8 * u : 8); }
  for (const a of trade.active) { const t = jobTarget(a); if (t && (t.place || markFor(t.who || {}) !== '✓')) dot(t.x, t.z, t.place ? '◎' : '★', '#7a3a8a', '#fff', big ? 8 * u : 8); }
  { const [a, b] = T(car.x, car.z); g.save(); g.translate(a, b); g.rotate(big ? Math.PI - car.yaw : 0); const s = big ? 1.25 * u : 1; g.scale(s, s); g.fillStyle = '#d23a2a'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.stroke(); g.fill(); g.restore(); if (photo) dot(walkerSt.x, walkerSt.z, '', '#1d2a2c', '#fff', 4 * u); }
  g.restore();
  if (!big) { g.fillStyle = '#d23a2a'; g.font = `900 14px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', W / 2 - Math.sin(car.yaw) * (W / 2 - 13), Hh / 2 + Math.cos(car.yaw) * (Hh / 2 - 13)); }
}
function drawMinimap() { if (mm.big) drawMap($('bigmap'), true); drawMap($('minimap'), false); }
function toggleMap() { mm.big = !mm.big; $('mapOv').classList.toggle('hide', !mm.big); if (mm.big) { const c = $('bigmap'); mm.span = Math.min(4200, Math.max(2950, 2250 * c.clientWidth / Math.max(1, c.clientHeight))); mm.cx = 110; mm.cz = -10; const k = Math.min(2, devicePixelRatio || 1); c.width = Math.round(c.clientWidth * k); c.height = Math.round(c.clientHeight * k); drawMap(c, true); } }
{ const c = $('bigmap'); let drag = null;
  c.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!drag) return; const k = mm.span / c.clientWidth; mm.cx -= (e.clientX - drag[0]) * k; mm.cz -= (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY]; });
  c.addEventListener('pointerup', () => { drag = null; });
  c.addEventListener('wheel', e => { e.preventDefault(); mm.span = clamp(mm.span * (1 + Math.sign(e.deltaY) * 0.15), 350, 4600); }, { passive: false });
  $('minimap').onclick = toggleMap; $('mapClose').onclick = toggleMap; $('mapIn').onclick = () => { mm.span = clamp(mm.span * 0.7, 350, 4600); }; $('mapOut').onclick = () => { mm.span = clamp(mm.span * 1.4, 350, 4600); }; $('mapMe').onclick = () => { mm.cx = car.x; mm.cz = car.z; mm.span = 900; }; }

// ============================================================
// 16-3. 여행 수첩 · 음식 · 풍경 감상
// ============================================================
const book = { sights: new Set(), foods: new Set() };
let shopping = null;
function openShop(S) {
  shopping = S; car.v = 0; const d = $('food');
  d.innerHTML = `<div class="card foodCard"><h2>${esc(S.t)}</h2><p class="sub">무엇을 먹어 볼까요? 이 집에서만 이 값이에요.</p><div class="menu">${S.menu.map(m => { const f = R.foods[m.id]; return `<button data-f="${m.id}" ${life.money < m.p ? 'disabled' : ''}>${dishSVG(m.id, 0, 104)}<b>${esc(f.ko)}</b><i>${esc(f.l)}</i><span>${money(m.p)}${book.foods.has(m.id) ? ' · 먹어 봤어요' : ''}</span></button>`; }).join('')}</div><div class="row"><button class="btn" id="foodClose">다음에 올게요</button></div></div>`;
  d.classList.remove('hide'); $('foodClose').onclick = closeFood; d.querySelectorAll('[data-f]').forEach(b => b.onclick = () => startEat(S, S.menu.find(m => m.id === b.dataset.f)));
}
// 풍경 감상: 카메라가 랜드마크 둘레를 천천히 돎. 아무 키나 누르면 끝
let cine = null; const _cs = V3(), CINE_T = 13;
const actor = () => photo ? walkerSt : car, sightDist = S => { const A = actor(); return Math.hypot(A.x - (S.at || S.g)[0], A.z - (S.at || S.g)[1]); };
function startCine(S) { if (auto) setAuto(false); car.v = 0; const isNew = !book.sights.has(S.id); cine = { S, t: 0, isNew }; book.sights.add(S.id); stats.sights = book.sights.size; $('hud').classList.add('hide'); $('cineUI').classList.remove('hide'); $('cineTxt').innerHTML = `<small>${esc(S.l)}</small><b>${esc(S.ko)}</b><span>${esc(S.say)}</span>`; stats.looks++; [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.4, 0.04), i * 260)); }
function endCine() { if (!cine) return; const c = cine; cine = null; setTimeout(syncFoot, 0); $('cineUI').classList.add('hide'); if (!hudHidden) $('hud').classList.remove('hide'); cam.yaw = car.yaw; if (c.isNew) toast(`수첩에 풍경을 남겼어요 · ${c.S.ko} (${book.sights.size}/${R.sights.length})`); }
function updateCine(dt) {
  const S = cine.S; cine.t += dt; const k = ease(Math.min(1, cine.t / CINE_T)), a = S.a + k * (S.span || 1.15), rd = S.rad * (1.12 - 0.16 * k), x = S.g[0] + Math.sin(a) * rd, z = S.g[1] + Math.cos(a) * rd; let y = Math.max(S.y - 4 + S.hgt * (0.75 + 0.4 * k), H(x, z) + 5);
  camera.position.lerp(_cs.set(x, y, z), cine.t < 0.1 ? 1 : 1 - Math.exp(-dt * 5)); camera.lookAt(S.g[0], S.y, S.g[1]); if (Math.abs(camera.fov - 46) > 0.1) { camera.fov = 46; camera.updateProjectionMatrix(); }
  if (cine.t > CINE_T + 1) endCine();
}
$('cineUI').onclick = endCine;
function openBook() {
  const f = Object.entries(R.foods), wk = Object.values(LEX).filter(w => w.n >= 3).length;
  $('bookBody').innerHTML = `<h2>여행 수첩</h2><h3>풍경 ${book.sights.size}/${R.sights.length}</h3><div class="stamps">${R.sights.map(s => book.sights.has(s.id) ? `<div class="got"><b>${esc(s.ko)}</b><span>${esc(s.say)}</span></div>` : '<div><b>?</b><span>아직 못 만난 풍경</span></div>').join('')}</div><h3>맛 ${book.foods.size}/${f.length}</h3><div class="tastes">${f.map(([id, d]) => book.foods.has(id) ? `<div class="got">${dishSVG(id, 0, 74)}<b>${esc(d.ko)}</b><span>${esc(d.at)}</span></div>` : `<div><i>?</i><b>${esc(d.at)}의 맛</b><span></span></div>`).join('')}</div><h3>말 ${wk}/${R.lexicon.length}</h3><p class="sub">세 번 들으면 알아들어요. 대화에서 밑줄 친 말을 눌러 맞혀도 돼요.</p><div class="wl">${R.lexicon.map(w0 => { const w = LEX[w0.id], kn = w.n >= 3; return `<div class="w"><b class="${/[\ua980-\ua9df]/.test(w.s) ? 'jv' : ''}">${w.n ? esc(w.s) : '…'}</b><i>${kn ? esc(w.ko) : w.n ? `들어 본 말 ${w.n}/3` : ''}</i></div>`; }).join('')}</div><div class="row"><button class="btn main" id="wordsClose">닫기</button></div>`;
  $('words').classList.remove('hide'); $('wordsClose').onclick = () => $('words').classList.add('hide');
}

// ============================================================
// 16-4. 눌러서 쓰는 말풍선: 사람 · 가게 · 주유소 · 숙소 · 풍경
// ============================================================
const BUB = []; let pending = null;
const bub = (o) => { const el = document.createElement('div'); el.className = 'bub hide ' + o.kind; $('bubs').appendChild(el); BUB.push({ el, key: '', ...o }); };
for (const n of NPC) bub({ kind: 'npc', n, x: n.x, z: n.z, y: H(n.x, n.z) + 2.35, far: 170, near: 24 });
for (const s of SHOPS) bub({ kind: s.menu ? 'eat' : 'good', s, x: s.x, z: s.z, y: H(s.x, s.z) + 2.6, far: s.menu || s.type === 'copy' ? 60 : 26, near: 15 });
for (const p of PASARS) bub({ kind: 'pasar', p, x: p.x, z: p.z, y: H(p.x, p.z) + 4.4, far: 130, near: 20 });
bub({ kind: 'car', x: 0, z: 0, y: 0, far: 7, near: 7 });
for (const s of STATIONS) bub({ kind: 'gas', x: s.x, z: s.z, y: H(s.x, s.z) + 5.8, far: 110, near: 20 });
for (const s of INNS) bub({ kind: 'inn', x: s.x, z: s.z, y: H(s.x, s.z) + 7, far: 45, near: 18 });
for (const S of R.sights) bub({ kind: 'sight', S, x: S.g[0], z: S.g[1], y: S.y + 6, far: S.r, near: S.r });
const act = (fn, b) => { if (auto) setAuto(false); goal = null; if (photo) { fn(); return; } if (b && !car.parked) parkAt(b, fn); else if (Math.abs(car.v) < 1) { car.v = 0; fn(); } else pending = fn; }; // 달리는 중에 누르면 천천히 멈춘 뒤 실행
function npcAct(n, k) { act(() => { if (k === 'talk') { openDialog(n); return; } openDialog(n, true); if (k === 'take') { const q = nextOffer(n); if (q) hearWords(q.say); } dialogAct(k); }, n); }
function fuelUp() { const need = 100 - life.fuel; if (need < 2) { toast('기름이 가득해요'); return; } const cost = Math.ceil(need * 0.6); if (life.money < cost) { const part = Math.max(0, life.money); life.fuel += part / 0.6; life.money = 0; toast('가진 돈만큼 넣었어요'); } else { life.money -= cost; life.fuel = 100; toast(`가득 넣었어요 · ${money(cost)}`); } blip(660); }
const short = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
function fillBubble(b, near) {
  let key, html;
  if (b.kind === 'npc') { const n = b.n, dn = canComplete(n), of = !dn && nextOffer(n), mk = markFor(n); if (!near && !mk) return false; key = near + mk + (dn ? dn.id : of ? of.id : '') + trade.cargo.length;
    html = near ? `<b>${esc(n.name)}</b>${dn ? `<p>${dn.type === 'photo' ? '사진을 찍어 왔군요!' : `${esc(GOODS[dn.good].ko)}, 여기까지 가져다줬군요!`}</p><button data-a="done">${dn.type === 'photo' ? '사진 보여 주기' : '건네기'}</button>` : of ? `<p>${esc(of.ko)}</p><button data-a="take" ${of.type === 'deliver' && trade.cargo.length >= 4 ? 'disabled' : ''}>${of.type === 'deliver' && trade.cargo.length >= 4 ? '짐칸이 가득해요' : '좋아요'}</button><button data-a="talk" class="sub">더 이야기하기</button>` : `<p>${esc(n.ko)}</p><button data-a="talk">이야기하기</button>`}` : `<span class="ic ${mk === '!' ? 'ask' : mk === '✓' ? 'ok' : ''}">${mk}</span>`; }
  else if (b.kind === 'eat') { key = near; html = near ? `<b>${esc(b.s.t)}</b><p>${b.s.menu.map(m => esc(R.foods[m.id].ko)).join(', ')}</p><button data-a="go">앉아서 먹기</button>` : `<span class="lb">${esc(b.s.t)}</span>`; }
  else if (b.kind === 'car') { key = 'c'; html = '<button data-a="go" class="see">차에 타기</button>'; }
  else if (b.kind === 'pasar') { const n = zines.reduce((t, z) => t + z.copies, 0); key = near + '' + n; html = near ? `<b>${esc(b.p.ko)}</b><p>${n ? `가방에 진 ${n}권이 있어요. 자리를 펴 볼까요?` : '직접 만든 진을 펼쳐 놓고 팔 수 있는 장터예요.'}</p><button data-a="go">${n ? '자리 펴기' : '둘러보기'}</button>` : `<span class="lb pas">${esc(b.p.ko)}</span>`; }
  else if (b.kind === 'good') { key = near; html = near ? `<b>${esc(b.s.t)}</b><button data-a="go">${b.s.type === 'copy' ? '진 인쇄하기' : '걸어가서 보기'}</button>` : `<span class="lb ${b.s.type === 'copy' ? 'cop' : ''}">${esc(b.s.t)}</span>`; }
  else if (b.kind === 'gas') { const c = Math.ceil((100 - life.fuel) * 0.6); key = near + '' + c; html = near ? `<b>주유소</b><button data-a="go">${c < 2 ? '기름이 가득해요' : `가득 넣기 · ${money(c)}`}</button>` : '<span class="lb gasl">주유소</span>'; }
  else if (b.kind === 'inn') { key = near; html = near ? `<b>숙소</b><button data-a="go">하룻밤 묵기 · ${money(CFG.innPrice)}</button>` : '<span class="lb">숙소</span>'; }
  else { const got = book.sights.has(b.S.id); key = near + '' + got; html = `<button data-a="go" class="see">${got ? '다시 보기' : '풍경 보기'} · ${esc(b.S.ko)}</button>`; }
  if (b.key !== key) { b.key = key; b.el.innerHTML = html; b.el.classList.toggle('near', !!near);
    const go = a => { if (b.kind === 'npc') npcAct(b.n, a); else if (b.kind === 'eat' || b.kind === 'good') act(() => visitShop(b.s), b); else if (b.kind === 'pasar') act(() => openPasar(b.p), b); else if (b.kind === 'car') setPhoto(false); else if (b.kind === 'gas') act(fuelUp, b); else if (b.kind === 'inn') act(() => { if (life.money < CFG.innPrice) toast('돈이 모자라요. 차박도 괜찮아요'); else sleep('inn'); }, b); else act(() => startCine(b.S)); };
    b.el.querySelectorAll('button').forEach(q => q.onclick = e => { e.stopPropagation(); go(q.dataset.a); }); b.el.onclick = () => { if (!b.el.classList.contains('near')) driveTo(b, b.kind === 'npc' ? b.n.name : b.kind === 'pasar' ? b.p.ko : b.kind === 'gas' ? '주유소' : b.kind === 'inn' ? '숙소' : b.s.t); }; }
  return true;
}
const _bp = V3(); let bubT = 0;
function updateBubbles(dt) {
  const off = splashT > 0.4 || (photo && !tpv) || tripod || vista || tween || walkTo || talking || cine || mm.big || !started || intro > 0 || overlayOpen() || hudHidden, W = innerWidth, Hh = innerHeight; bubT -= dt; const refill = bubT <= 0; if (refill) bubT = 0.15;
  let nearest = null, nd = 1e9; const A = actor(), nk = photo ? 0.6 : 1; { const cb = BUB[BUB.length - 1 - R.sights.length - INNS.length - STATIONS.length]; cb.x = car.x; cb.z = car.z; cb.y = car.y + 1.7; } if (!off) for (const b of BUB) { b.d = b.kind === 'sight' ? sightDist(b.S) : (b.kind === 'car' && !photo ? 1e6 : Math.hypot(b.x - A.x, b.z - A.z)); if (b.kind !== 'sight' && b.kind !== 'car' && b.d < b.near * nk && b.d - (b.kind === 'npc' ? 6 : 0) < nd) { nd = b.d - (b.kind === 'npc' ? 6 : 0); nearest = b; } }
  const placed = [], order = off ? [] : BUB.filter(b => b.d < b.far).sort((a, b) => (b === nearest) - (a === nearest) || a.d - b.d); let sg = 0;
  for (const b of BUB) b.show = false;
  for (const b of order) { if (b.kind === 'sight' && (sg || Math.abs(car.v) > 14)) continue;
    if (refill || !b.key) if (!fillBubble(b, b === nearest)) continue; if (!b.key) continue;
    if (b.kind === 'sight') { b.show = true; sg++; b.el.style.left = W / 2 + 'px'; b.el.style.top = '132px'; continue; } // 풍경은 위쪽 가운데 고정
    _bp.set(b.x, b.y, b.z).project(camera); if (_bp.z > 1 || Math.abs(_bp.x) > 1.05 || Math.abs(_bp.y) > 1.2) { if (b !== nearest) continue; _bp.x = clamp(_bp.z > 1 ? -_bp.x : _bp.x, -0.6, 0.6); _bp.y = 0.1; }
    let px = (_bp.x * 0.5 + 0.5) * W, py = (-_bp.y * 0.5 + 0.5) * Hh; const bw = b === nearest ? 150 : 46, bh = b === nearest ? 170 : 34; px = clamp(px, bw + 8, W - bw - 8); py = clamp(py, b === nearest ? 250 : 120, Hh - (b === nearest ? 210 : 90));
    if (px + bw > W - 225 && py - bh < 335) { if (b !== nearest) continue; px = W - 235 - bw; }
    if (b !== nearest && placed.some(([a, c, w, h]) => Math.abs(a - px) < w + bw && py > c - h - 6 && py - bh < c + 6)) continue; placed.push([px, py, bw, bh]); if (placed.length > 9) break;
    b.show = true; b.el.style.left = px.toFixed(0) + 'px'; b.el.style.top = py.toFixed(0) + 'px'; }
  for (const b of BUB) b.el.classList.toggle('hide', !b.show);
}
// ============================================================
// 29. 진 제본 방식: 종이 한 장을 어디서 자르고 접는지
//   칸(c,r), rot=거꾸로 인쇄. 쪽 번호 i: 0 앞표지 … n-1 뒤표지. B면은 책장 넘기듯 좌우로 뒤집은 모습
//   병풍류는 마주 보는 쪽이 1|2, 3|4 … 이고 표지는 종이 뒷면에 놓임
// ============================================================
const row = (r, ids, rot = 0) => ids.map((i, c) => i == null ? null : { i, c, r, rot }).filter(Boolean);
const FMT = {
  fold8: { ko: '한 장 접기 8쪽', sub: '칼선 하나로 접는 기본 진', n: 8, cols: 4, rows: 2, paper: 'A4 가로', mm: [297, 210], ar: 74.25 / 105, A: [[...row(1, [7, 0, 1, 2]), ...row(0, [6, 5, 4, 3], 1)]], B: [[]], cuts: [[1, 1, 3, 1]], c: 1, p: 1, kind: 'fold',
    how: ['가로로 한 번, 세로로 두 번 접어 여덟 칸을 만들어요', '펴서 가운데 두 칸 사이만 잘라요', '가로로 반 접고 양쪽 끝을 가운데로 밀어 모아요', '표지가 앞으로 오게 접으면 여덟 쪽이 돼요'], st: ['fold', 'cut', 'star', 'book'] },
  poster8: { ko: '포스터 진 8쪽', sub: '펼치면 뒷면이 한 장짜리 포스터', n: 8, cols: 4, rows: 2, paper: 'A4 가로', mm: [297, 210], ar: 74.25 / 105, A: [[...row(1, [7, 0, 1, 2]), ...row(0, [6, 5, 4, 3], 1)]], B: [[]], poster: 1, cuts: [[1, 1, 3, 1]], c: 1.5, p: 1.45, kind: 'fold', extra: '포스터',
    how: ['포스터가 바닥을 보게 놓고 여덟 칸으로 접어요', '펴서 가운데 두 칸 사이만 잘라요', '가로로 반 접고 양쪽 끝을 가운데로 밀어 모아요', '접으면 진, 활짝 펴면 포스터예요'], st: ['fold', 'cut', 'star', 'book'] },
  side: { ko: '긴 병풍 8쪽', sub: '한쪽 끝만 남기고 잘라 길게 펴는 책', n: 10, cols: 4, rows: 2, paper: 'A4 가로', mm: [297, 210], ar: 74.25 / 105, A: [[...row(1, [1, 2, 3, 4]), ...row(0, [8, 7, 6, 5], 1)]], B: [[{ i: 0, c: 3, r: 1, rot: 0 }, { i: 9, c: 3, r: 0, rot: 1 }]], cuts: [[0, 1, 3, 1]], c: 1.35, p: 1.3, kind: 'acc', leaf: [4],
    how: ['세로선을 따라 여덟 칸으로 접었다 펴요', '왼쪽 끝에서 세 칸을 잘라요. 오른쪽 한 칸은 남겨요', '윗줄을 뒤로 넘기고 병풍처럼 앞뒤로 접어요', '모으면 작은 책, 당기면 긴 병풍이 돼요'], st: ['fold', 'cut', 'acc', 'book'] },
  tee: { ko: 'T자 병풍 8쪽', sub: '양 끝에 날개가 달린 병풍', n: 10, cols: 4, rows: 2, paper: 'A4 가로', mm: [297, 210], ar: 74.25 / 105, A: [[...row(1, [3, 4, 5, 6]), ...row(0, [2, 1, 8, 7], 1)]], B: [[{ i: 0, c: 2, r: 0, rot: 1 }, { i: 9, c: 1, r: 0, rot: 1 }]], cuts: [[1, 1, 3, 1], [2, 0, 2, 1]], c: 1.35, p: 1.3, kind: 'acc', leaf: [2, 6],
    how: ['세로선을 따라 여덟 칸으로 접었다 펴요', '가운데 가로선 두 칸과 위쪽 세로선을 T자로 잘라요', '윗줄 두 날개를 뒤로 넘기고 앞뒤로 접어요', '양쪽 끝에서 날개가 펼쳐지는 책이 돼요'], st: ['fold', 'cut', 'acc', 'book'] },
  popup: { ko: '팝업 T자 8쪽', sub: '뒤에서 열면 가운데가 튀어나오는 책', n: 10, cols: 4, rows: 2, paper: 'A4 가로', mm: [297, 210], ar: 74.25 / 105, A: [[...row(1, [3, 4, 5, 6]), ...row(0, [2, 1, 8, 7], 1)]], B: [[{ i: 0, c: 2, r: 0, rot: 1 }, { i: 9, c: 1, r: 0, rot: 1 }, { i: 10, c: 1, r: 1, rot: 0, w: 2 }]], box: [1.6, 1.34, 2.4, 1.74], cuts: [[1, 1, 3, 1], [2, 0, 2, 1]], c: 1.6, p: 1.65, kind: 'acc', leaf: [2, 6], extra: '팝업 펼침면',
    how: ['세로선을 따라 여덟 칸으로 접었다 펴요', 'T자로 자르고, 가운데 작은 네모는 위아래만 잘라요', '윗줄 날개를 넘겨 접고, 네모를 뒤쪽으로 밀어내요', '뒤에서 가운데를 열면 네모가 튀어나와요'], st: ['fold', 'cut', 'acc', 'book'] },
  ox: { ko: '소 쟁기 접기 16쪽', sub: '소가 밭을 갈듯 지그재그로 이어지는 책', n: 18, cols: 4, rows: 4, paper: 'A4 세로', mm: [210, 297], ar: 52.5 / 74.25, A: [[...row(0, [1, 2, 3, 4]), ...row(1, [8, 7, 6, 5], 1), ...row(2, [9, 10, 11, 12]), ...row(3, [16, 15, 14, 13], 1)]], B: [[{ i: 0, c: 3, r: 0, rot: 0 }, { i: 17, c: 3, r: 3, rot: 1 }]], cuts: [[0, 1, 3, 1], [1, 2, 4, 2], [0, 3, 3, 3]], c: 1.5, p: 1.6, kind: 'acc', leaf: [4, 8, 12],
    how: ['가로세로로 접어 열여섯 칸을 만들어요', '왼쪽, 오른쪽, 왼쪽에서 번갈아 세 칸씩 잘라요', '첫 칸부터 길을 따라가며 앞뒤로 접어요', '종이 한 장이 열여섯 쪽 손바닥 책이 돼요'], st: ['fold', 'cut', 'acc', 'book'] },
  cut16: { ko: '잘라 겹친 16쪽', sub: '네 띠로 잘라 겹치는 가로 진', n: 16, cols: 2, rows: 4, paper: 'A4 세로 · 양면', mm: [210, 297], ar: 105 / 74.25, A: [[0, 1, 2, 3].flatMap(r => row(r, [15 - 2 * r, 2 * r]))], B: [[0, 1, 2, 3].flatMap(r => row(r, [1 + 2 * r, 14 - 2 * r]))], cuts: [[0, 1, 2, 1], [0, 2, 2, 2], [0, 3, 2, 3]], c: 1.7, p: 1.6, kind: 'nest',
    how: ['양면으로 인쇄하고 가로선 세 줄을 모두 잘라요', '표지 띠가 맨 아래에 오게 순서대로 겹쳐요', '가운데를 접어요', '등을 스테이플러로 찍으면 열여섯 쪽이에요'], st: ['cut', 'strips', 'nest', 'staple', 'book'] },
  saddle: { ko: '중철 16쪽', sub: '네 장을 겹쳐 등을 철심으로 찍은 진', n: 16, cols: 2, rows: 1, paper: 'A4 가로 네 장 · 양면', mm: [297, 210], ar: 148.5 / 210, A: [0, 1, 2, 3].map(k => row(0, [15 - 2 * k, 2 * k])), B: [0, 1, 2, 3].map(k => row(0, [1 + 2 * k, 14 - 2 * k])), cuts: [], c: 2.8, p: 2.5, kind: 'nest',
    how: ['네 장을 양면으로 인쇄해요', '표지가 맨 아래에 오게 순서대로 겹쳐요', '가운데를 접어요', '등에 철심 두 개를 찍어요'], st: ['strips', 'nest', 'staple', 'book'] },
  loop: { ko: '고리 중철 16쪽', sub: '철심이 고리로 튀어나와 바인더에 모으는 진', n: 16, cols: 2, rows: 1, paper: 'A4 가로 네 장 · 양면', mm: [297, 210], ar: 148.5 / 210, A: [0, 1, 2, 3].map(k => row(0, [15 - 2 * k, 2 * k])), B: [0, 1, 2, 3].map(k => row(0, [1 + 2 * k, 14 - 2 * k])), cuts: [], c: 3.1, p: 2.8, kind: 'nest', loop: 1,
    how: ['네 장을 양면으로 인쇄해요', '표지가 맨 아래에 오게 순서대로 겹쳐요', '가운데를 접어요', '고리 모양 철심 두 개를 찍어요. 바인더에 걸 수 있어요'], st: ['strips', 'nest', 'staple', 'book'] }
};
const fmtOf = z => FMT[z.fmt] || FMT.fold8, slots = f => f.n + (f.extra ? 1 : 0);
const spreadsOf = f => { const o = [[f.n - 1, 0]]; for (let i = 1; i < f.n - 1; i += 2) o.push([i, i + 1]); return o; };
// ============================================================
// 30. 저장: 사진까지 이 브라우저에 (IndexedDB, 막혀 있으면 이번 여행만)
// ============================================================
const kv = (() => {
  let dbp = null; const open = () => dbp || (dbp = new Promise((ok, no) => { try { const q = indexedDB.open('saudagar', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); } catch (e) { no(e); } }));
  const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { get: k => run('readonly', s => s.get(k)), set: (k, v) => run('readwrite', s => s.put(v, k)), del: k => run('readwrite', s => s.delete(k)), keys: () => run('readonly', s => s.getAllKeys()) };
})();
const photos = [], zines = [], owned = new Set(['polos']), wishBook = new Set(), seenEvents = new Set();
let saveOK = true, saveT = 25, resumed = false;
function snapshot() {
  return { v: 6, gender: GENDER, dog: DOGT, dogName: DOGNAME, at: Date.now(), hour, car: { x: car.x, z: car.z, yaw: car.yaw, edge: car.edge, s: car.s }, life: { ...life }, cargo: trade.cargo, active: trade.active, done: [...trade.done], rep: trade.rep, npc: NPC.map(n => [n.id, n.trust, n.gotZine || 0]), lex: Object.values(LEX).map(w => [w.id, w.n]), sights: [...book.sights], foods: [...book.foods], owned: [...owned], wish: [...wishBook], events: [...seenEvents], zines, photoIds: photos.map(p => p.id), stats: { ...stats, visited: [...stats.visited] }, sold: PASARS.map(p => [p.id, p.sold || {}]) };
}
async function saveGame(show) { if (!started) return false; try { await kv.set('save', snapshot()); if (!resumed) { resumed = true; try { history.replaceState(null, '', '#java-' + GENDER + '-c-' + dogHash(DOGT, DOGNAME)); } catch (e) { } } if (show) toast('여행을 저장했어요'); saveOK = true; return true; } catch (e) { if (show || saveOK) toast('이 브라우저에는 저장할 수 없어요. 창을 닫으면 이번 여행이 사라져요'); saveOK = false; return false; } }
async function loadGame() {
  let S; try { S = await kv.get('save'); } catch (e) { return false; } if (!S || S.v !== 6) return false;
  hour = S.hour; Object.assign(life, S.life); trade.cargo.push(...S.cargo); trade.active.push(...S.active); S.done.forEach(d => trade.done.add(d)); trade.rep = S.rep; for (const [id, t, g] of S.npc) if (NPCI[id]) { NPCI[id].trust = t; NPCI[id].gotZine = g; } for (const [id, n] of S.lex) if (LEX[id]) LEX[id].n = n;
  S.sights.forEach(x => book.sights.add(x)); S.foods.forEach(x => book.foods.add(x)); S.owned.forEach(x => owned.add(x)); S.wish.forEach(x => wishBook.add(x)); S.events.forEach(x => seenEvents.add(x)); zines.push(...S.zines.map(z => ({ fmt: 'fold8', span: {}, ...z }))); { const v = S.stats.visited; Object.assign(stats, { ...stats, ...S.stats }); stats.visited = new Set(v); } for (const [id, m] of S.sold) { const p = PASARS.find(q => q.id === id); if (p) p.sold = m; }
  for (const id of S.photoIds) { try { const p = await kv.get('ph:' + id); if (p) photos.push(p); } catch (e) { } }
  car.x = S.car.x; car.z = S.car.z; car.yaw = S.car.yaw; car.edge = S.car.edge; car.s = S.car.s; car.y = groundH(car.x, car.z); resumed = true; return true;
}
async function wipeSave() { try { const ks = await kv.keys(); for (const k of ks) await kv.del(k); } catch (e) { } }
addEventListener('pagehide', () => { if (started) saveGame(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && started) saveGame(); });
$('mSave').onclick = () => saveGame(true); $('mExit').onclick = async () => { $('mExit').disabled = true; const ok = await saveGame(false); if (!ok && !$('mExit').dataset.sure) { $('mExit').dataset.sure = 1; $('mExit').disabled = false; $('mExit').textContent = '저장하지 않고 나가기'; return; } started = false; try { sessionStorage.setItem('bye', '1'); } catch (e) { } location.hash = ''; location.reload(); };
const openMenu = () => { $('menu').classList.remove('hide'); }; $('bMenu').onclick = openMenu; $('mBack').onclick = () => $('menu').classList.add('hide'); $('mSet').onclick = () => { $('menu').classList.add('hide'); syncSeg(); $('settings').classList.remove('hide'); }; $('mLog').onclick = () => { $('menu').classList.add('hide'); openLog(); }; $('mCred').onclick = openCredits;

// ============================================================
// 31. 사진: 무엇이 담겼는지 읽고 사진첩에 넣기
// ============================================================
for (const k in R.tagKo) R.tagKo[k] = dn(R.tagKo[k]); const TAG = R.tagKo, _pp = V3();
const inFrame = (x, y, z, m = 0.9) => { _pp.set(x, y, z).project(camera); return _pp.z < 1 && Math.abs(_pp.x) < m * (portrait ? Math.min(1, 0.75 / camera.aspect) : 1) && Math.abs(_pp.y) < m; };
const camD = (x, z) => Math.hypot(x - camera.position.x, z - camera.position.z);
function readScene() {
  const t = new Set(), h = ((hour % 24) + 24) % 24, SD = { arjuna: 95, telaga: 190, sikidang: 120, borobudur: 210, tugu: 90, kraton: 150, prambanan: 190, poten: 130, bromo: 520, lawu: 620, sindoro: 620 };
  for (const S of R.sights) { const d = SD[S.id]; if (d && camD(S.g[0], S.g[1]) < d && inFrame(S.g[0], S.y, S.g[1])) t.add(S.id); }
  for (const V of VOLC) if (camD(V.x, V.z) < 900 && inFrame(V.x, (V.ash ? CALD.floor : 14) + V.h * 0.8, V.z)) { t.add('volcano'); if (['merapi', 'sindoro', 'lawu'].includes(V.id)) t.add(V.id); } if (camD(1230, 1750) < 1700 && inFrame(1230, 330, 1750)) { t.add('semeru'); t.add('volcano'); }
  for (const x of ['arjuna', 'borobudur', 'prambanan', 'poten']) if (t.has(x)) t.add('temple'); if (t.has('telaga')) t.add('lake'); if (t.has('bromo') || t.has('sikidang')) t.add('smoke');
  const q = roadQuery(camera.position.x, camera.position.z), rd = q && SECS[q.sec]; if (rd && rd.fields === 1) t.add('rice'); if (rd && rd.style === 'malioboro') t.add('street'); if (q && RB[q.i]) t.add('bridge'); if (zoneAt(camera.position.x, camera.position.z) === 'bromo' && Math.hypot(camera.position.x - CALD.g[0], camera.position.z - CALD.g[1]) < 320) t.add('sand');
  let n = 0; for (const w of villagers) if (w.p.root.visible && camD(w.x, w.z) < 24 && inFrame(w.x, w.p.root.position.y + 1.2, w.z)) n++; for (const w of NPC) if (camD(w.x, w.z) < 24 && inFrame(w.x, w.person.root.position.y + 1.2, w.z)) n += 2; if (n > 1) t.add('people');
  const dg = photo ? dogOut.root.position : car3d.position; if (car3d.visible && camD(dg.x, dg.z) < 13 && inFrame(dg.x, dg.y + 0.6, dg.z)) t.add('dog'); if (photo && (tripod || tpv) && inFrame(walkerSt.x, groundH(walkerSt.x, walkerSt.z) + 1.2, walkerSt.z)) t.add('selfie');
  for (const v of traffic) if (v.e >= 0 && camD(v.x, v.z) < 32 && inFrame(v.x, v.g.position.y + 1, v.z)) { if (v.kind === 'becak' || v.kind === 'jeep') t.add(v.kind); if (v.kind === 'andong' || v.kind === 'horserider') t.add('horse'); } for (const p of PROPT) if (camD(p.x, p.z) < 36 && inFrame(p.x, p.y + 1, p.z)) t.add(p.t);
  for (const p of PASARS) if (camD(p.x, p.z) < 34 && inFrame(p.x, H(p.x, p.z) + 1.5, p.z)) t.add('market'); for (const s of SHOPS) if (camD(s.x, s.z) < 13 && inFrame(s.x, H(s.x, s.z) + 1, s.z)) t.add('shop'); if (sitting) t.add('food');
  for (const e of EV) if (e.on && e.spots().some(([x, y, z]) => camD(x, z) < e.d && inFrame(x, y, z))) { t.add(e.id); if (!seenEvents.has(e.id)) { seenEvents.add(e.id); setTimeout(() => toast(`우연한 장면을 담았어요 · ${e.ko}`), 700); } }
  if (h >= 4.8 && h < 7.6) t.add('dawn'); else if (h >= 16.6 && h < 18.9) t.add('dusk'); else if (h >= 18.9 || h < 4.8) t.add('night'); if (fogNow > 0.25 || wxIdx === 1) t.add('fog'); if (wxBlend.rain > 0.35) t.add('rain'); return [...t];
}
const tagLine = (tags, n = 3) => { const rank = x => ['balloon', 'kite', 'goat', 'dance', 'rainbow'].includes(x) ? 0 : R.sights.some(s => s.id === x) ? 1 : ['volcano', 'temple', 'smoke', 'lake', 'sand'].includes(x) ? 3 : 2; return tags.slice().sort((a, b) => rank(a) - rank(b)).slice(0, n).map(x => TAG[x] || x).join(', '); };
function capture() {
let url; try { const c = document.createElement('canvas'), sw = portrait ? Math.min(canvas.width, canvas.height * 0.75) : canvas.width, w = Math.min(portrait ? 760 : 960, sw); c.width = Math.round(w); c.height = Math.round(w * canvas.height / sw); c.getContext('2d').drawImage(canvas, (canvas.width - sw) / 2, 0, sw, canvas.height, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', 0.84); } catch (e) { toast('사진을 남기지 못했어요'); return; }
  const px = camera.position.x, pz = camera.position.z, tags = readScene(), zone = zoneAt(px, pz), q = roadQuery(px, pz), meta = { region: RID, zone, km: +(stats.odo / 1000).toFixed(2), road: q ? SECS[q.sec].ko : '', x: Math.round(px), z: Math.round(pz), time: clockStr(), weather: wxBlend.ko, kind: shotKind, selfie: tags.includes('selfie') };
  lastPhotoMeta = meta; stats.photos++; if (meta.selfie) stats.selfies++; photoCheck(meta);
  const p = { id: Date.now().toString(36) + Math.floor(Math.random() * 99), url, tags, meta }; photos.push(p); kv.set('ph:' + p.id, p).catch(() => { }); if (photos.length > 160) { const o = photos.find(x => !zines.some(z => z.pages.includes(x.id))); if (o) delPhoto(o.id); }
  const s = $('snap'); s.classList.toggle('pt', portrait); s.innerHTML = `<img src="${url}" alt=""><span>${esc(tagLine(tags) || meta.road)}</span>`; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
  const f = $('flash'); f.style.transition = 'none'; f.style.opacity = '0.8'; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = '0'; }); blip(1800, 0.03, 0.06); blip(900, 0.05, 0.05);
  if (photos.length === 6 && !zines.length) setTimeout(() => toast('사진이 여섯 장 모였어요. 오른쪽 아래에서 진을 만들어 볼까요?'), 2600);
}
function delPhoto(id) { const i = photos.findIndex(p => p.id === id); if (i >= 0) { photos.splice(i, 1); kv.del('ph:' + id).catch(() => { }); } }
const PH = id => photos.find(p => p.id === id), ZKO = { dieng: '디엥 고원', kedu: '보로부두르', yogya: '족자카르타', solo: '프람바난', lawu: '라우산 들녘', bromo: '브로모' };
function openAlbum() {
  const g = {}; for (const p of photos.slice().reverse()) (g[p.meta.zone] = g[p.meta.zone] || []).push(p);
  $('album').innerHTML = `<div class="card wide"><div class="hd"><h2>사진첩</h2><button class="btn main" id="abZine">이 사진들로 진 만들기</button><button class="btn" id="abClose">닫기</button></div>${photos.length ? Object.entries(g).map(([z, L]) => `<h3>${esc(ZKO[z] || z)} · ${L.length}장</h3><div class="thumbs">${L.map(p => `<button data-p="${p.id}"><img src="${p.url}" alt="${esc(tagLine(p.tags))}"><span>${esc(tagLine(p.tags, 2) || p.meta.road)}</span></button>`).join('')}</div>`).join('') : '<p class="sub">아직 찍은 사진이 없어요. 마음에 드는 풍경 앞에서 F를 눌러 보세요.</p>'}</div>`;
  $('album').classList.remove('hide'); $('abClose').onclick = () => $('album').classList.add('hide'); $('abZine').onclick = () => { $('album').classList.add('hide'); openMaker(); };
  $('album').querySelectorAll('[data-p]').forEach(b => b.onclick = () => bigPhoto(b.dataset.p));
}
function bigPhoto(id) { const p = PH(id); lastPhoto = { url: p.url, meta: p.meta, id }; $('bigImg').src = p.url; $('bigMeta').textContent = `${p.meta.road} · ${p.meta.time} · ${p.meta.weather} · ${tagLine(p.tags, 6)}`; $('bigDel').classList.toggle('hide', zines.some(z => z.pages.includes(id))); $('bigPhoto').classList.remove('hide'); }
$('bigDel').onclick = () => { delPhoto(lastPhoto.id); $('bigPhoto').classList.add('hide'); openAlbum(); }; $('bAlbum').onclick = openAlbum;

// ============================================================
// 32. 진: 앞표지 · 속 여섯 쪽 · 뒤표지. 한 장을 접어 만드는 8쪽
// ============================================================
const INKS = { mono: { ko: '흑백 복사', cost: 2, price: 7 }, riso: { ko: '두 색 리소', cost: 4, price: 11 }, color: { ko: '컬러 인쇄', cost: 6, price: 15 } }, IMG = new Map(), INKC = new Map();
const getImg = id => new Promise(ok => { const p = PH(id); if (!p) { ok(null); return; } if (IMG.has(id)) { ok(IMG.get(id)); return; } const im = new Image(); im.onload = () => { IMG.set(id, im); ok(im); }; im.onerror = () => ok(null); im.src = p.url; });
function inked(id, im, ink) { // 사진을 잉크 색으로 바꿈
  if (ink === 'color') return im; const k = id + ink; if (INKC.has(k)) return INKC.get(k); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, r = mulberry32(7);
  for (let i = 0; i < a.length; i += 4) { let l = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255; l = clamp((l - 0.5) * 1.25 + 0.55 + (r() - 0.5) * 0.09, 0, 1); if (ink === 'mono') { a[i] = 26 + l * 222; a[i + 1] = 25 + l * 220; a[i + 2] = 27 + l * 212; } else { const warm = clamp((a[i] - a[i + 2]) / 140 + 0.45, 0, 1), dk = (1 - l) ** 1.15, pk = clamp(warm * (0.95 - l * 0.55) + (r() - 0.5) * 0.08, 0, 1); a[i] = 250 * (1 - dk * 0.88) - pk * 4; a[i + 1] = 245 * (1 - dk * 0.6) * (1 - pk * 0.58); a[i + 2] = 232 * (1 - dk * 0.28) * (1 - pk * 0.42); } }
  g.putImageData(d, 0, 0); if (INKC.size > 40) INKC.delete(INKC.keys().next().value); INKC.set(k, c); return c;
}
function coverPattern(g, kind, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const fill = c => { g.fillStyle = c; g.fillRect(x, y, w, h); }, u = w / 12;
  if (kind === 'batik') { fill('#22345c'); g.strokeStyle = '#d9b06a'; g.lineCap = 'round'; for (let k = -14; k < 26; k++) { g.lineWidth = u * 0.2; g.beginPath(); for (let t = 0; t <= 26; t++) { const px = x + k * u * 1.5 + t * u * 0.75, py = y + t * u * 0.82, o = Math.sin(t * 1.55) * u * 0.33; t ? g.lineTo(px + o, py - o) : g.moveTo(px + o, py - o); } g.stroke(); g.fillStyle = '#f2e2bc'; for (let t = 0; t < 26; t += 2) { g.beginPath(); g.arc(x + (k + 0.5) * u * 1.5 + t * u * 0.75, y + t * u * 0.82, u * 0.13, 0, 7); g.fill(); } } }
  else if (kind === 'lurik') { fill('#7a2f2a'); const C = ['#23304e', '#d9a441', '#efe2c4', '#23304e', '#3f6a54'], r = mulberry32(5); let px = x; while (px < x + w) { const ww = u * (0.1 + r() * 0.42); g.fillStyle = C[Math.floor(r() * 5)]; g.fillRect(px, y, ww, h); px += ww + u * (0.08 + r() * 0.36); } g.globalAlpha = 0.12; g.fillStyle = '#000'; for (let k = 0; k < h; k += u * 0.13) g.fillRect(x, y + k, w, u * 0.05); }
  else if (kind === 'anyam') { fill('#c49a58'); for (let j = 0; j < 40; j++) for (let i = 0; i < 26; i++) { const v = (i + j) % 2; g.fillStyle = v ? '#dcb878' : '#a87c3e'; g.fillRect(x + i * u * 0.5, y + j * u * 0.5, u * 0.45, u * 0.45); g.fillStyle = 'rgba(80,50,20,.25)'; for (let k = 0; k < 3; k++) v ? g.fillRect(x + i * u * 0.5, y + (j + k * 0.32 + 0.1) * u * 0.5, u * 0.45, 1) : g.fillRect(x + (i + k * 0.32 + 0.1) * u * 0.5, y + j * u * 0.5, 1, u * 0.45); } }
  else if (kind === 'bunga') { fill('#f7efe2'); const r = mulberry32(9); for (let k = 0; k < 130; k++) { g.save(); g.translate(x + r() * w, y + r() * h); g.rotate(r() * 7); g.fillStyle = ['#d9385e', '#ee8ba6', '#f2c94c', '#b8d08a'][Math.floor(r() * 4)]; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(0, 0, u * (0.3 + r() * 0.3), u * 0.17, 0, 0, 7); g.fill(); g.restore(); } }
  else if (kind === 'emas') { fill('#1c1512'); g.strokeStyle = '#d6a43a'; g.lineWidth = u * 0.07; for (let j = 0; j < 18; j++) for (let i = 0; i < 13; i++) { const px = x + (i + (j % 2) / 2) * u, py = y + j * u * 0.95; g.beginPath(); g.arc(px, py, u * 0.44, 0, 7); g.stroke(); g.beginPath(); g.arc(px, py, u * 0.2, 0, 7); g.stroke(); g.fillStyle = '#e9c25c'; g.fillRect(px - u * 0.05, py - u * 0.05, u * 0.1, u * 0.1); } }
  else { fill(kind === 'kraft' ? '#c39a6a' : '#f6f0e2'); const r = mulberry32(3); g.globalAlpha = 0.2; for (let k = 0; k < 500; k++) { g.fillStyle = r() < 0.5 ? '#fff' : '#7a5530'; g.fillRect(x + r() * w, y + r() * h, 1 + r() * u * 0.3, 1); } }
  g.restore();
}
const ZF = '"Noto Sans KR",sans-serif', cropDraw = (g, im, x, y, w, h) => { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); };
function wrapText(g, s, x, y, mw, lh, max = 3) { const L = []; let line = ''; for (const wd of s.split(/(?<= )/)) { if (g.measureText(line + wd.trimEnd()).width <= mw) { line += wd; continue; } if (line) L.push(line); line = ''; for (const ch of wd) { if (line && g.measureText(line + ch).width > mw) { L.push(line); line = ''; } line += ch; } } if (line) L.push(line); const n = Math.min(max, L.length); for (let k = 0; k < n; k++) g.fillText(L[k].trimEnd(), x, y + k * lh); return n; }
// 한 쪽 그리기. 쪽 비율이 세로든 가로든 같은 규칙
async function drawPage(g, z, i, x, y, w, h) {
  const f = fmtOf(z), n = f.n, id = z.pages[i], land = w > h, u = land ? h * 0.9 : w, cap = (z.caps[i] || '').trim(), im = id ? await getImg(id) : null, dark = ['batik', 'emas', 'lurik'].includes(z.cover), busy = dark || z.cover === 'anyam' || z.cover === 'bunga'; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const ink = '#1d2a2c', dash = (a, b, c, d) => { if (mk !== z || PRN) { g.fillStyle = z.ink === 'riso' ? 'rgba(240,86,110,.5)' : z.ink === 'color' ? 'rgba(31,111,134,.4)' : 'rgba(29,42,44,.28)'; const q = u * 0.075; for (let yy = b + q / 2; yy < b + d; yy += q) for (let xx = a + q / 2; xx < a + c; xx += q) { g.beginPath(); g.arc(xx, yy, q * (0.06 + 0.2 * (yy - b) / d), 0, 7); g.fill(); } return; } g.strokeStyle = 'rgba(130,118,92,.55)'; g.lineWidth = Math.max(1, u * 0.006); g.setLineDash([u * 0.03, u * 0.022]); g.strokeRect(a, b, c, d); g.setLineDash([]); };
  if (i === 0) { coverPattern(g, z.cover, x, y, w, h); const m = u * 0.09, pw = land ? w * 0.56 - m : w - m * 2, ph2 = land ? h - m * 2 : h * 0.6; if (im) { g.fillStyle = '#fbf6ea'; g.fillRect(x + m * 0.7, y + m * 0.7, pw + m * 0.6, ph2 + m * 0.6); cropDraw(g, inked(id, im, z.ink), x + m, y + m, pw, ph2); } else dash(x + m, y + m, pw, ph2);
    const tx = land ? x + w * 0.6 : x + m * 0.7, ty = land ? y + h * 0.3 : y + h * 0.72, tw = land ? w * 0.36 : w - m * 1.4, th = land ? h * 0.46 : h * 0.22; if (busy) { g.fillStyle = '#fbf6ea'; g.fillRect(tx, ty, tw, th); } g.fillStyle = ink; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const fs = u * (z.title.length > 9 ? 0.09 : 0.115) * (land ? 0.74 : 1), pd = m * 0.5; g.font = `900 ${fs}px ${ZF}`; wrapText(g, z.title, tx + pd, ty + fs * 1.15, tw - pd * 2, fs * 1.15, land ? 3 : 2); g.font = `500 ${u * 0.042}px ${ZF}`; g.fillText(z.place, tx + pd, ty + th - u * 0.03, tw - pd * 2); }
  else if (i === n - 1) { coverPattern(g, z.cover, x, y, w, h); const bw = Math.min(w * 0.76, h * 0.9), bh = h * (land ? 0.56 : 0.42), bx = x + (w - bw) / 2, by = y + (h - bh) / 2; g.fillStyle = '#fbf6ea'; g.fillRect(bx, by, bw, bh); g.fillStyle = ink; g.textAlign = 'center'; g.font = `900 ${u * 0.06}px ${ZF}`; g.fillText(z.title, x + w / 2, by + bh * 0.24, bw * 0.9); g.font = `400 ${u * 0.04}px ${ZF}`; [z.place, `${INKS[z.ink].ko} · ${f.ko}`, `Saudagar 진 ${String(z.no).padStart(2, '0')}호`, '소장각'].forEach((t, k) => g.fillText(t, x + w / 2, by + bh * (0.44 + k * 0.155), bw * 0.9)); }
  else if (i >= n) { if (im) cropDraw(g, inked(id, im, z.ink), x, y, w, h); else { g.fillStyle = '#faf5e9'; g.fillRect(x, y, w, h); dash(x + u * 0.05, y + u * 0.05, w - u * 0.1, h - u * 0.1); } if (f.poster) { g.fillStyle = '#fbf6ea'; g.font = `900 ${h * 0.085}px ${ZF}`; g.textAlign = 'left'; const tw = Math.min(w * 0.8, g.measureText(z.title || ' ').width); if (z.title) { g.fillRect(x + w * 0.04, y + h * 0.83, tw + h * 0.06, h * 0.12); g.fillStyle = ink; g.fillText(z.title, x + w * 0.04 + h * 0.03, y + h * 0.918, w * 0.8); } } }
  else { const L = i % 2 ? i : i - 1, span = z.span?.[L] && z.pages[L]; g.fillStyle = '#faf5e9'; g.fillRect(x, y, w, h);
    if (span) { const sm = await getImg(z.pages[L]); if (sm) { const q = inked(z.pages[L], sm, z.ink), k = Math.max(w * 2 / q.width, h / q.height), sw = w * 2 / k, sh = h / k, sx = (q.width - sw) / 2 + (i === L ? 0 : sw / 2); g.drawImage(q, sx, (q.height - sh) / 2, sw / 2, sh, x, y, w, h); } const c2 = (z.caps[i] || '').trim(); if (c2) { g.font = `700 ${u * 0.058}px ${ZF}`; g.textAlign = 'left'; const tw = Math.min(w * 0.82, g.measureText(c2).width); g.fillStyle = '#fbf6ea'; g.fillRect(x + u * 0.06, y + h - u * 0.17, tw + u * 0.07, u * 0.11); g.fillStyle = ink; g.fillText(c2, x + u * 0.095, y + h - u * 0.095, w * 0.82); } }
    else if (!im && cap) { g.fillStyle = z.ink === 'riso' ? '#f0566e' : z.ink === 'color' ? '#1f6f86' : ink; g.font = `900 ${u * 0.095}px ${ZF}`; g.textAlign = 'left'; wrapText(g, cap, x + u * 0.1, y + h * 0.36, w - u * 0.2, u * 0.13, land ? 3 : 5); }
    else { const full = i % 3 === 0 && !cap, m = full ? 0 : u * 0.075, hh = full ? h : cap ? h * (land ? 0.76 : 0.72) : h * 0.88; if (im) cropDraw(g, inked(id, im, z.ink), x + m, y + (full ? 0 : m), w - m * 2, hh - (full ? 0 : m)); else dash(x + u * 0.08, y + u * 0.08, w - u * 0.16, h * 0.7); if (cap) { g.fillStyle = ink; g.textAlign = 'left'; g.font = `700 ${u * 0.063}px ${ZF}`; wrapText(g, cap, x + u * 0.085, y + hh + u * 0.1, w - u * 0.17, u * 0.088, land ? 1 : 2); }
      if (!full) { g.font = `500 ${u * 0.036}px ${ZF}`; g.fillStyle = '#7a735f'; g.textAlign = i % 2 ? 'left' : 'right'; g.fillText(String(f.kind === 'acc' ? i : i + 1), i % 2 ? x + u * 0.085 : x + w - u * 0.085, y + h - u * 0.05); } } }
  g.restore();
}
const pageSize = (z, i, w) => { const f = fmtOf(z); return i >= f.n ? [w * 2, Math.round(f.poster ? w * 2 * f.mm[1] / f.mm[0] : w / f.ar)] : [w, Math.round(w / f.ar)]; };
async function pageCanvas(z, i, w = 300) { const c = document.createElement('canvas'), [a, b] = pageSize(z, i, w); c.width = Math.round(a); c.height = b; await drawPage(c.getContext('2d'), z, i, 0, 0, c.width, c.height); return c; }
const zineTags = z => { const m = {}; for (const id of z.pages) { const p = id && PH(id); if (p) for (const t of p.tags) m[t] = (m[t] || 0) + 1; } return m; };
let mk = null, mkSel = 0, PRN = 0;
const newZine = () => ({ id: 'z' + Date.now().toString(36), no: zines.length + 1, fmt: lastFmt, title: '', place: '', cover: 'polos', ink: 'mono', pages: Array(slots(FMT[lastFmt])).fill(null), caps: Array(slots(FMT[lastFmt])).fill(''), span: {}, copies: 0, printed: 0, sold: 0, tags: {} });
let lastFmt = 'fold8';
const zPlace = z => { const s = new Set(z.pages.map(id => id && PH(id)).filter(Boolean).map(p => ZKO[p.meta.zone])); return [...s].slice(0, 3).join(' – ') || '자바'; };
function titleIdeas(z) { const T = Object.entries(zineTags(z)).sort((a, b) => b[1] - a[1]).map(a => a[0]), w = Object.values(LEX).filter(q => q.n >= 3 && !/[\ua980-\ua9df]/.test(q.s)).map(q => q.s), o = []; const t0 = T.find(t => ['volcano', 'temple', 'dusk', 'night', 'dawn', 'fog', 'dog', 'street', 'sand', 'lake', 'rice'].includes(t)); if (t0) o.push({ volcano: '산은 숨 쉬고', temple: '돌이 된 시간', dusk: '해가 낮아질 때', night: '불 켜진 거리', dawn: '이른 길', fog: '안개 속으로', dog: dn('멍멍이와 나'), street: '걷는 도시', sand: '모래로 된 바다', lake: '색이 변하는 물', rice: '초록 사이로' }[t0]); if (w.length) o.push(w[(z.no * 3) % w.length]); if (w.length > 2) o.push(w[(z.no * 5 + 1) % w.length]); o.push('천천히, 자바', '작은 책들의 길'); return [...new Set(o)].slice(0, 4); }
const isOpen = (z, i) => !z.pages[i] && !(z.caps[i] || '').trim() && !(i % 2 === 0 && i > 0 && i < fmtOf(z).n - 1 && z.span?.[i - 1]);
function autoFill(z) { // 표지와 포스터 먼저, 그다음 펼침면마다 한 장씩, 남으면 나머지 쪽
  const f = fmtOf(z), ord = [0]; if (f.extra) ord.push(f.n); for (let i = 1; i < f.n - 1; i += 2) ord.push((i >> 1) % 2 ? i + 1 : i); for (let i = 1; i < f.n - 1; i++) if (!ord.includes(i)) ord.push(i);
  const used = new Set(z.pages.filter(Boolean)), pool = photos.filter(p => !used.has(p.id)), cnt = {}; for (const i of ord) { if (!isOpen(z, i)) continue; let best = null, bs = -1e9; for (const p of pool) { let s = Math.random() * 0.6; for (const t of p.tags) s += 1 / (1 + (cnt[t] || 0) * 2); if ((i === 0 || i === f.n) && p.tags.some(t => R.sights.some(q => q.id === t))) s += 1.5; if (zines.some(q => q !== z && q.pages.includes(p.id))) s -= 2; if (s > bs) { bs = s; best = p; } } if (!best) break; z.pages[i] = best.id; pool.splice(pool.indexOf(best), 1); for (const t of best.tags) cnt[t] = (cnt[t] || 0) + 1; }
  const L = Object.values(LEX).filter(w => w.n >= 3).map(w => w.s); let k = 0; for (let i = 1; i < f.n - 1; i++) if (isOpen(z, i)) { const mate = i % 2 ? i + 1 : i - 1, p = PH(z.pages[mate]); if (p) z.caps[i] = k++ % 3 === 2 && L.length ? L[k % L.length] : p.meta.time + ', ' + p.meta.road; }
}
function setFmt(z, key) { // 형식을 바꿔도 사진과 글은 순서대로 옮겨 담음
  const a = fmtOf(z), b = FMT[key]; if (a === b) return; const inner = []; for (let i = 1; i < a.n - 1; i++) if (z.pages[i] || (z.caps[i] || '').trim()) inner.push([z.pages[i], z.caps[i]]); const ex = z.pages[a.n], pg = Array(slots(b)).fill(null), cp = Array(slots(b)).fill(''); pg[0] = z.pages[0]; cp[0] = z.caps[0]; inner.slice(0, b.n - 2).forEach(([p, c], i) => { pg[i + 1] = p; cp[i + 1] = c; }); if (b.extra && ex) pg[b.n] = ex; z.fmt = lastFmt = key; z.pages = pg; z.caps = cp; z.span = {}; if (inner.length > b.n - 2) toast('쪽이 줄어서 뒤쪽 사진은 사진 목록으로 돌아갔어요');
}
function swapPg(z, a, b) { const f = fmtOf(z); if (a === b || a === f.n - 1 || b === f.n - 1 || a < 0 || b < 0) return; [z.pages[a], z.pages[b]] = [z.pages[b], z.pages[a]]; if (a > 0 && b > 0 && a < f.n && b < f.n) [z.caps[a], z.caps[b]] = [z.caps[b], z.caps[a]]; for (const k in z.span) if (!z.pages[k]) delete z.span[k]; }
function fmtIcon(k, w = 84) { const f = FMT[k], W = f.cols * 10 * Math.max(0.7, Math.min(1.5, f.ar / 0.7)), Hh = f.rows * 14 * (f.rows > 2 ? 0.72 : 1), sx = W / f.cols, sy = Hh / f.rows; let s = ''; for (let i = 1; i < f.cols; i++) s += `<path d="M${i * sx} 0V${Hh}"/>`; for (let i = 1; i < f.rows; i++) s += `<path d="M0 ${i * sy}H${W}"/>`; const cut = f.cuts.map(([a, b, c, d]) => `<path d="M${a * sx} ${b * sy}L${c * sx} ${d * sy}"/>`).join('') + (f.box ? [f.box[1], f.box[3]].map(y => `<path d="M${f.box[0] * sx} ${y * sy}H${f.box[2] * sx}"/>`).join('') : ''), st = f.kind === 'nest' && !f.cuts.length ? [0.28, 0.72].map(y => f.loop ? `<circle cx="${W / 2}" cy="${Hh * y}" r="2.6" fill="none" stroke="#c8402a" stroke-width="1.8"/>` : `<path d="M${W / 2} ${Hh * y - 3}V${Hh * y + 3}" stroke="#c8402a" stroke-width="2.4"/>`).join('') : ''; return `<svg viewBox="-3 -3 ${W + 6} ${Hh + 6}" aria-hidden="true">${f.A.length > 1 ? `<rect x="2.500" y="2.500" width="${W}" height="${Hh}" fill="#e6dcc4" stroke="#8a7f66" stroke-width=".8"/>` : ''}<rect width="${W}" height="${Hh}" fill="#fffdf6" stroke="#1d2a2c" stroke-width="1.2"/><g stroke="#9a8f76" stroke-width=".8" stroke-dasharray="2 1.6">${s}</g><g stroke="#c8402a" stroke-width="2.2">${cut}</g>${st}</svg>`; }
function openMaker(z) {
  mk = z || zines.find(q => !q.printed) || newZine(); mk.span = mk.span || {}; mk.fmt = mk.fmt || 'fold8'; const f0 = fmtOf(mk); while (mk.pages.length < slots(f0)) { mk.pages.push(null); mk.caps.push(''); } mkSel = Math.max(0, mk.pages.findIndex((p, i) => !p && i !== f0.n - 1)); if (auto) setAuto(false); car.v = 0;
  $('maker').innerHTML = `<div class="mkTop"><h2>진 만들기</h2><input id="mkTitle" maxlength="18" placeholder="제목" aria-label="진 제목"><div class="ideas" id="mkIdeas"></div><button class="btn" id="mkAuto">알아서 놓기</button><button class="btn" id="mkRead">넘겨 보기</button><button class="btn main" id="mkDone">책상에 두기</button></div>
  <div class="fmts" id="mkFmt" role="group" aria-label="제본 방식">${Object.entries(FMT).map(([k, f]) => `<button data-k="${k}" title="${esc(f.sub)}">${fmtIcon(k)}<b>${f.ko}</b><span>${f.sub}</span></button>`).join('')}</div>
  <div class="mkMain"><div><p class="mkTip" id="mkTip"></p><div class="spreads" id="mkPages"></div></div><div class="mkSide"><div class="mkAct" id="mkAct"></div><div class="mkCap hide" id="mkCapBox"><label for="mkCap">이 쪽에 적을 말</label><input id="mkCap" maxlength="34" placeholder="사진 없이 글만 있어도 돼요"><div class="ideas" id="mkCapIdeas"></div></div><label>사진 <span class="sub" id="mkCnt"></span></label><div class="pick" id="mkPick"></div><details><summary>표지 종이 <b id="mkCovN"></b></summary><div class="covs" id="mkCov"></div></details><details><summary>잉크 <b id="mkInkN"></b></summary><div class="seg" id="mkInk">${Object.entries(INKS).map(([k, v]) => `<button data-k="${k}">${v.ko}</button>`).join('')}</div></details></div></div>`;
  $('maker').classList.remove('hide'); const T = $('mkTitle'); T.value = mk.title; T.oninput = () => { mk.title = T.value; const f = fmtOf(mk); [0, f.n - 1, f.n].forEach(mkPage); }; $('mkCap').oninput = () => { mk.caps[mkSel] = $('mkCap').value; mkPage(mkSel); mkCount(); };
  $('mkAuto').onclick = () => { if (!photos.length) { toast('먼저 사진을 찍어 주세요'); return; } autoFill(mk); if (!mk.title) { mk.title = titleIdeas(mk)[0]; T.value = mk.title; } mkDraw(); blip(660); }; $('mkRead').onclick = () => openReader(mk); $('mkDone').onclick = closeMaker;
  $('mkFmt').querySelectorAll('button').forEach(b => b.onclick = () => { setFmt(mk, b.dataset.k); mkSel = 0; blip(480, 0.05, 0.05); mkLayout(); });
  $('mkCov').innerHTML = Object.entries(R.covers).map(([k, ko]) => `<button data-k="${k}" ${owned.has(k) ? '' : 'disabled'} title="${esc(ko)}"><canvas width="60" height="72"></canvas><span>${owned.has(k) ? esc(ko) : '가게에서 찾기'}</span></button>`).join(''); $('mkCov').querySelectorAll('button').forEach(b => { const c = b.querySelector('canvas'); coverPattern(c.getContext('2d'), b.dataset.k, 0, 0, 60, 72); b.onclick = () => { mk.cover = b.dataset.k; mkDraw(); }; }); $('mkInk').querySelectorAll('button').forEach(b => b.onclick = () => { mk.ink = b.dataset.k; mkDraw(); });
  $('mkPick').innerHTML = photos.slice().reverse().map(p => `<button data-p="${p.id}" draggable="true"><img src="${p.url}" alt="${esc(tagLine(p.tags))}" draggable="false"><span>${esc(tagLine(p.tags, 2) || p.meta.road)}</span></button>`).join('') || '<p class="sub">아직 사진이 없어요. 여행하며 F나 오른쪽 클릭으로 찍어 보세요.</p>'; $('mkPick').querySelectorAll('[data-p]').forEach(b => { b.ondragstart = e => e.dataTransfer.setData('text/plain', 'ph:' + b.dataset.p); b.onclick = () => { const id = b.dataset.p, at = mk.pages.indexOf(id); if (at >= 0) { mk.pages[at] = null; delete mk.span[at]; mkSel = at; } else { if (mkSel === fmtOf(mk).n - 1) mkSel = 0; mk.pages[mkSel] = id; nextOpen(); } blip(520, 0.05, 0.05); mkDraw(); }; });
  mkLayout();
}
const nextOpen = () => { const f = fmtOf(mk), N = slots(f); for (let k = 1; k <= N; k++) { const i = (mkSel + k) % N; if (i !== f.n - 1 && isOpen(mk, i)) { mkSel = i; return; } } };
function mkLayout() {
  const f = fmtOf(mk), W = f.ar > 1 ? 260 : 222, nm = i => i === 0 ? '앞표지' : i === f.n - 1 ? '뒤표지' : i === f.n ? f.extra : (f.kind === 'acc' ? i : i + 1) + '쪽', pg = i => { const [a, b] = pageSize(mk, i, W); return `<button class="pg ${i === f.n ? 'wide' : ''}" data-i="${i}" draggable="${i !== f.n - 1}" ${i === f.n - 1 ? 'disabled' : ''} aria-label="${nm(i)}"><canvas width="${Math.round(a)}" height="${b}"></canvas></button>`; };
  $('mkTip').innerHTML = `<b>${f.ko}</b> · ${f.paper} · ${f.sub}`; $('mkPages').classList.toggle('land', f.ar > 1);
  $('mkPages').innerHTML = spreadsOf(f).map(sp => `<div class="spread">${sp.map(pg).join('')}<span>${sp[1] === 0 ? '뒤표지 · 앞표지' : `${nm(sp[0])} · ${nm(sp[1])}`}</span></div>`).join('') + (f.extra ? `<div class="spread">${pg(f.n)}<span>${f.extra}</span></div>` : '');
  $('mkPages').querySelectorAll('.pg').forEach(b => { const i = +b.dataset.i; b.onclick = () => { mkSel = i; mkSide(); }; b.ondblclick = () => { mk.pages[i] = null; delete mk.span[i]; mkDraw(); }; b.ondragstart = e => e.dataTransfer.setData('text/plain', 'pg:' + i); b.ondragover = e => { e.preventDefault(); b.classList.add('over'); }; b.ondragleave = () => b.classList.remove('over'); b.ondrop = e => { e.preventDefault(); b.classList.remove('over'); const [k, v] = e.dataTransfer.getData('text/plain').split(/:(.*)/); if (k === 'pg') swapPg(mk, +v, i); else if (k === 'ph' && PH(v)) { const at = mk.pages.indexOf(v); if (at >= 0) mk.pages[at] = null; mk.pages[i] = v; } mkSel = i; blip(560, 0.05, 0.05); mkDraw(); }; });
  mkDraw();
}
async function mkPage(i) { const c = $('mkPages')?.querySelector(`[data-i="${i}"] canvas`); if (!c || !mk) return; mk.place = zPlace(mk); const off = document.createElement('canvas'); off.width = c.width; off.height = c.height; await drawPage(off.getContext('2d'), mk, i, 0, 0, c.width, c.height); c.getContext('2d').drawImage(off, 0, 0); }
const need = z => { const f = fmtOf(z), inner = f.n - 2; let n = 0; for (let i = 1; i < f.n - 1; i++) if (!isOpen(z, i)) n++; return { cover: !z.pages[0], extra: f.extra && !z.pages[f.n], left: Math.max(0, Math.ceil(inner * 0.6) - n) }; }, ready = z => { const q = need(z); return !q.cover && !q.extra && !q.left; }, needTxt = z => { const q = need(z), o = []; if (q.cover) o.push('표지 사진'); if (q.extra) o.push(fmtOf(z).extra + ' 사진'); if (q.left) o.push(`속 ${q.left}쪽`); return o.length ? o.join(', ') + '이 더 필요해요' : '인쇄할 수 있어요'; };
const mkCount = () => { $('mkCnt').textContent = needTxt(mk); };
function mkSide() {
  const f = fmtOf(mk); $('mkPages').querySelectorAll('.pg').forEach(b => b.classList.toggle('on', +b.dataset.i === mkSel)); $('mkFmt').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === mk.fmt)); const inner = mkSel > 0 && mkSel < f.n - 1, L0 = mkSel % 2 ? mkSel : mkSel - 1; $('mkCapBox').classList.toggle('hide', !inner);
  $('mkAct').innerHTML = `<button data-a="prev" ${mkSel > 1 && inner || mkSel === 1 ? '' : 'disabled'}>← 앞 쪽과 바꾸기</button><button data-a="next" ${mkSel < f.n - 2 ? '' : 'disabled'}>뒤 쪽과 바꾸기 →</button><button data-a="span" class="${mk.span[L0] ? 'on' : ''}" ${inner && (mk.pages[L0] || mk.pages[L0 + 1]) ? '' : 'disabled'}>두 쪽 가득 펼치기</button><button data-a="del" ${mk.pages[mkSel] || mk.caps[mkSel] ? '' : 'disabled'}>비우기</button>`; $('mkAct').querySelectorAll('button').forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'prev') { swapPg(mk, mkSel, mkSel - 1); mkSel--; } else if (a === 'next') { swapPg(mk, mkSel, mkSel + 1); mkSel++; } else if (a === 'span') { if (mk.span[L0]) delete mk.span[L0]; else { if (!mk.pages[L0]) swapPg(mk, L0, L0 + 1); else mk.pages[L0 + 1] = null; mk.span[L0] = 1; } } else { mk.pages[mkSel] = null; mk.caps[mkSel] = ''; delete mk.span[mkSel]; } mkDraw(); });
  if (inner) { $('mkCap').value = mk.caps[mkSel] || ''; const p = PH(mk.pages[mkSel]) || PH(mk.pages[mkSel % 2 ? mkSel + 1 : mkSel - 1]), L = Object.values(LEX).filter(w => w.n >= 3).map(w => w.s), id = p ? [`${p.meta.time}, ${p.meta.road}`, tagLine(p.tags, 2), ...L.slice(mkSel % 3, mkSel % 3 + 2)] : L.slice(0, 3); $('mkCapIdeas').innerHTML = id.filter(Boolean).map(t => `<button>${esc(t)}</button>`).join(''); $('mkCapIdeas').querySelectorAll('button').forEach(b => b.onclick = () => { mk.caps[mkSel] = b.textContent; mkDraw(); }); }
  $('mkIdeas').innerHTML = titleIdeas(mk).map(t => `<button>${esc(t)}</button>`).join(''); $('mkIdeas').querySelectorAll('button').forEach(b => b.onclick = () => { mk.title = $('mkTitle').value = b.textContent; [0, f.n - 1, f.n].forEach(mkPage); }); $('mkCov').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === mk.cover)); $('mkInk').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === mk.ink)); $('mkCovN').textContent = R.covers[mk.cover]; $('mkInkN').textContent = INKS[mk.ink].ko; $('mkPick').querySelectorAll('[data-p]').forEach(b => { const i = mk.pages.indexOf(b.dataset.p); b.classList.toggle('used', i >= 0); b.dataset.n = i === 0 ? '표지' : i === f.n ? f.extra : i > 0 ? (f.kind === 'acc' ? i : i + 1) : ''; }); mkCount();
}
function mkDraw() { mkSide(); for (let i = 0; i < slots(fmtOf(mk)); i++) mkPage(i); }
function closeMaker() { const z = mk; $('maker').classList.add('hide'); if (!z) return; mk = null; if (!z.pages.some(Boolean)) return; if (!z.title) z.title = titleIdeas(z)[0]; z.place = zPlace(z); z.tags = zineTags(z); if (!zines.includes(z)) { zines.push(z); stats.zines++; } zkey = null; saveGame(); toast(ready(z) ? '원고가 완성됐어요. 복사집(Fotokopi)에서 인쇄해요' : '원고를 책상에 두었어요. ' + needTxt(z)); }

// --- 인쇄판: 종이 한 면 ---
async function sheetSide(z, k, side, W = 1754) { const f = fmtOf(z), S = (side ? f.B : f.A)[k] || [], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = Math.round(W * f.mm[1] / f.mm[0]); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const cw = c.width / f.cols, ch = c.height / f.rows;
  if (side && f.poster) { await drawPage(g, z, f.n, 0, 0, c.width, c.height); return c; }
  for (const q of S) { const w = cw * (q.w || 1); if (q.rot) { const pc = document.createElement('canvas'); pc.width = Math.ceil(w); pc.height = Math.ceil(ch); await drawPage(pc.getContext('2d'), z, q.i, 0, 0, pc.width, pc.height); g.save(); g.translate(q.c * cw + w / 2, q.r * ch + ch / 2); g.rotate(Math.PI); g.drawImage(pc, -w / 2, -ch / 2, w, ch); g.restore(); } else await drawPage(g, z, q.i, q.c * cw, q.r * ch, w, ch); }
  if (!side) guides(g, f, c.width, c.height, W / 1754); return c; }
function guides(g, f, W, Hh, k = 1, only) { const cw = W / f.cols, ch = Hh / f.rows, seg = (a, b, c, d) => { g.beginPath(); g.moveTo(a * cw, b * ch); g.lineTo(c * cw, d * ch); g.stroke(); }; if (only !== 'cut') { g.strokeStyle = 'rgba(110,110,110,.6)'; g.lineWidth = 1.6 * k; g.setLineDash([7 * k, 9 * k]); for (let i = 1; i < f.cols; i++) seg(i, 0, i, f.rows); for (let i = 1; i < f.rows; i++) seg(0, i, f.cols, i); if (f.box) { seg(f.box[0], f.box[1], f.box[0], f.box[3]); seg(f.box[2], f.box[1], f.box[2], f.box[3]); } g.setLineDash([]); } if (only !== 'fold') { g.strokeStyle = 'rgba(208,54,34,.95)'; g.lineWidth = 2.6 * k; for (const q of f.cuts) seg(...q); if (f.box) { seg(f.box[0], f.box[1], f.box[2], f.box[1]); seg(f.box[0], f.box[3], f.box[2], f.box[3]); } } }
function howCanvas(z) { // 접는 법 안내 장
  const f = fmtOf(z), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1240; c.height = 1754; g.fillStyle = '#f2c445'; g.fillRect(0, 0, 1240, 1754); g.fillStyle = '#1d2a2c'; g.font = `900 64px ${ZF}`; g.fillText(`${f.ko} 만들기`, 90, 150); g.font = `500 30px ${ZF}`; g.fillText(`${f.paper} · 실제 크기(100%)로 인쇄${f.B.some(b => b.length) || f.poster ? ` · 양면, ${f.mm[0] > f.mm[1] ? '짧은' : '긴'} 쪽으로 넘기기` : ' · 한 면'}`, 90, 208);
  const s = Math.min(505 / f.mm[0], 420 / f.mm[1]), W = f.mm[0] * s, Hh = f.mm[1] * s; f.A[0] && [f.A[0], f.B[0]].forEach((S, k) => { if (!S || (k && !S.length && !f.poster)) return; g.save(); g.translate(90 + k * (W + 60), 290); g.fillStyle = '#fff'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#1d2a2c'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (k && f.poster) { g.font = `900 44px ${ZF}`; g.fillText('포스터', W / 2, Hh / 2); } for (const q of S) { g.save(); g.translate((q.c + (q.w || 1) / 2) * W / f.cols, (q.r + 0.5) * Hh / f.rows); if (q.rot) g.rotate(Math.PI); g.font = `900 ${q.i === 0 || q.i >= f.n - 1 ? 24 : 40}px ${ZF}`; g.fillText(q.i === 0 ? '앞표지' : q.i === f.n - 1 ? '뒤표지' : q.i === f.n ? '팝업' : String(f.kind === 'acc' ? q.i : q.i + 1), 0, 0); g.restore(); } if (!k) guides(g, f, W, Hh, 1.3); g.strokeStyle = '#1d2a2c'; g.lineWidth = 3; g.strokeRect(0, 0, W, Hh); g.textBaseline = 'alphabetic'; g.font = `700 26px ${ZF}`; g.fillText(k ? '뒷면' : f.A.length > 1 ? '첫 장 앞면' : '앞면', W / 2, Hh + 42); g.restore(); });
  let y = 290 + Hh + 140; f.how.forEach((t, i) => { g.fillStyle = '#1d2a2c'; g.beginPath(); g.arc(122, y - 12, 32, 0, 7); g.fill(); g.fillStyle = '#f2c445'; g.textAlign = 'center'; g.font = `900 34px ${ZF}`; g.fillText(String(i + 1), 122, y); g.textAlign = 'left'; g.fillStyle = '#1d2a2c'; g.font = `700 36px ${ZF}`; y += wrapText(g, t, 184, y, 950, 50, 3) * 50 + 46; }); g.font = `500 26px ${ZF}`; g.fillText('회색 점선은 접는 선, 빨간 선은 자르는 선', 90, y + 20); g.fillText('Saudagar: Borderless Pasar · 소장각', 90, 1680); return c; }
// JPEG 여러 장을 담는 작은 PDF
async function makePDF(pages) { const enc = new TextEncoder(), parts = [], off = []; let len = 0; const put = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; }; put('%PDF-1.4\n'); const obj = (n, h, body) => { off[n] = len; put(`${n} 0 obj\n${h}`); if (body) { put('\nstream\n'); put(body); put('\nendstream'); } put('\nendobj\n'); }, N = pages.length, mm = 72 / 25.4; obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`); for (let i = 0; i < N; i++) { const p = pages[i], a = 3 + i * 3, W = (p.mm[0] * mm).toFixed(2), Hh = (p.mm[1] * mm).toFixed(2), ct = enc.encode(`q ${W} 0 0 ${Hh} 0 0 cm /I Do Q`); obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${Hh}]/Resources<</XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>`); obj(a + 1, `<</Length ${ct.length}>>`, ct); obj(a + 2, `<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>`, p.jpg); } const x = len, M = 3 + N * 3; put(`xref\n0 ${M}\n0000000000 65535 f \n`); for (let i = 1; i < M; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n'); put(`trailer\n<</Size ${M}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' }); }
async function zinePDF(z, W) { PRN = 1; try { return await zinePDF0(z, W); } finally { PRN = 0; } }
async function zinePDF0(z, W) { const f = fmtOf(z), out = [], add = async (c, mm) => { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88)); out.push({ jpg: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height, mm }); c.width = c.height = 1; }; const w = W || (f.mm[0] > f.mm[1] ? 2900 : 2050); for (let k = 0; k < f.A.length; k++) { await add(await sheetSide(z, k, 0, w), f.mm); if ((f.B[k] && f.B[k].length) || f.poster) await add(await sheetSide(z, k, 1, w), f.mm); } await add(howCanvas(z), [210, 297]); return makePDF(out); }
async function saveFile(name, blob) { let dl = null; try { dl = await window.claude?.use?.('downloads'); } catch (e) { } if (dl) { await dl.save({ filename: name, data: blob }); return; } if (window.claude?.use) throw 0; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
async function exportSheet(z) { const M0 = $('rdMsg'), f = fmtOf(z); M0.textContent = '인쇄 파일을 만드는 중이에요…'; $('rdSave').disabled = true; try { await saveFile(`saudagar-zine-${String(z.no).padStart(2, '0')}-${z.fmt}.pdf`, await zinePDF(z)); M0.textContent = `${f.paper}로 실제 크기 인쇄해요. 마지막 장에 접는 법이 있어요.`; stats.exports++; } catch (e) { M0.textContent = '파일을 저장하지 못했어요. 이 화면에서는 저장이 막혀 있을 수 있어요.'; } const b = $('rdSave'); if (b) b.disabled = false; }

// --- 넘겨 보기 · 펼쳐 보기 · 인쇄판 보기 ---
let rd = null; async function openReader(z, at = 0, onEnd) {
  const f = fmtOf(z), V = [['book', '책으로 보기'], ...(f.kind === 'acc' ? [['open', '병풍처럼 펴기']] : []), ...(f.poster ? [['open', '포스터 펴기']] : []), ...(f.box ? [['pop', '팝업 열기']] : []), ['sheet', '인쇄판 보기']]; rd = { z, i: at, v: f.kind === 'acc' ? 'open' : 'book', s: 0 }; const d = $('reader'); d.innerHTML = `<div class="seg rv">${V.map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div><div class="bk"><canvas id="rdC"></canvas></div><div class="row"><button class="btn" id="rdP">이전</button><button class="btn" id="rdN">다음</button><button class="btn" id="rdSave">집에서 만드는 인쇄 PDF</button><button class="btn main" id="rdX">덮기</button></div><p class="sub" id="rdMsg"></p>`; d.classList.remove('hide'); z.place = zPlace(z) || z.place; const sp = [[null, 0], ...spreadsOf(f).slice(1), [f.n - 1, null]], sheets = f.A.flatMap((_, k) => [[k, 0], ...((f.B[k] && f.B[k].length) || f.poster ? [[k, 1]] : [])]);
  const show = async () => { const my = rd, C = $('rdC'), pw = f.ar > 1 ? 560 : 444, ph = Math.round(pw / f.ar); d.querySelectorAll('.rv button').forEach(b => b.classList.toggle('on', b.dataset.v === rd.v)); let off = document.createElement('canvas'), g = off.getContext('2d'), a = 0, b = 0;
    if (rd.v === 'book') { a = rd.i; b = sp.length - 1; off.width = pw * 2; off.height = ph + 10; const s = sp[rd.i]; for (let k = 0; k < 2; k++) if (s[k] != null) { await drawPage(g, z, s[k], k * pw, 0, pw, ph); } if (s[0] != null && s[1] != null) { const q = g.createLinearGradient(pw - 46, 0, pw + 46, 0); q.addColorStop(0, 'rgba(60,40,20,0)'); q.addColorStop(0.5, 'rgba(60,40,20,.34)'); q.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = q; g.fillRect(pw - 46, 0, 92, ph); } if (f.kind === 'nest') staplesOn(g, f, s[0] == null ? pw : s[1] == null ? pw : (s[0] === f.n / 2 - 1 ? pw : -99), ph); }
    else if (rd.v === 'sheet') { a = rd.s; b = sheets.length - 1; off = await sheetSide(z, sheets[rd.s][0], sheets[rd.s][1], f.mm[0] > f.mm[1] ? 1200 : 800); $('rdMsg').textContent = `${f.A.length > 1 ? sheets[rd.s][0] + 1 + '번째 장 ' : ''}${sheets[rd.s][1] ? '뒷면' : '앞면'} · 회색은 접는 선, 빨강은 자르는 선`; }
    else if (rd.v === 'pop') off = await popCanvas(z); else if (f.poster) off = await pageCanvas(z, f.n, 620); else off = await accCanvas(z, 1);
    if (rd !== my) return; if (rd.v !== 'sheet') $('rdMsg').textContent = ''; C.width = off.width; C.height = off.height; C.getContext('2d').drawImage(off, 0, 0); $('rdP').disabled = a === 0; $('rdN').disabled = a >= b; };
  const go = s => { if (rd.v === 'book') rd.i = clamp(rd.i + s, 0, sp.length - 1); else if (rd.v === 'sheet') rd.s = clamp(rd.s + s, 0, sheets.length - 1); blip(320 + s * 20, 0.03, 0.04); show(); }; $('rdP').onclick = () => go(-1); $('rdN').onclick = () => go(1); $('rdC').onclick = e => go(e.offsetX > e.target.clientWidth / 2 ? 1 : -1); d.querySelectorAll('.rv button').forEach(b => b.onclick = () => { rd.v = b.dataset.v; show(); }); $('rdX').onclick = () => { d.classList.add('hide'); if (onEnd) onEnd(); }; $('rdSave').onclick = () => exportSheet(z); await show(); }
function staplesOn(g, f, x, h) { g.lineCap = 'round'; for (const k of [0.28, 0.72]) { const y = h * k; if (f.loop) { g.strokeStyle = '#3a3f42'; g.lineWidth = 6; g.beginPath(); g.arc(x - 9, y, 15, 0, 7); g.stroke(); g.strokeStyle = '#c8ced0'; g.lineWidth = 2; g.stroke(); } else { g.strokeStyle = '#3a3f42'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x, y + 20); g.stroke(); g.strokeStyle = '#d2d8da'; g.lineWidth = 3; g.stroke(); } } }
const para = (g, cv, x, y, w, h, sk, shade = 0) => { g.save(); g.transform(w / cv.width, sk / cv.width, 0, h / cv.height, x, y); g.drawImage(cv, 0, 0); if (shade) { g.fillStyle = `rgba(50,34,14,${shade})`; g.fillRect(0, 0, cv.width, cv.height); } g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = cv.width / Math.abs(w) * 1.2; g.strokeRect(0, 0, cv.width, cv.height); g.restore(); };
// 병풍 펴기: o=1 활짝, 0 접힘. 칼로 이어진 칸은 등을 맞댄 날개로 선다
async function accCanvas(z, o = 1, pw = 200) { const f = fmtOf(z), N = f.n - 2, ph = pw / f.ar, rowN = N > 8 ? 2 : 1, c = document.createElement('canvas'), g = c.getContext('2d'), per = N / rowN; const w1 = pw * lerp(0.1, 0.82, o), wl = pw * lerp(0.05, 0.26, o), sk = ph * 0.17; let W = 0; for (let i = 1; i <= per; i++) W += f.leaf.includes(i) || f.leaf.includes(i - 1) ? wl : w1; c.width = Math.ceil(W + 80); c.height = Math.ceil((ph + sk + 46) * rowN + 30); for (let r = 0; r < rowN; r++) { let x = 40, y = 20 + r * (ph + sk + 46); for (let i = 1 + r * per; i <= per * (r + 1); i++) { const pc = await pageCanvas(z, i, 240), lf = f.leaf.includes(i), lb = f.leaf.includes(i - 1), up = i % 2 === 1; const w = lf || lb ? wl : w1, s = lf ? -sk * 1.0 : lb ? sk * 1.0 : up ? sk : -sk; para(g, pc, x, up || lb ? y : y + sk, w, ph, lb ? sk : s, up ? 0.03 : 0.14); x += w; } } return c; }
// 팝업: 뒤에서 본 가운데 펼침면과 튀어나온 상자
async function popCanvas(z) { const f = fmtOf(z), src = await pageCanvas(z, f.n, 300), W = 760, ph = 500, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = 640; const half = (k, x, w, sk, y, sx = 0, sw = 300, sy = 0, sh = src.height, h = ph, shade = 0) => { const t = document.createElement('canvas'); t.width = sw; t.height = sh; t.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); para(g, t, x, y, w, h, sk, shade); }; const S = 90; half(0, 60, 320, S, 30, 0, 300, 0, src.height, ph, 0.05); half(1, 380, 320, -S, 30 + S, 300, 300, 0, src.height, ph, 0.12);
  const bx = (f.box[0] - 1) * 300, bw = (2 - f.box[0]) * 300, by = (f.box[1] - 1) * src.height, bh = (f.box[3] - f.box[1]) * src.height, kx = 320 / 300, ky = ph / src.height, X0 = 60 + bx * kx, Yl = 30 + bx * kx * S / 320 + by * ky, hh = bh * ky, ww = bw * kx, sk = ww * S / 320; g.fillStyle = 'rgba(40,28,14,.5)'; g.beginPath(); g.moveTo(X0, Yl); g.lineTo(380, Yl + sk); g.lineTo(380 + ww, Yl); g.lineTo(380 + ww, Yl + hh); g.lineTo(380, Yl + hh + sk); g.lineTo(X0, Yl + hh); g.fill();
  const P2 = 2.1; half(0, X0, ww, sk * P2 + 34, Yl, bx, bw, by, bh, hh, 0.02); half(1, 380, ww, -(sk * P2 + 34), Yl + sk * P2 + 34, 300, bw, by, bh, hh, 0.16); return c; }

// ============================================================
// 33. 복사집: 많이 찍을수록 권당 값이 내려가고, 직접 접고 묶음
// ============================================================
const BAG = 80, bagN = () => zines.reduce((t, z) => t + z.copies, 0), disc = n => n >= 40 ? 0.85 : n >= 20 ? 0.9 : 1, unit = (z, n = 1) => INKS[z.ink].cost * fmtOf(z).c * disc(n), priceOf = z => Math.round(INKS[z.ink].price * fmtOf(z).p);
function openPrint() {
  const d = $('food'), L = zines.filter(ready); car.v = 0; if (!L.length) { d.innerHTML = `<div class="card foodCard low"><h2>Fotokopi</h2><p>${zines.length ? esc(zines[zines.length - 1].title) + ': ' + needTxt(zines[zines.length - 1]) : '인쇄할 원고가 아직 없어요. 사진으로 진을 먼저 만들어요.'}</p><div class="row"><button class="btn main" id="ppMake">진 만들러 가기</button><button class="btn" id="foodClose">나가기</button></div></div>`; d.classList.remove('hide'); $('ppMake').onclick = () => { closeFood(); openMaker(); }; $('foodClose').onclick = closeFood; return; }
  let z = L[L.length - 1], n = 10; const draw = () => { const room = BAG - bagN(); let mx = Math.min(room, 200); while (mx > 0 && Math.round(unit(z, mx) * mx) > life.money) mx--; n = clamp(n, 0, mx); const tot = Math.round(unit(z, n) * n), nx = n < 20 ? 20 : n < 40 ? 40 : 0; d.innerHTML = `<div class="card foodCard low"><h2>Fotokopi</h2><div class="zrow">${L.map(q => `<button data-z="${q.id}" class="${q === z ? 'on' : ''}"><canvas></canvas><span>${esc(q.title)}</span><i>${fmtOf(q).ko}</i></button>`).join('')}</div><p>${fmtOf(z).ko} · ${INKS[z.ink].ko} · 한 권 ${money(unit(z, n))}${disc(n) < 1 ? ` <b class="plus">${Math.round((1 - disc(n)) * 100)}% 싸게</b>` : ''} · 파사르에서 ${money(priceOf(z))}쯤</p><div class="qty"><button class="btn" data-d="-5">－5</button><b>${n}권</b><button class="btn" data-d="5">＋5</button>${[20, 40].map(q => `<button class="btn" data-s="${q}" ${q > mx ? 'disabled' : ''}>${q}권</button>`).join('')}<span class="sub">가방 ${room}권 자리${nx && nx <= room ? ` · ${nx}권부터 권당 ${nx === 20 ? 10 : 15}% 싸요` : ''}</span></div><p class="sub">한 파사르에서 같은 진은 다섯 권쯤 팔려요. 많이 찍었다면 다른 마을로 가 보세요.</p><div class="row"><button class="btn main" id="ppGo" ${n < 1 ? 'disabled' : ''}>인쇄하기 · ${money(tot)}</button><button class="btn" id="foodClose">나가기</button></div></div>`; d.classList.remove('hide'); d.querySelectorAll('[data-z]').forEach(b => { const q = L.find(k => k.id === b.dataset.z); thumb(b.querySelector('canvas'), q); b.onclick = () => { z = q; draw(); }; }); d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { n = clamp(n + +b.dataset.d, 1, Math.max(1, mx)); draw(); }); d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { n = +b.dataset.s; draw(); }); $('foodClose').onclick = closeFood; $('ppGo').onclick = () => printRun(z, n, tot); }; draw();
}
const thumb = (c, z, w = 104) => pageCanvas(z, 0, w * 1.5).then(pc => { c.width = pc.width; c.height = pc.height; c.getContext('2d').drawImage(pc, 0, 0); });
async function printRun(z, n, tot) {
  life.money -= tot; z.copies += n; z.printed += n; stats.printed += n; stats.fmts[z.fmt] = (stats.fmts[z.fmt] || 0) + n; z.tags = zineTags(z); z.place = zPlace(z); zkey = null; saveGame(); const f = fmtOf(z), d = $('food'), W = 900, A = []; for (let k = 0; k < f.A.length; k++) A.push(await sheetSide(z, k, 0, W)); const plain = f.cuts.length || f.box ? A[0] : A[0]; let step = -1;
  d.innerHTML = `<div class="card foodCard pr"><h2>${f.ko} · ${n}권</h2><canvas id="press" width="1000" height="600"></canvas><p id="prTxt">${f.B.some(b => b.length) || f.poster ? '앞뒤로 찍혀 나왔어요.' : '한 장에 모든 쪽이 들어 있어요.'} 종이를 눌러 만들어 보세요.</p><div class="row" style="justify-content:center"><button class="btn main" id="prGo">${f.st[0] === 'cut' ? '자르기' : f.st[0] === 'strips' ? '겹치기' : '접기'}</button><button class="btn" id="prSkip">바로 완성하기</button></div></div>`; for (let i = 0; i < 6; i++) setTimeout(() => blip(140 + (i % 2) * 40, 0.09, 0.05), i * 170);
  const C = $('press'), g = C.getContext('2d'), cv0 = await pageCanvas(z, 0, 300), LB = { fold: '접기', cut: '자르기', star: '밀어 모으기', acc: '앞뒤로 접기', strips: '겹치기', nest: '반으로 접기', staple: '철심 찍기', book: '완성' }; const acc1 = f.kind === 'acc' ? await accCanvas(z, 1, 150) : null, acc0 = f.kind === 'acc' ? await accCanvas(z, 0.35, 150) : null, pcs = f.kind === 'fold' ? await Promise.all([0, 1, 2, 3, 4, 5].map(i => pageCanvas(z, i, 200))) : f.kind === 'nest' ? await Promise.all([0, f.n - 1].map(i => pageCanvas(z, i, 240))) : [];
  const fit = (cv, mw, mh) => { const k = Math.min(mw / cv.width, mh / cv.height); return [cv.width * k, cv.height * k]; }, sh = (x, y, w, h) => { g.fillStyle = 'rgba(50,35,10,.22)'; g.fillRect(x + 9, y + 12, w, h); }, E = t => 1 - (1 - t) ** 3;
  const paint = (st, t0) => { const t = E(clamp(t0, 0, 1)); g.clearRect(0, 0, 1000, 600); const [w, h] = fit(plain, 820, 520), x = (1000 - w) / 2, y = (600 - h) / 2;
    if (st === 'in') { const yy = lerp(-h, y, t); for (let k = A.length - 1; k >= 0; k--) { sh(x + k * 7, yy + k * 7, w, h); g.drawImage(A[k], x + k * 7, yy + k * 7, w, h); } }
    else if (st === 'fold') { sh(x, y, w, h); g.drawImage(plain, x, y, w, h); const k = Math.sin(t * Math.PI); for (let i = 0; i < f.cols; i++) { g.fillStyle = i % 2 ? `rgba(40,28,10,${0.1 + k * 0.25})` : `rgba(255,255,255,${0.06 + k * 0.1})`; g.fillRect(x + i * w / f.cols, y, w / f.cols, h); } for (let i = 1; i < f.rows; i++) { g.fillStyle = `rgba(40,28,10,${0.18 + k * 0.2})`; g.fillRect(x, y + i * h / f.rows, w, 5); } g.save(); g.translate(x, y); guides(g, f, w, h, 1.4, 'fold'); g.restore(); }
    else if (st === 'cut') { sh(x, y, w, h); g.drawImage(plain, x, y, w, h); const cw = w / f.cols, ch = h / f.rows, all = [...f.cuts, ...(f.box ? [[f.box[0], f.box[1], f.box[2], f.box[1]], [f.box[0], f.box[3], f.box[2], f.box[3]]] : [])], u = t0 * all.length; all.forEach(([a, b, c, d2], i) => { const p = clamp(u - i, 0, 1); if (!p) return; const X = x + a * cw, Y = y + b * ch, X2 = x + lerp(a, c, p) * cw, Y2 = y + lerp(b, d2, p) * ch; g.strokeStyle = '#e9dcc0'; g.lineWidth = 9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X2, Y2); g.stroke(); g.strokeStyle = '#c8402a'; g.lineWidth = 2; g.stroke(); if (p < 1) { g.save(); g.translate(X2, Y2); g.rotate(Math.atan2(d2 - b, c - a)); g.strokeStyle = '#2a3235'; g.lineWidth = 6; const o = Math.sin(t0 * 60) * 0.25 + 0.3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(26 * Math.cos(o), 26 * s * Math.sin(o)); g.lineTo(-34, -s * 15); g.stroke(); g.beginPath(); g.arc(-46, -s * 19, 11, 0, 7); g.stroke(); } g.restore(); } }); }
    else if (st === 'star') { const pw = lerp(170, 120, t), ph = pw / f.ar, mx = 500, my = 300 - ph / 2, o = lerp(1, 0.15, t); const dx = pw * o; para(g, pcs[0], mx - dx - pw, my, pw, ph, 0, 0.02); para(g, pcs[3], mx + dx, my, pw, ph, 0, 0.02); para(g, pcs[4], mx - dx, my, dx, ph, -46 * (1 - o * 0.5), 0.25); para(g, pcs[5], mx, my - 46 * (1 - o * 0.5), dx, ph, 46 * (1 - o * 0.5), 0.3); para(g, pcs[1], mx - dx, my, dx, ph, 56, 0.05); para(g, pcs[2], mx, my + 56, dx, ph, -56, 0.12); }
    else if (st === 'acc') { const a = t < 0.5 ? acc1 : acc0, [aw, ah] = fit(acc1, 940, 540), k = aw / acc1.width, W2 = a.width * k * (t < 0.5 ? 1 : 1), H2 = a.height * k; g.drawImage(a, (1000 - W2) / 2, (600 - H2) / 2, W2, H2); }
    else if (st === 'strips') { const nS = f.A.length > 1 ? 4 : 4; for (let k = 0; k < nS; k++) { const q = k; let cv = A[0], sy = 0, hh = A[0].height; if (f.A.length > 1) cv = A[k]; else { hh = A[0].height / 4; sy = k * hh; } const W2 = f.A.length > 1 ? 560 : 560, H2 = W2 * hh / cv.width, X0 = f.A.length > 1 ? 60 + k * 110 : 220, Y0 = f.A.length > 1 ? 40 + k * 30 : 8 + k * 148, X1 = 220 + q * 6, Y1 = 300 - H2 / 2 + q * -8, X = lerp(X0, X1, t), Y = lerp(Y0, Y1, t), sc = f.A.length > 1 ? 1 : lerp(0.72, 1, t); sh(X, Y, W2 * sc, H2 * sc); g.drawImage(cv, 0, sy, cv.width, hh, X + W2 * (1 - sc) / 2, Y, W2 * sc, H2 * sc); } }
    else if (st === 'nest' || st === 'staple') { const pw = 290, ph = Math.min(430, pw / f.ar), w2 = ph * f.ar, sk = st === 'nest' ? lerp(0, 70, t) : 70, X = 500, Y = 300 - ph / 2; for (let k = 3; k >= 0; k--) { para(g, pcs[1], X - w2 * lerp(1, 0.8, t) - k * 4, Y - sk + k * 5, w2 * lerp(1, 0.8, st === 'nest' ? t : 1), ph, sk, 0.1); para(g, pcs[0], X, Y, w2, ph, st === 'nest' ? -sk * 0.3 : -21, 0); } if (st === 'staple') { g.save(); g.translate(0, Y); g.beginPath(); g.rect(0, -60, 1000, ph * (t0 > 0.5 ? 1 : 0.5) + 60); g.clip(); staplesOn(g, f, X, ph); g.restore(); } }
    else if (st === 'book') { const [bw, bh] = fit(cv0, 420, 500), X = 500 - bw / 2, Y = 300 - bh / 2; for (let k = Math.min(7, Math.ceil(n / 4)); k > 0; k--) { g.save(); g.translate(500 + k * 26 * t, 300 + k * 5); g.rotate(k * 0.07 * t); g.fillStyle = '#f4eddc'; g.fillRect(-bw / 2, -bh / 2, bw, bh); g.strokeStyle = '#cdbfa2'; g.strokeRect(-bw / 2, -bh / 2, bw, bh); g.restore(); } sh(X, Y, bw, bh); g.drawImage(cv0, X, Y, bw, bh); if (f.kind === 'nest') { g.save(); g.translate(0, Y); staplesOn(g, f, X + 1, bh); g.restore(); } } };
  let run = 0; const play = (st, ms) => new Promise(ok => { const my = ++run, t0 = performance.now(), fr = () => { if (my !== run || !C.isConnected) return ok(); const t = (performance.now() - t0) / ms; paint(st, t); if (t < 1) requestAnimationFrame(fr); else ok(); }; fr(); }); play('in', 900);
  const end = () => { $('prTxt').innerHTML = `<b>「${esc(z.title)}」 ${n}권</b><br>${f.kind === 'acc' ? '당기면 길게 펴져요. ' : f.poster ? '활짝 펴면 포스터가 돼요. ' : ''}가방에 넣었어요. 파사르에서 자리를 펴 보세요.`; $('prGo').textContent = '좋아요'; $('prSkip').textContent = '펼쳐 보기'; step = 99; $('prSkip').onclick = () => openReader(z); [660, 880, 1100].forEach((q, i) => setTimeout(() => blip(q, 0.12, 0.05), i * 100)); };
  const go = () => { if (step === 99) { closeFood(); return; } step++; const st = f.st[step]; blip(st === 'cut' ? 1500 : st === 'staple' ? 200 : 420 + step * 90, st === 'staple' ? 0.12 : 0.05, 0.07); play(st, st === 'cut' ? 500 + f.cuts.length * 420 : 800); if (st === 'book') { end(); return; } const hi = f.how[Math.min(step + (f.kind === 'nest' && !f.cuts.length ? 1 : 0), 3)]; $('prTxt').textContent = hi; $('prGo').textContent = LB[f.st[step + 1]]; }; $('prGo').onclick = go; C.onclick = go; $('prSkip').onclick = () => { step = f.st.length - 2; go(); };
}

// ============================================================
// 34. 몸으로: 걸어가서 보기, 앉아서 먹기, 자리 펴고 팔기
// ============================================================
let vista = null, walkTo = null, sitting = null;
const _vl = V3(), _vlk = V3(), loc = (o, x, y, z) => V3(x, y + (o.y0 || 0), z + (o.z0 || 0)).applyMatrix4(o.m), yawOf = m => Math.atan2(m.elements[8], m.elements[10]);
function setVista(pos, look, fov = 44) { vista = { pos, look, fov, t: 0 }; _vlk.copy(look); syncFoot(); }
function endVista() { vista = null; if (sitting) standUp(); cam.yaw = walkerSt.yaw; cam.off = 0; syncFoot(); }
function goWalk(p, then) { if (!photo) { car.parked = true; car.v = 0; setPhoto(true); } walkTo = { x: p.x, z: p.z, then, t: 0, max: 2 + Math.hypot(p.x - walkerSt.x, p.z - walkerSt.z) / 3.2 }; if (walkTo.max > 9) { walkTo.max = 9; } }
function updateWalkTo(dt) { if (!walkTo) return false; const w = walkTo, dx = w.x - walkerSt.x, dz = w.z - walkerSt.z, d = Math.hypot(dx, dz); w.t += dt; if (d < 0.18 || w.t > w.max) { walkerSt.x = w.x; walkerSt.z = w.z; walkerSt.moving = 0; walkTo = null; w.then(); return false; } const s = Math.min(d, 3.4 * dt); walkerSt.x += dx / d * s; walkerSt.z += dz / d * s; walkerSt.yaw += wrapA(Math.atan2(dx, dz) - walkerSt.yaw) * Math.min(1, dt * 9); return true; }
function visitShop(S) { car.v = 0; goWalk(loc(S, 0.4, 0, 2.5), () => { walkerSt.yaw = yawOf(S.m) + Math.PI; stats.visits++; if (S.type === 'copy') { setVista(loc(S, 1.7, 1.9, 4.2), loc(S, 0, 0.35, 0.4), 48); openPrint(); return; } if (S.menu) { setVista(loc(S, 1.9, 1.7, 3.6), loc(S, 0, 1.0, 0.3)); openShop(S); return; } setVista(loc(S, 0.9, 1.7, 2.9), loc(S, 0, 0.55, 0.45), 52); shopCard(S); }); }
function shopCard(S) {
  const T = R.shopText[S.type] || ['구경하기 좋은 가게예요.'], cv = T[1], d = $('food'), g = S.good && GOODS[S.good], full = trade.cargo.length >= 4; shopping = S; d.innerHTML = `<div class="card foodCard low"><h2>${esc(S.t)}</h2><p>${esc(T[0])}</p><div class="row">${cv ? (owned.has(cv) ? `<span class="sub">표지 종이로 이미 갖고 있어요 · ${esc(T[2])}</span>` : `<button class="btn main" id="sCov" ${life.money < 10 ? 'disabled' : ''}>진 표지로 쓸 ${esc(T[2])} 사기 · ${money(10)}</button>`) : ''}${g ? `<button class="btn main" id="gBuy" ${full || life.money < g.price ? 'disabled' : ''}>${full ? '선물 자리가 가득해요' : `${esc(g.ko)} 싣기 · ${money(g.price)}`}</button>` : ''}<button class="btn" id="sPhoto">여기서 사진 찍기</button><button class="btn" id="foodClose">다 봤어요</button></div></div>`; d.classList.remove('hide');
  $('foodClose').onclick = closeFood; $('sPhoto').onclick = () => { closeFood(); setAim(true); }; if ($('sCov')) $('sCov').onclick = () => { life.money -= 10; owned.add(cv); blip(880); toast(`새 표지 종이를 얻었어요 · ${T[2]}`); shopCard(S); }; if ($('gBuy')) $('gBuy').onclick = () => { life.money -= g.price; trade.cargo.push({ good: S.good, req: null, cond: 100 }); blip(760); toast(`${g.ko}을(를) 짐칸에 실었어요`); closeFood(); };
}
// --- 3D 음식 ---
const DM = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0x333333, side: THREE.DoubleSide });
function dishMesh(id, left = 4) {
  const f = R.foods[id], o = [], r = mulberry32(id.charCodeAt(0) * 131 + id.length * 17), k = f.k, L = (a, c, n = 28) => P(LATHE(a, n), c, null, 0.02); let top = 0.05, R0 = 0.115;
  if (k === 'bowl') { o.push(L([[0, 0], [0.062, 0], [0.066, 0.012], [0.1, 0.03], [0.138, 0.075], [0.145, 0.095], [0.139, 0.095], [0.128, 0.07], [0.09, 0.03], [0, 0.026]], '#fbf8f0'), P(new THREE.TorusGeometry(0.13, 0.004, 5, 32), '#2f6fa8', M(0, 0.066, 0, Math.PI / 2, 0, 0), 0)); if (left) o.push(P(CYL(0.131, 0.124, 0.006, 30), f.base, M(0, 0.074 - (4 - left) * 0.009, 0), 0.04)); top = 0.08 - (4 - left) * 0.009; for (let i = 0; i < left * 4; i++) { const a = r() * 6.28, d = r() * 0.11; o.push(P(CYL(0.006 + r() * 0.006, 0.006, 0.001, 9), '#f2c268', M(Math.cos(a) * d, top - 0.0015, Math.sin(a) * d), 0)); } }
  else if (k === 'cup') { o.push(L([[0, 0], [0.09, 0], [0.105, 0.008], [0.1, 0.01], [0, 0.006]], '#f2ead8'), L([[0, 0.008], [0.04, 0.008], [0.052, 0.05], [0.057, 0.1], [0.053, 0.1], [0.046, 0.05], [0, 0.016]], '#fdfaf2'), P(new THREE.TorusGeometry(0.026, 0.006, 7, 16), '#fdfaf2', M(0.075, 0.056, 0), 0)); if (left) o.push(P(CYL(0.051, 0.05, 0.004, 24), f.base, M(0, 0.03 + left * 0.014, 0), 0)); top = 0.034 + left * 0.014; R0 = 0.034; }
  else if (k === 'glass') { o.push(L([[0, 0], [0.045, 0], [0.057, 0.15], [0.054, 0.15], [0.043, 0.008], [0, 0.008]], '#d8ecea')); if (left) o.push(P(CYL(0.043 + left * 0.0026, 0.042, 0.032 * left, 24), f.base, M(0, 0.008 + 0.016 * left, 0), 0.02)); top = 0.01 + 0.032 * left; R0 = 0.036; o.push(P(CYL(0.004, 0.004, 0.2, 7), '#d9573b', M(0.02, 0.12, 0, 0, 0, -0.2), 0)); }
  else { if (k === 'leaf') { o.push(P(CYL(0.175, 0.17, 0.008, 34), '#c9a05a', M(0, 0.004, 0))); const g = new THREE.CircleGeometry(0.168, 34); g.rotateX(-Math.PI / 2); o.push(P(g, '#3f8a34', M(0, 0.011, 0), 0.1)); for (let i = -5; i <= 5; i++) o.push(P(BOX(0.002, 0.002, 0.28 - Math.abs(i) * 0.02), '#6ab050', M(i * 0.026, 0.0115, 0, 0, 0.12, 0), 0)); } else o.push(L([[0, 0], [0.1, 0], [0.155, 0.014], [0.168, 0.022], [0.163, 0.025], [0.1, 0.009], [0, 0.009]], '#fbf8f0', 36), P(new THREE.TorusGeometry(0.146, 0.0025, 4, 40), '#b8622e', M(0, 0.0155, 0, Math.PI / 2, 0, 0), 0)); top = 0.014; R0 = 0.105; }
  const items = []; for (const [t, c, n] of R.dish[id]) for (let i = 0; i < n; i++) items.push([t, c, i, n]); const total = items.length, solid = left / 4;
  items.forEach(([t, c, i, n], q) => { if (left < 4 && n > 1 && (q * 0.618) % 1 > solid) return; if (!left) return; const a = q * 2.399 + r() * 0.5, d = R0 * Math.sqrt((q + 0.4) / total) * 0.95, x = Math.cos(a) * d, z = Math.sin(a) * d, y = top + (r() * 0.012), put = (g, dx = 0, dy = 0, dz = 0, rx = 0, ry = r() * 6, rz = 0, sx = 1, sy = 1, sz = 1, cc = c, j = 0.09) => o.push(P(g, cc, M(x + dx, y + dy, z + dz, rx, ry, rz, sx, sy, sz), j));
    if (t === 'rice') { const s0 = 0.4 + solid * 0.6; o.push(P(new THREE.SphereGeometry(0.062 * s0, 24, 10, 0, 6.283, 0, 1.6), c, M(-0.035, top, 0.01, 0, 0, 0, 1, 0.8, 1), 0.02)); for (let k2 = 0; k2 < 150 * s0; k2++) { const u = r(), th = r() * 6.283, ph = Math.acos(1 - u); o.push(P(BOX(0.0032, 0.0032, 0.009), c, M(-0.035 + Math.sin(ph) * Math.cos(th) * 0.063 * s0, top + Math.cos(ph) * 0.05 * s0, 0.01 + Math.sin(ph) * Math.sin(th) * 0.063 * s0, r() * 3, r() * 3, 0), 0.05)); } }
    else if (t === 'noodle') { for (let k2 = 0; k2 < 4; k2++) put(new THREE.TorusGeometry(0.028 + r() * 0.022, 0.0034, 6, 22, 3.4 + r() * 2.5), 0, 0.003 + k2 * 0.004, 0, Math.PI / 2 + (r() - 0.5) * 0.5, r() * 6, 0); } else if (t === 'egg') { for (const sg of c === '#fff' ? [-1, 1] : [0]) { const ex = 0.045 + sg * 0.027, ez = -0.045 + sg * 0.012; o.push(P(new THREE.SphereGeometry(0.026, 20, 10, 0, 6.283, 0, c === '#fff' ? 1.571 : 3.1), c === '#fff' ? '#fdfbf4' : c, M(ex, top + (c === '#fff' ? 0.018 : 0.014), ez, c === '#fff' ? Math.PI : 0, 0, 0, 1, 0.8, 1.3), 0.02)); if (c === '#fff') o.push(P(CYL(0.0255, 0.0255, 0.001, 20), '#fdfbf4', M(ex, top + 0.018, ez, 0, 0, 0, 1, 1, 1.3), 0), P(CYL(0.0145, 0.0145, 0.003, 16), '#f0a52e', M(ex, top + 0.0185, ez), 0)); } }
    else if (t === 'leaf') { const g = new THREE.CircleGeometry(0.017 + r() * 0.012, 7, 0, 6.283); g.scale(1, 0.45, 1); put(g, 0, 0.009, 0, -1.2 - r() * 0.6, 0, r() * 6); const h = g.index; } else if (t === 'chunk') put(ICO(0.017 + r() * 0.006, 1), 0, 0.007, 0, r(), r() * 6, r(), 1.25, 0.72, 0.95); else if (t === 'cube') put(BOX(0.024, 0.02, 0.024), 0, 0.009, 0, r() * 0.4, r() * 6, 0.1); else if (t === 'ball') put(ICO(0.021, 2), 0, 0.008, 0, 0, 0, 0, 1, 1, 1, c, 0.03); else if (t === 'fries') put(BOX(0.009, 0.009, 0.055 + r() * 0.03), 0, 0.008 + (q % 5) * 0.007, 0, (r() - 0.5) * 0.4); else if (t === 'chili') put(new THREE.ConeGeometry(0.006, 0.05, 8), 0, 0.02, 0, 1.4, r() * 6, 0); else if (t === 'peanut') put(ICO(0.0055, 1), 0, 0.016, 0, 0, 0, 0, 1, 0.8, 1.5); else if (t === 'sprout') put(CYL(0.0016, 0.0022, 0.036, 5), 0, 0.013, 0, 1.3 + r() * 0.4, r() * 6, r()); else if (t === 'jelly') put(CYL(0.0045, 0.003, 0.028, 7), 0, 0.002, 0, 1.3, r() * 6, r()); else if (t === 'ice') put(BOX(0.02, 0.018, 0.02), 0, 0.002, 0, r(), r() * 6, r()); else if (t === 'slice') put(CYL(0.013, 0.013, 0.004, 14), 0, 0.012, 0, 0.4 * r()); else if (t === 'foam') put(ICO(0.005 + r() * 0.004, 1), 0, 0, 0, 0, 0, 0, 1, 0.4, 1, c, 0.15);
    else if (t === 'fish') { o.push(P(ICO(0.045, 2), c, M(i * 0.05 - 0.025, top + 0.013, 0.02 - i * 0.03, 0, 0.5 + i, 0, 1.6, 0.42, 0.62), 0.12), P(new THREE.ConeGeometry(0.02, 0.03, 4), c, M(i * 0.05 - 0.1, top + 0.013, 0.05 - i * 0.03, 0, 0, 1.57), 0.1)); } else if (t === 'cake') { const lv = i > 4 ? 1 : 0; o.push(P(ICO(0.031, 2), c, M(lv ? (i - 5.5) * 0.05 : Math.cos(i * 1.257) * 0.06, top + 0.013 + lv * 0.026, lv ? 0 : Math.sin(i * 1.257) * 0.06, 0, 0, 0, 1, 0.55, 1), 0.04), P(CYL(0.018, 0.018, 0.002, 14), '#c98f46', M(lv ? (i - 5.5) * 0.05 : Math.cos(i * 1.257) * 0.06, top + 0.03 + lv * 0.026, lv ? 0 : Math.sin(i * 1.257) * 0.06), 0.1)); }
    else if (t === 'pancake') o.push(P(LATHE([[0, 0], [0.05, 0], [0.056, 0.004], [0.05, 0.009], [0, 0.013]], 26), c, M(Math.cos(i * 1.57) * 0.048, top + (i % 2) * 0.01, Math.sin(i * 1.57) * 0.048), 0.03), P(new THREE.TorusGeometry(0.05, 0.004, 6, 26), '#c98f4a', M(Math.cos(i * 1.57) * 0.048, top + 0.006 + (i % 2) * 0.01, Math.sin(i * 1.57) * 0.048, 1.571, 0, 0), 0.12)); else if (t === 'skewer') { const zz = (i - 2) * 0.03; o.push(P(CYL(0.0022, 0.0022, 0.3, 6), '#d2d6d8', M(0.02, top + 0.016, zz, 0, 0, 1.571), 0)); for (let k2 = 0; k2 < 5; k2++) o.push(P(ICO(0.015, 1), c, M(-0.075 + k2 * 0.03, top + 0.016, zz, r(), r(), 0, 1.05, 0.8, 0.85), 0.16)); } else if (t === 'charcoal') o.push(P(ICO(0.024, 1), c, M(0, top + 0.008, 0, 0.5, 0.4, 0, 1.2, 0.8, 0.9), 0.25), P(ICO(0.012, 0), '#ff6a2a', M(0.008, top + 0.02, 0.006), 0.1)); else if (t === 'star') { for (let k2 = 0; k2 < 8; k2++) put(ICO(0.006, 0), Math.cos(k2 * 0.785) * 0.011, 0.002, Math.sin(k2 * 0.785) * 0.011, 0, -k2 * 0.785, 0, 1.5, 0.6, 0.6); } else if (t === 'stick') put(CYL(0.005, 0.005, 0.07, 9), 0, 0.012, 0, 1.2, r() * 6, 0); });
  const g = merge(o); return new THREE.Mesh(g, DM);
}
const THUMB = {}; function dishURL(id) { // 메뉴 그림도 같은 3D 음식을 찍어서 씀
  if (THUMB[id]) return THUMB[id]; const S = 220, sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(30, 1, 0.01, 5), rt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }), m = dishMesh(id); sc.background = new THREE.Color('#ecd9b4'); sc.add(m, new THREE.HemisphereLight(0xfff6e6, 0xb09878, 2.1)); const l = new THREE.DirectionalLight(0xfff0d8, 2.5); l.position.set(-0.6, 1.4, 0.7); sc.add(l); const t = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9c296 })); t.position.y = -0.002; sc.add(t); const k = R.foods[id].k, tall = k === 'glass' || k === 'cup'; cm.position.set(0.02, tall ? 0.34 : 0.5, tall ? 0.48 : 0.44); cm.lookAt(0, tall ? 0.065 : 0.03, 0); if (tall) { cm.fov = 24; cm.updateProjectionMatrix(); }
  const pr = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.setRenderTarget(rt); renderer.render(sc, cm); const b = new Uint8Array(S * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, S, S, b); renderer.setRenderTarget(null); renderer.shadowMap.enabled = pr; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(b.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); rt.dispose(); m.geometry.dispose(); return THUMB[id] = c.toDataURL('image/jpeg', 0.9);
}
function dishSVG(id, b = 0, size = 120) { return `<img src="${dishURL(id)}" width="${size}" height="${size}" alt="">`; }
// --- 앉아서 먹기 ---
const SEATZ = { noodle: 1.5, bakso: 1.9, rice: 1.6, stew: 1.6, bakpia: 1.75, gudeg: 1.75 }; const spoon = new THREE.Mesh(merge([P(CYL(0.004, 0.005, 0.13, 6), '#d8dcde', M(0, -0.06, 0), 0), P(ICO(0.018, 1), '#d8dcde', M(0, -0.135, 0, 0, 0, 0, 0.9, 1.3, 0.35), 0)]), DM); spoon.position.set(0, -0.33, 0.04); spoon.rotation.x = 1.2; spoon.visible = false; walker.aR.el.add(spoon);
// --- 앉아서 먹기: 한 입씩, 한 번에, 풍경을 보며 ---
const DOGNO = { default: '양파나 마늘 양념이 들어가서 멍멍이에게는 위험해요.', purwaceng: '카페인은 멍멍이에게 위험해요.', joss: '카페인은 멍멍이에게 위험해요.', carica: '설탕 시럽에 절여서 멍멍이에게는 좋지 않아요.', kentang: '소금과 기름이 많아서 안 돼요.', bakpia: '설탕이 많이 들어 있어서 안 돼요.', serabi: '달고 기름진 코코넛밀크는 배탈이 나요.', dawet: '설탕과 코코넛밀크가 많아서 안 돼요.', ronde: '향신료와 설탕이 들어서 안 돼요.', pokak: '향신료와 설탕이 들어서 안 돼요.', klathak: '소금을 많이 쳤고 쇠꼬챙이도 위험해요.' }, DOGOK = { aron: '양념 안 한 옥수수밥이라 한 숟갈은 괜찮아요.' };
const eatCams = (S, sz) => ({ side: [loc(S, -0.55, 1.5, sz + 1.55), loc(S, 0.62, 0.86, sz - 0.4), 42], back: [loc(S, 0.95, 1.42, sz - 1.75), loc(S, 0.72, 1.16, sz + 5), 76] });
function startEat(S, m) {
  life.money -= m.p; const isNew = !book.foods.has(m.id), sz = SEATZ[S.type] || 1.55, d = $('food'); d.classList.add('hide');
  goWalk(loc(S, 0.5, 0, sz - 0.6), () => { const st = loc(S, 0.5, 0, sz - 0.6), dp = loc(S, 0.5, 0.655, sz - 0.12), yaw = yawOf(S.m), E = sitting = { id: m.id, S, m, x: st.x, z: st.z, y: st.y, yaw, bites: 0, biteT: 0, biteL: 1.25, dish: null, dog: 0, sz, dogP: loc(S, 1.25, 0, sz - 0.35), isNew }; E.show = () => { if (E.dish) { scene.remove(E.dish); E.dish.geometry.dispose(); } const q = dishMesh(m.id, 4 - E.bites); q.position.copy(dp); q.rotation.y = yaw; q.scale.setScalar(1.35); q.castShadow = true; scene.add(q); E.dish = q; }; E.show(); dogOut.pose(0); dogOut.root.position.set(E.dogP.x, E.dogP.y + 0.05, E.dogP.z); spoon.visible = !['klathak', 'bakpia', 'kentang', 'joss', 'purwaceng', 'pokak', 'serabi'].includes(m.id); const c = eatCams(S, sz).side; setVista(c[0], c[1], c[2]); if (!hintLook) { hintLook = 1; toast('화면을 끌면 둘러볼 수 있어요 · 휠로 가까이'); } eatCard(); });
}
function eatView() { const E = sitting; E.back = E.back ? 0 : 1; const c = eatCams(E.S, E.sz)[E.back ? 'back' : 'side']; setVista(c[0], c[1], c[2]); vista.head = E.back; }
function bite(len = 1.25) { const E = sitting; if (!E || E.biteT > 0 || E.bites >= 4) return; E.biteT = E.biteL = len; setTimeout(() => { if (sitting !== E) return; E.bites++; E.show(); blip(280 + E.bites * 60, 0.05, 0.05); life.sta = Math.min(100, life.sta + R.foods[E.id].sta / 4); if (E.bites === 4) { E.all = 0; stats.meals++; if (E.isNew) { book.foods.add(E.id); [660, 880, 1100].forEach((q, i) => setTimeout(() => blip(q, 0.1, 0.05), i * 90)); } } else if (E.all) setTimeout(() => { E.biteT = 0; bite(0.62); }, 170); eatCard(); }, len * 760); }
function eatCard(note) { const E = sitting; if (!E) return; const f = R.foods[E.id], fin = E.bites >= 4, d = $('food'); d.innerHTML = dn(`<div class="card foodCard low ${E.back ? 'slim' : ''}">${E.back ? '' : `<h2>${esc(f.ko)} <small>${esc(f.l)} · ${esc(f.at)}</small></h2>`}<p class="say">${note ? esc(note) : fin ? esc(f.say) : ['김이 모락모락. 천천히 먹어요.', '음, 맛있어요!', '멍멍이가 옆에서 빤히 쳐다봐요.', '마지막 한 입이에요.'][E.bites]}</p><div class="row">${fin ? `<button class="btn main" id="bite">${E.isNew ? '수첩에 적고 일어나기' : '잘 먹었어요'}</button>` : `<button class="btn main" id="bite" ${E.all ? 'disabled' : ''}>한 입 먹기</button><button class="btn" id="biteAll" ${E.all ? 'disabled' : ''}>한 번에 다 먹기</button>`}<button class="btn" id="eatV">${E.back ? '옆에서 보기' : '풍경 보면서 먹기'}</button><button class="btn" id="dogSnack">멍멍이 간식</button><button class="btn" id="dogAsk">이 음식 나눠 주기</button><button class="btn" id="eatShot">찍기</button></div></div>`); d.classList.remove('hide');
  $('bite').onclick = () => { if (fin) { if (E.isNew) toast(`새로운 맛을 수첩에 적었어요 · ${book.foods.size}/${Object.keys(R.foods).length}`); closeFood(); return; } bite(); }; if ($('biteAll')) $('biteAll').onclick = () => { E.all = 1; if (!(E.biteT > 0)) bite(0.62); eatCard(); }; $('eatV').onclick = () => { eatView(); eatCard(); };
  const snack = t => { if (E.snackT > 0) return; E.snackT = 4.2; anim.dogHappy = 6; stats.snacks++; blip(980, 0.08, 0.06); setTimeout(() => blip(1240, 0.07, 0.05), 900); eatCard(t); }; $('dogSnack').onclick = () => snack('멍멍이 전용 간식을 꺼냈어요. 폴짝!'); $('dogAsk').onclick = () => { if (DOGOK[E.id]) snack(DOGOK[E.id]); else { E.no = 2.6; blip(300, 0.1, 0.05); eatCard((DOGNO[E.id] || DOGNO.default) + ' 전용 간식을 줘요.'); } }; $('eatShot').onclick = () => { shotKind = 'walk'; wantShot = true; }; }
function standUp() { const s = sitting; if (!s) return; sitting = null; spoon.visible = false; if (s.dish) { scene.remove(s.dish); s.dish.geometry.dispose(); } if (s.end) s.end(); const p = s.S ? loc(s.S, 1.6, 0, (SEATZ[s.S.type] || 1.55) + 0.6) : s.out; walkerSt.x = p.x; walkerSt.z = p.z; walkerSt.yaw = s.yaw + Math.PI; if (walker.skirt) walker.skirt.visible = true; }
function closeFood() { $('food').classList.add('hide'); shopping = null; if (pas) endPasar(true); if (vista) endVista(); }
// --- 파사르: 자리를 펴면 손님이 한 사람씩 다가옴 ---
let pas = null; const CUST = []; { const r = mulberry32(SEED + 909); for (let i = 0; i < 6; i++) { const g = i % 2 ? 'm' : 'f', p = buildPerson({ g, skin: pick(r, ['#b8865c', '#a8784e', '#c8966a']), shirt: pick(r, ['#d9573b', '#2f6a8a', '#f2c94c', '#7a4a8a', '#ffffff', '#3a7a5a']), skirt: pick(r, ['#3a2a1a', '#2a3a5a', '#5a2a3a']), batik: i % 3 === 0, longyi: g === 'f', hijab: g === 'f' && i % 4 ? pick(r, ['#e07a9a', '#f2e2c4', '#3a7a8a']) : null, hat: g === 'm' && i % 3 === 0 ? 'blangkon' : null }); p.root.visible = false; scene.add(p.root); CUST.push(p); } }
const FWISH = [{ t: '종이 한 장으로 만든 책이 있어요?', f: ['fold8', 'poster8', 'side', 'tee', 'popup', 'ox', 'cut16'] }, { t: '방 벽에 붙일 만한 건 없어요?', f: ['poster8'] }, { t: '당기면 길게 펴지는 책을 좋아해요.', f: ['side', 'tee', 'ox', 'popup'] }, { t: '버스에서 오래 볼 두툼한 진이 좋겠어요.', f: ['saddle', 'loop', 'cut16', 'ox'] }, { t: '조카가 열면 깜짝 놀랄 책이 있을까요?', f: ['popup'] }, { t: '주머니에 쏙 들어가는 작은 책 있어요?', f: ['ox', 'fold8', 'side', 'tee'] }, { t: '바인더에 모아 두고 있어요. 고리 달린 것도 만들어요?', f: ['loop'] }];
const PASSBY = ['한 장씩 넘겨 보더니 웃으며 내려놓고 갔어요.', '표지를 쓰다듬어 보고 지나갔어요.', '친구에게 손짓하더니 둘이 한참 보다 갔어요.', '값을 물어보려다 수줍게 돌아섰어요.', '멍멍이만 실컷 쓰다듬고 갔어요.'], BARTER = ['carica', 'potato', 'batik', 'patung'];
function openPasar(Q) {
  if (!zines.some(z => z.copies > 0)) { toast(zines.some(ready) ? '가방에 진이 없어요. 복사집에서 먼저 인쇄해요' : '파사르에서는 직접 만든 진을 팔 수 있어요. 사진을 찍고 Z를 눌러 보세요'); return; }
  const o = { m: Q.m }; Q.sold = Q.sold || {}; goWalk(loc(o, 0, 0, -0.35), async () => { const st = loc(o, 0, 0.1, -0.25), G = new THREE.Group(); scene.add(G); sitting = { x: st.x, y: st.y, z: st.z, yaw: yawOf(Q.m), floor: 1, bites: 0, biteT: 0, biteL: 1.25, dogP: loc(o, 1.05, 0, -0.15), out: loc(o, 1.7, 0, 3.2), end: () => { scene.remove(G); CUST.forEach(c => c.root.visible = false); } }; dogOut.pose(0); dogOut.root.position.copy(loc(o, 1.05, 0.06, -0.15));
    const L = zines.filter(z => z.copies > 0), y = yawOf(Q.m), flat = (w, h, cv) => new THREE.Mesh(BOX(w, 0.012, h), [0, 1, 2, 3, 4, 5].map(q => q === 2 ? new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv) }) : new THREE.MeshLambertMaterial({ color: 0xf4eee0 }))); let i = 0; for (const z of L.slice(0, 8)) { const f = fmtOf(z), c = await pageCanvas(z, 0, 220), h0 = f.mm[1] / f.rows / 105 * 0.3, H0 = clamp(h0, 0.2, 0.42), W0 = H0 * f.ar, bx = -0.72 + (i % 4) * 0.46, bz = 0.52 + Math.floor(i / 4) * 0.45; for (let k = 0; k < Math.min(16, z.copies); k++) { const b = flat(W0, H0, c); b.userData = { z, k }; b.position.copy(loc(o, bx + (k % 4) * 0.014, 0.11 + k * 0.0125, bz)); b.rotation.y = y + ((k * 7) % 5 - 2) * 0.05; b.castShadow = true; G.add(b); }
      if (f.kind === 'acc' && i < 4) { for (let k = 0; k < 4; k++) { const pc = await pageCanvas(z, k + 1, 120), m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.18), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(pc), side: THREE.DoubleSide })); m.position.copy(loc(o, bx - 0.16 + k * 0.105, 0.2, bz - 0.27)); m.rotation.y = y + (k % 2 ? -0.62 : 0.62); m.castShadow = true; G.add(m); } } i++; }
    if (!sitting || !sitting.floor) { scene.remove(G); return; } setVista(loc(o, -1.75, 2.35, 3.5), loc(o, 0.25, 0.02, 0.75), 52); pas = { Q, o, G, n: 0, sold: 0, earn: 0, c: null, st: 'come', t: 0, used: new Set(), back: [], got: [] }; stats.pasars++; if (!hintLook) { hintLook = 1; toast('화면을 끌면 둘러볼 수 있어요 · 휠로 가까이'); } nextCust(); });
}
let hintLook = 0; const PMAX = 8;
function nextCust() {
  const p = pas; if (!p) return; if (p.n >= PMAX || !zines.some(z => z.copies > 0)) { pasarEnd(); return; } p.n++; p.w = null; p.type = 'wish'; p.happy = 0; const r = Math.random();
  if (p.back.length && p.n > 2 && r < 0.45) { p.type = 'back'; p.bk = p.back.shift(); p.c = p.bk.c; if (!(p.bk.z.copies > 0)) p.type = 'pass'; } else if (p.n > 1 && r > 0.8) p.type = 'pass';
  if (p.type !== 'back') { const busy = new Set(p.back.map(b => b.c)), F = CUST.filter(c => !busy.has(c) && c !== p.last); p.c = F[Math.floor(Math.random() * F.length)]; } p.last = p.c;
  if (p.type === 'wish') { const have = {}, fh = {}; for (const z of zines) if (z.copies) { fh[z.fmt || 'fold8'] = 1; for (const t in z.tags) have[t] = 1; } const all = [...R.wishes.filter(w => !w.not.includes(p.Q.id)), ...(Math.random() < 0.4 ? FWISH : [])].filter(w => !p.used.has(w.t)), hit = all.filter(w => w.f ? w.f.some(k => fh[k]) : w.w.some(t => have[t])), L = Math.random() < 0.64 && hit.length ? hit : all; p.w = L[Math.floor(Math.random() * L.length)]; p.used.add(p.w.t); }
  p.c.root.visible = true; p.t = 0; p.st = 'come'; $('food').classList.add('hide');
}
const pasBub = h => { const d = $('food'); d.innerHTML = dn(h); d.classList.remove('hide'); }, leave = () => { const p = pas; if (!p) return; p.st = 'leave'; p.t = 0; $('food').classList.add('hide'); }, pfoot = () => `<span class="sub">손님 ${pas.n}/${PMAX} · 판 진 ${pas.sold}권 · ${money(pas.earn)}</span>`;
function custAsk() {
  const p = pas; if (p.type === 'pass') { const L = zines.filter(z => z.copies > 0), z = L[Math.floor(Math.random() * L.length)], again = Math.random() < 0.4 && p.back.length < 2; p.look = 1; pasBub(`<div class="card foodCard low pasar mini"><p>${again ? '“장 한 바퀴 돌고 올게요.” ' + esc(z.title) + '을(를) 자꾸 돌아봐요.' : PASSBY[Math.floor(Math.random() * PASSBY.length)]}</p></div>`); if (again) p.back.push({ c: p.c, z }); p.st = 'browse'; p.t = 0; stats.browsed++; return; }
  if (p.type === 'back') { const z = p.bk.z; deal(z, 1, priceOf(z), 1, `“아까 본 「${esc(z.title)}」, 계속 생각났어요. 살게요.”`); return; }
  const L = zines.filter(z => z.copies > 0); hearWords(p.n === 1 ? ['monggo', 'pasar'] : p.n % 3 === 0 ? ['sae'] : []); blip(620, 0.05, 0.04); pasBub(`<div class="card foodCard low pasar"><p class="ask">“${esc(p.w.t)}”</p><div class="zrow">${L.map(z => `<button data-z="${z.id}"><canvas></canvas><span>${esc(z.title)}</span><i>${fmtOf(z).ko} · ${z.copies}권${(p.Q.sold[z.id] || 0) >= 5 ? '<br>이 장에선 다 아는 진' : ''}</i></button>`).join('')}</div><div class="row"><button class="btn" id="pNo">오늘은 없다고 말하기</button><button class="btn" id="pEnd">자리 접기</button>${pfoot()}</div></div>`);
  $('food').querySelectorAll('[data-z]').forEach(b => { const z = L.find(q => q.id === b.dataset.z); thumb(b.querySelector('canvas'), z, 88); b.onclick = () => offer(z); }); $('pNo').onclick = () => { wishBook.add(p.w.t); react(false, '“그렇군요. 다음에 오면 꼭 보여 줘요.”', '손님의 말을 수첩에 적었어요.'); }; $('pEnd').onclick = pasarEnd;
}
async function offer(z) {
  const p = pas, w = p.w, f = fmtOf(z), hits = w.f ? (w.f.includes(z.fmt) ? [0, 1] : []) : z.pages.map((id, i) => { const q = id && PH(id); return q && w.w.some(t => q.tags.includes(t)) ? i : -1; }).filter(i => i >= 0), n = hits.length, sat = p.Q.sold[z.id] || 0, filled = z.pages.map((x, i) => x && i < f.n ? i : -1).filter(i => i >= 0), pg = w.f ? 0 : n ? hits[Math.floor(Math.random() * n)] : filled[Math.floor(Math.random() * filled.length)] ?? 0, tag = n && !w.f ? w.w.find(t => PH(z.pages[pg]).tags.includes(t)) : null, P0 = priceOf(z), c = await pageCanvas(z, pg, 300), loves = n >= 2 ? 2 : n; p.pg = pg; p.tag = tag; p.cv = c;
  if (sat >= 5) { react(false, '“아, 이 진은 우리 동네에서 다들 봤어요. 새 이야기는 없어요?”', '다른 마을에 가져가면 다시 잘 팔려요.', c); return; }
  const where = pg === 0 ? '표지' : pg === f.n ? f.extra : (f.kind === 'acc' ? pg : pg + 1) + '쪽', say = w.f ? `“${f.ko} 진! 바로 이런 걸 찾았어요.”` : loves === 2 ? `“이거예요! ${TAG[tag]}… ${where}에서 한참 머물렀어요.”` : loves ? `“여기 있네요, ${TAG[tag]}.”` : '';
  if (!loves) { if (z.cover !== 'polos' && Math.random() < 0.4) { haggle(z, 'less', 0, `“찾던 건 아닌데 ${R.covers[z.cover]} 표지가 예뻐요.”`); return; } wishBook.add(w.t); const t = PH(z.pages[pg]) ? tagLine(PH(z.pages[pg]).tags, 1) + ', 이것도 좋네요. ' : ''; react(false, `“${t}그런데 제가 찾던 건 아니에요.”`, '무엇을 보고 싶어 하는지 수첩에 적었어요.', c); return; }
  const r = Math.random(); if (r < 0.5) deal(z, 1, P0, loves, say); else if (r < 0.72) haggle(z, 'less', loves, say); else if (r < 0.87 && z.copies > 1) haggle(z, 'two', loves, say); else if (trade.cargo.length < 4) haggle(z, 'barter', loves, say); else haggle(z, 'less', loves, say);
}
// 흥정: 세 사람 중 한 사람쯤. 값만이 아니라 두 권, 맞바꾸기, 사진 이야기로도 풀림
function haggle(z, kind, loves, say) {
  const p = pas, P0 = priceOf(z), low = Math.max(1, Math.round(P0 * 0.7)), mid = Math.round(P0 * 0.85), two = Math.round(P0 * 1.7), g = kind === 'barter' ? BARTER[Math.floor(Math.random() * BARTER.length)] : null, ph = PH(z.pages[p.pg]); stats.haggles++; p.st = 'ask'; blip(540, 0.05, 0.05);
  const ask = kind === 'less' ? `${money(low)}에 안 될까요?` : kind === 'two' ? `친구 것까지 두 권 살게요. ${money(two)} 어때요?` : `돈 대신 제 ${GOODS[g].ko}와 바꿀래요?`, B = kind === 'less' ? [['low', `좋아요, ${money(low)}`], ['mid', `${money(mid)}까지는 어때요?`], ['story', ph ? '사진 찍던 이야기 들려주기' : '만든 이야기 들려주기'], ['full', `${money(P0)}는 받아야 해요`]] : kind === 'two' ? [['yes', `두 권에 ${money(two)}, 좋아요`], ['one', `한 권만 ${money(P0)}에`]] : [['yes', '좋아요, 바꿔요'], ['one', `${money(P0)}에 팔고 싶어요`]];
  pasBub(`<div class="card foodCard low pasar rct"><div class="cv" id="rcv"></div><div><p class="ask">${say} “${esc(ask)}”</p><div class="row">${B.map(([k, t]) => `<button class="btn" data-h="${k}">${esc(t)}</button>`).join('')}</div>${pfoot()}</div></div>`); if (p.cv) $('rcv').appendChild(p.cv);
  $('food').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const k = b.dataset.h, luck = Math.random(); if (k === 'low') deal(z, 1, low, loves, '“고마워요. 아껴 볼게요.”'); else if (k === 'mid') luck < (loves > 1 ? 0.85 : 0.6) ? deal(z, 1, mid, loves, '“그래요, 그 값이면 좋아요.”') : no(z, '“음, 오늘은 조금 부담되네요.”'); else if (k === 'full') luck < (loves > 1 ? 0.6 : 0.25) ? deal(z, 1, P0, loves, '“그럴 만하네요. 정성이 보여요.”') : no(z, '“아쉽지만 다음에 살게요.”'); else if (k === 'story') luck < (loves > 1 ? 0.9 : loves ? 0.7 : 0.45) ? deal(z, 1, P0, loves, ph ? `“${ph.meta.time}에 ${esc(ph.meta.road)}에서요? 그 이야기까지 담아 갈게요. 제값 드릴게요.”` : '“하나하나 직접 접었다고요? 제값 드릴게요.”') : no(z, '“재미있는 이야기네요. 그래도 오늘은 구경만 할게요.”'); else if (kind === 'two') k === 'yes' ? deal(z, 2, two, loves, '“하나는 친구에게 부칠 거예요.”') : deal(z, 1, P0, loves, '“그럼 한 권만 살게요.”'); else if (k === 'yes') { trade.cargo.push({ good: g, req: null, cond: 100 }); stats.barters++; deal(z, 1, 0, loves, `“좋은 교환이에요!”`, `${GOODS[g].ko}을(를) 받았어요. 짐칸에 실었어요.`); } else luck < 0.6 ? deal(z, 1, P0, loves, '“좋아요, 지갑을 찾아볼게요.”') : no(z, '“오늘은 가진 게 이것뿐이에요.”'); });
}
const no = (z, say) => { const p = pas; if (Math.random() < 0.35 && p.back.length < 2) { p.back.push({ c: p.c, z }); react(false, say, '몇 걸음 가다가 다시 돌아봤어요.', p.cv); } else react(false, say, '이번에는 팔지 못했어요.', p.cv); };
function deal(z, n, pay, loves, say, sub) { const p = pas; n = Math.min(n, z.copies); z.copies -= n; z.sold += n; p.Q.sold[z.id] = (p.Q.sold[z.id] || 0) + n; life.money += pay; p.sold += n; p.earn += pay; stats.sold += n; stats.earned += pay; trade.rep += loves > 1 ? 1.5 : 0.7; p.happy = 1; zkey = null; p.G.children.forEach(b => { if (b.userData.z) b.visible = b.userData.k < b.userData.z.copies; }); [660, 880, 1050].forEach((f, i) => setTimeout(() => blip(f, 0.1, 0.05), i * 90)); const s5 = p.Q.sold[z.id] >= 5; react(true, say, sub || `${n > 1 ? '두 권' : '한 권'} 팔았어요 · +${money(pay)}${s5 ? ' · 이 장에서는 이제 다 아는 진이에요' : ''}`, p.type === 'back' ? null : p.cv); }
function react(buy, say, sub, c) { const p = pas; pasBub(`<div class="card foodCard low pasar rct">${c ? '<div class="cv" id="rcv"></div>' : ''}<div><p class="ask">${say}</p><p class="${buy ? 'plus' : 'sub'}">${esc(sub)}</p><div class="row"><button class="btn main" id="pNext">${p.n >= PMAX ? '마무리하기' : '다음 손님'}</button>${pfoot()}</div></div></div>`); if (c) $('rcv').appendChild(c); p.st = 'react'; $('pNext').onclick = leave; }
function pasarEnd() { const p = pas; if (!p) return; p.st = 'end'; const W = [...wishBook].slice(-3), full = zines.filter(z => z.copies && (p.Q.sold[z.id] || 0) >= 5); pasBub(`<div class="card foodCard low"><h2>${esc(p.Q.ko)}에서 ${p.sold}권을 보냈어요</h2><p>${p.sold ? `번 돈 ${money(p.earn)}. 다음 종이와 기름을 살 수 있어요.` : '오늘은 이야기만 나눴어요. 사람들이 궁금해한 것을 찍어 다시 와요.'}</p>${full.length ? `<p>「${full.map(z => esc(z.title)).join('」, 「')}」는 이 마을에 널리 퍼졌어요. 남은 책은 다른 마을 파사르로 가져가요.</p>` : ''}${W.length ? `<p class="sub">사람들이 보고 싶어 한 것: ${W.map(esc).join(' / ')}</p>` : ''}<div class="row"><button class="btn main" id="foodClose">자리 정리하기</button></div></div>`); $('foodClose').onclick = closeFood; }
function endPasar() { pas = null; saveGame(); }
function updatePasar(dt, t) { const p = pas; if (!p || !p.c) return; p.t += dt; const a = loc(p.o, 8.6, 0, 2.95), b = loc(p.o, 0.35, 0, 1.95), c = loc(p.o, -8.6, 0, 2.95), g = p.c.root, k = Math.min(1, p.t / 3); if (p.st === 'come') { g.position.lerpVectors(a, b, k); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); walkAnim(p.c, true, t, 0); if (k >= 1) { p.st = 'ask'; custAsk(); }  } else if (p.st === 'leave') { g.position.lerpVectors(b, c, k); g.rotation.y = Math.atan2(c.x - b.x, c.z - b.z); walkAnim(p.c, true, t, 0); if (k >= 1) { g.visible = false; p.happy = 0; nextCust(); return; } } else { if (p.st === 'browse' && p.t > 2.6) { leave(); return; } g.position.copy(b); g.rotation.y = yawOf(p.Q.m) + Math.PI; walkAnim(p.c, false, t, 0); if (p.happy) { g.position.y += Math.abs(Math.sin(t * 7)) * 0.12; poseArm(p.c.aR, [-1.9, 0.2, -1.1], 0.2); } else poseArm(p.c.aR, [-0.5, 0, -1.4 + Math.sin(t * 3) * 0.1], 0.1); } if (p.c) g.position.y = Math.max(g.position.y, groundH(g.position.x, g.position.z)); }

// ============================================================
// 35. 우연한 장면: 때와 날씨가 맞으면 나타남
// ============================================================
const EV = R.events.map(e => ({ ...e, on: false, d: { balloon: 420, kite: 190, goat: 60, dance: 70, rainbow: 5000 }[e.id] })), EVG = {}; let fogNow = 0, rainMem = 0, bowT = 0;
{
  const G = id => { const g = new THREE.Group(); g.visible = false; scene.add(g); return EVG[id] = { g, it: [] }; }, C = [['#d9573b', '#f7efd8', '#f2c94c'], ['#2f6fa8', '#f7efd8', '#d9573b'], ['#2e9c6a', '#f2c94c', '#f7efd8'], ['#7a4a9a', '#f7a8c0', '#f7efd8'], ['#e07a2a', '#1f4a6a', '#f7efd8'], ['#c8325a', '#f2c94c', '#2f7a8a'], ['#f2c94c', '#b8322a', '#f7efd8']];
  { const B = G('balloon'); C.forEach((c, i) => { const p = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, q = new THREE.LatheGeometry([[0.7, 0], [1.3, 1], [2.9, 3.6], [3.5, 6], [3.1, 8.2], [1.7, 9.7], [0, 10.2]].map(([x, y]) => new THREE.Vector2(x, y)), 2, a, 6.283 / 16); p.push(P(q, c[k % 3], null, 0.03)); } p.push(P(new THREE.TorusGeometry(3.42, 0.09, 5, 40), c[1], M(0, 5.2, 0, 1.571, 0, 0)), P(new THREE.TorusGeometry(3.3, 0.09, 5, 40), c[0], M(0, 7.2, 0, 1.571, 0, 0))); const m = new THREE.Mesh(merge(p), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 })); m.material.emissive.set(c[0]); B.g.add(m); const s = 0.8 + (i % 3) * 0.3; m.scale.setScalar(s); B.it.push({ m, x: -1000 + Math.cos(i * 0.9 + 0.4) * (60 + i * 16), z: -860 + Math.sin(i * 0.9 + 0.4) * (55 + i * 13), ph: i * 1.7, h: 26 + (i * 13 % 48) }); }); }
  { const K = G('kite'); C.forEach((c, i) => { const s = 1.5 + (i % 3) * 0.6, a = [-s, 0, 0, 0, s * 0.8, 0.1, 0, -s * 0.5, 0.1, s, 0, 0, 0, -s * 0.5, 0.1, 0, s * 0.8, 0.1], p = [P(tris(a.slice(0, 9)), c[0]), P(tris(a.slice(9)), c[2])]; for (let k = 0; k < 9; k++) p.push(P(BOX(0.24, 0.3, 0.02), c[k % 3], M(Math.sin(k) * 0.3, -s * 0.5 - k * 0.5, 0, 0, 0, k))); const m = new THREE.Mesh(merge(p), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); K.g.add(m); const kid = buildPerson({ g: i % 2 ? 'm' : 'f', skin: '#a8784e', shirt: c[0], skirt: '#2a3a5a' }); kid.root.scale.setScalar(0.72); K.g.add(kid.root); const x = 452 + i * 9, z = 118 + (i % 3) * 11 + i * 2, L = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3()]), new THREE.LineBasicMaterial({ color: 0xf4f0e4 })); L.frustumCulled = false; K.g.add(L); K.it.push({ m, kid, L, x, z, ph: i * 1.3, h: 24 + i * 5 }); }); }
  { const A = G('goat'), cols = ['#f4efe4', '#e6dcc8', '#8a5a3a', '#3a2e28']; for (let i = 0; i < 15; i++) { const c = cols[i % 4 === 3 ? 3 : i % 5 === 2 ? 2 : i % 2], p = [P(ICO(0.3, 2), c, M(0, 0.62, 0, 0, 0, 0, 0.8, 0.85, 1.5), 0.08), P(ICO(0.13, 2), c, M(0, 0.9, 0.5, 0, 0, 0, 0.85, 1, 1.4)), P(CYL(0.09, 0.13, 0.32, 8), c, M(0, 0.78, 0.4, 0.7, 0, 0)), P(ICO(0.025, 0), '#17100c', M(0.08, 0.94, 0.56), 0), P(ICO(0.025, 0), '#17100c', M(-0.08, 0.94, 0.56), 0), P(new THREE.ConeGeometry(0.03, 0.18, 6), '#6a5a48', M(0.05, 1.08, 0.42, -0.6, 0, 0)), P(new THREE.ConeGeometry(0.03, 0.18, 6), '#6a5a48', M(-0.05, 1.08, 0.42, -0.6, 0, 0)), P(ICO(0.06, 0), c, M(0.13, 0.95, 0.42, 0, 0, 0, 1.5, 0.4, 0.7)), P(ICO(0.06, 0), c, M(-0.13, 0.95, 0.42, 0, 0, 0, 1.5, 0.4, 0.7)), P(ICO(0.05, 0), c, M(0, 0.78, -0.48, 0, 0, 0, 0.7, 1.4, 0.7))]; for (const [x, z] of [[0.13, 0.3], [-0.13, 0.3], [0.13, -0.28], [-0.13, -0.28]]) p.push(P(CYL(0.035, 0.028, 0.42, 6), c, M(x, 0.23, z)), P(CYL(0.034, 0.036, 0.05, 6), '#2a201a', M(x, 0.03, z))); const m = new THREE.Mesh(merge(p), personMat); m.castShadow = true; m.scale.setScalar(0.85 + (i % 3) * 0.12); A.g.add(m); A.it.push({ m, dx: (i % 4 - 1.5) * 1.5 + (i % 3) * 0.3, dz: -Math.floor(i / 4) * 1.9, ph: i }); } const s = buildPerson({ g: 'm', skin: '#a8784e', shirt: '#7a8a5a', skirt: '#4a3a2a', hat: 'caping' }); A.g.add(s.root); A.shep = s; }
  { const D = G('dance'); for (let i = 0; i < 7; i++) { const g = i % 3 === 0 ? 'm' : 'f', p = buildPerson({ g, skin: '#c8966a', shirt: ['#d9a02a', '#b8322a', '#2f7a5a'][i % 3], skirt: ['#7a2a3a', '#d9a02a', '#2a3a6a'][i % 3], longyi: 1, batik: 1 }); p.head.add(new THREE.Mesh(merge([P(LATHE([[0.15, 0.2], [0.17, 0.26], [0.1, 0.36], [0.03, 0.5], [0, 0.56]], 12), '#e2b33c'), P(ICO(0.03, 0), '#d9322a', M(0, 0.3, 0.15), 0), P(new THREE.ConeGeometry(0.06, 0.2, 4), '#e2b33c', M(0.16, 0.25, -0.03, 0, 0, -0.7)), P(new THREE.ConeGeometry(0.06, 0.2, 4), '#e2b33c', M(-0.16, 0.25, -0.03, 0, 0, 0.7))]), DM)); p.root.add(new THREE.Mesh(merge([P(BOX(0.12, 0.9, 0.02), '#d9322a', M(0.15, 0.6, 0.2)), P(BOX(0.12, 0.9, 0.02), '#f2c94c', M(-0.15, 0.6, 0.2))]), personMat)); D.g.add(p.root); D.it.push({ p, a: i / 7 * 6.283 }); } const l = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; l.push(P(CYL(0.06, 0.03, 0.34, 7), '#ffb648', M(296 + Math.cos(a) * 8, H(296 + Math.cos(a) * 8, 20 + Math.sin(a) * 6) + 1.5, 20 + Math.sin(a) * 6), 0)); } const lm = new THREE.Mesh(merge(l), litMat); D.g.add(lm); }
  { const B = G('rainbow'); ['#ff5a4a', '#ffa03a', '#ffe25a', '#5ac86a', '#4a9af0', '#8a5ad8'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(900 - i * 16, 8.5, 4, 90, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, fog: false, depthWrite: false })); m.renderOrder = -4; m.frustumCulled = false; B.g.add(m); }); }
}
EV.forEach(e => { const E = EVG[e.id]; e.spots = () => e.id === 'rainbow' ? [[E.g.position.x, 640, E.g.position.z]] : e.id === 'dance' ? [[296, H(296, 20) + 1.2, 20]] : e.id === 'goat' ? [[E.gx || e.g[0], 14, E.gz || e.g[1]]] : E.it.map(q => [q.m.position.x, q.m.position.y + (e.id === 'balloon' ? 6 : 0), q.m.position.z]); });
EVG.goat.it.forEach(q => HERD.push({ x: 0, z: 0, p: { root: q.m } }));
const NEAR0 = camera.near;
function updateEvents(dt, t) {
  { const n = vista && vista.head && sitting && !sitting.floor ? 0.92 : NEAR0; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } }
  terraceMesh.userData.tuft.visible = Math.hypot(camera.position.x - 545, camera.position.z - 40) < (quality ? 330 : 210);
  const h = ((hour % 24) + 24) % 24; cloudU.windT.value = t; if (wxBlend.rain > 0.5) rainMem = 30; else if (rainMem > 0) { rainMem -= dt; if (wxBlend.rain < 0.15) { rainMem = 0; bowT = 110; } } bowT = Math.max(0, bowT - dt);
  for (const e of EV) { const E = EVG[e.id], act2 = e.id === 'rainbow' ? bowT > 0 && dayF > 0.5 : h >= e.h[0] && h < e.h[1] && wxBlend.rain < 0.4, near = e.id === 'rainbow' || Math.hypot(e.g[0] - camera.position.x, e.g[1] - camera.position.z) < (e.id === 'balloon' ? 900 : 420); e.on = act2 && near; E.g.visible = e.on; if (e.id === 'goat') HERD.on = e.on; if (!e.on) continue;
    if (e.id === 'balloon') { const k = smoothstep(e.h[0], e.h[0] + 0.7, h); E.it.forEach(q => { q.m.position.set(q.x + Math.sin(t * 0.05 + q.ph) * 12, H(q.x, q.z) + q.h * k + Math.sin(t * 0.3 + q.ph) * 1.5, q.z + Math.cos(t * 0.04 + q.ph) * 10); q.m.rotation.y = t * 0.05 + q.ph; q.m.material.emissiveIntensity = (1 - dayF) * (0.5 + 0.12 * Math.sin(t * 5 + q.ph)); }); }
    else if (e.id === 'kite') E.it.forEach(q => { const y0 = groundH(q.x, q.z), x = q.x - 16 + Math.sin(t * 0.5 + q.ph) * 5, y = y0 + q.h + Math.sin(t * 0.9 + q.ph) * 2.5, z = q.z - 12 + Math.cos(t * 0.4 + q.ph) * 5; q.m.position.set(x, y, z); q.m.rotation.set(0.5, 0.5 + Math.sin(t + q.ph) * 0.3, Math.sin(t * 1.3 + q.ph) * 0.3); q.kid.root.position.set(q.x, y0, q.z); q.kid.root.rotation.y = Math.atan2(x - q.x, z - q.z); poseArm(q.kid.aR, [-2.2, 0.1, -0.4 + Math.sin(t * 3 + q.ph) * 0.2], 0.2); q.kid.head.rotation.x = -0.45; const a = q.L.geometry.attributes.position; a.setXYZ(0, q.x, y0 + 1.25, q.z); a.setXYZ(1, x, y, z); a.needsUpdate = true; });
    else if (e.id === 'goat') { const s = t % 110, k = s < 30 ? s / 30 : s < 55 ? 1 : s < 85 ? 1 - (s - 55) / 30 : 0, dir = s < 55 ? 1 : -1, C0 = E.c || (E.c = (() => { const q = roadFrac(5, 0.55); return placeAt(q.e, q.s, 0, false); })()), [ux, uz] = rightOf(C0.h), l = lerp(-15, 15, k) + dir * 4, x0 = C0.x + ux * l, z0 = C0.z + uz * l, yw = Math.atan2(ux * dir, uz * dir), cs = Math.cos(yw), sn = Math.sin(yw); E.gx = x0; E.gz = z0; const pl = (m, dx, dz, bob) => { const x = x0 + cs * dx + sn * dz, z = z0 - sn * dx + cs * dz; m.position.set(x, groundH(x, z) + bob, z); m.rotation.y = yw; }; E.it.forEach(q => pl(q.m, q.dx + Math.sin(t * 0.3 + q.ph) * 0.4, q.dz + Math.sin(t * 0.4 + q.ph * 2) * 0.5, Math.abs(Math.sin(t * 5 + q.ph)) * 0.05)); HERD.forEach(w => { w.x = w.p.root.position.x; w.z = w.p.root.position.z; }); pl(E.shep.root, 1.5, -9.4, 0); walkAnim(E.shep, true, t, 0); }
    else if (e.id === 'dance') E.it.forEach((q, i) => { const a = q.a + t * 0.16, x = 296 + Math.cos(a) * 4.6, z = 20 + Math.sin(a) * 3.4, s = Math.sin(t * 1.4 + i * 0.9); q.p.root.position.set(x, H(x, z), z); q.p.root.rotation.y = -a + s * 0.5; poseArm(q.p.aL, [-1.3 + s * 0.35, 0.9, -0.7 - s * 0.5], 0.12); poseArm(q.p.aR, [-1.3 - s * 0.35, -0.9, -0.7 + s * 0.5], 0.12); q.p.head.rotation.z = s * 0.16; q.p.lL.rotation.x = Math.max(0, s) * -0.5; q.p.lL.userData.k.rotation.x = Math.max(0, s) * 0.8; });
    else { E.g.position.set(camera.position.x - sunDir.x * 2200, -80, camera.position.z - sunDir.z * 2200); E.g.rotation.y = Math.atan2(sunDir.x, sunDir.z); E.g.children.forEach(m => m.material.opacity = 0.34 * smoothstep(0, 12, bowT)); } }
}
function openDesk() { // 만든 진 모음
  $('album').innerHTML = `<div class="card wide"><div class="hd"><h2>나의 진</h2><button class="btn main" id="dkNew">새 진 만들기</button><button class="btn" id="abClose">닫기</button></div>${zines.length ? `<div class="desk">${zines.map(z => `<div class="dz"><canvas data-c="${z.id}" ></canvas><b>${esc(z.title)}</b><span>${fmtOf(z).ko}</span><span>${z.printed ? `가방 ${z.copies}권 · 지금까지 ${z.sold}권 팔림` : ready(z) ? '인쇄 전 원고' : '아직 채우는 중'}</span><div><button class="btn" data-r="${z.id}">넘겨 보기</button>${z.printed ? '' : `<button class="btn" data-e="${z.id}">고치기</button>`}</div></div>`).join('')}</div>` : '<p>사진 다섯 장이면 여덟 쪽짜리 진을 만들 수 있어요. 아홉 가지 방식으로 접고 묶어 보세요. 복사집에서 인쇄해 파사르에서 팔아 보세요.</p>'}${wishBook.size ? `<h3>사람들이 보고 싶어 한 것</h3><ul class="wishes">${[...wishBook].slice(-8).map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}<h3>때를 맞춰야 만나는 장면 ${seenEvents.size}/${EV.length}</h3><p class="sub">${EV.map(e => seenEvents.has(e.id) ? esc(e.ko) : `? (${esc(e.hint)})`).join(' · ')}</p></div>`;
  $('album').classList.remove('hide'); $('abClose').onclick = () => $('album').classList.add('hide'); $('dkNew').onclick = () => { $('album').classList.add('hide'); openMaker(); }; for (const z of zines) thumb($('album').querySelector(`[data-c="${z.id}"]`), z, 148); $('album').querySelectorAll('[data-r]').forEach(b => b.onclick = () => openReader(zines.find(z => z.id === b.dataset.r))); $('album').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { $('album').classList.add('hide'); openMaker(zines.find(z => z.id === b.dataset.e)); });
}
$('bZine').onclick = () => zines.length ? openDesk() : openMaker();
// 22. UI 연결 · 타이틀 · 지역 선택 · 크레딧 · 낱말장
// ============================================================
let toastT = 0; function toast(msg) { const t = $('toast'); t.textContent = dn(msg); t.classList.add('show'); toastT = 3.4; }
let splashT = 0, lastSec = -1;
function splash(sec) { const S = SECS[sec]; $('splKo').textContent = S.ko; $('splLocal').textContent = S.local || ''; $('splLocal').className = R.script; $('splLatin').textContent = S.latin; $('splash').classList.add('show'); splashT = 4.5; $('secName').textContent = S.ko; $('secLocal').textContent = S.local || S.latin; $('secLocal').className = S.local ? R.script : ''; }
function clockStr() { const h = ((hour % 24) + 24) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
function syncSeg() { const setOn = (id, v) => document.querySelectorAll('#' + id + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); setOn('tsSeg', timeSpeed); setOn('wxSeg', wxMode === 'auto' ? 'auto' : wxIdx); setOn('shSeg', shadowsOn ? 1 : 0); setOn('vdSeg', VIEW_R); setOn('sndSeg', soundOn ? 1 : 0); $('hour').value = ((hour % 24) + 24) % 24; $('hourVal').textContent = clockStr(); }
function openCredits() {
  $('creditBody').innerHTML = `<h2>크레딧</h2><p class="sub">게임 속 세계는 실제 지리를 바탕으로 줄이고 다시 만든 상상의 공간이에요. 쓴 자료와 출처를 여기에 모았어요.</p>` + CFG.credits.map(c => `<h3>${esc(c.h)}</h3><ul>${c.items.map(([t, u]) => `<li>${esc(t)}${u ? ` · <a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 60))}</a>` : ''}</li>`).join('')}</ul>`).join('') + `<div class="row"><button class="btn main" id="credClose">닫기</button></div>`;
  $('credits').classList.remove('hide'); $('credClose').onclick = () => $('credits').classList.add('hide');
}
$('bAuto').onclick = () => setAuto(!auto); $('bSnap').onclick = () => photo ? setAim(true) : shoot(); $('bPhoto').onclick = () => setPhoto(!photo); $('bAuto').blur();
$('bView').onclick = () => { cockpit = !cockpit; $('bView').classList.toggle('on', cockpit); }; $('bWords').onclick = openBook; $('bMap').onclick = toggleMap;
$('exitPhoto').onclick = () => setPhoto(false); $('shutter').onclick = shoot; $('sitB').onclick = () => setCrouch(!crouch); $('portB').onclick = () => setPortrait(!portrait); $('tpv').onclick = () => setAim(false); $('tripod').onclick = () => setTripod(!tripod);
document.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => { pose = pose === +b.dataset.pose ? 0 : +b.dataset.pose; });
$('fov').oninput = e => { cam.fov = +e.target.value; };
$('setClose').onclick = () => $('settings').classList.add('hide');
$('setCredits').onclick = openCredits; $('tCredits').onclick = openCredits;
$('logClose').onclick = () => $('log').classList.add('hide'); $('bigClose').onclick = () => $('bigPhoto').classList.add('hide');
$('hour').oninput = e => { const h = +e.target.value; hour = Math.floor(hour / 24) * 24 + h; if (h >= 22 || h < 4) life.lastNight = Math.floor((hour - 12) / 24); $('hourVal').textContent = clockStr(); };
document.querySelectorAll('#tsSeg button').forEach(b => b.onclick = () => { timeSpeed = +b.dataset.v; tsIdx = Math.max(0, TS.indexOf(timeSpeed)); syncSeg(); });
document.querySelectorAll('#wxSeg button').forEach(b => b.onclick = () => { if (b.dataset.v === 'auto') wxMode = 'auto'; else { wxMode = 'fixed'; wxIdx = +b.dataset.v; } syncSeg(); });
document.querySelectorAll('#shSeg button').forEach(b => b.onclick = () => { shadowsOn = b.dataset.v === '1'; postOn = shadowsOn; quality = shadowsOn ? 1 : 0; syncSeg(); });
document.querySelectorAll('#vdSeg button').forEach(b => b.onclick = () => { VIEW_R = +b.dataset.v; syncSeg(); });
document.querySelectorAll('#sndSeg button').forEach(b => b.onclick = () => { setSound(b.dataset.v === '1'); syncSeg(); });
document.querySelectorAll('#q3 button').forEach(b => b.onclick = () => { q3 = b.dataset.v; document.querySelectorAll('#q3 button').forEach(x => x.classList.toggle('on', x === b)); });
$('logSave').onclick = async () => {
  const h = loadHist(), d = new Date(), o = resultObj(); h.push({ date: `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, region: R.ko, km: o.odoKm, q3, memo: o.memo.slice(0, 200) });
  try { localStorage.setItem('saudagar-log', JSON.stringify(h.slice(-30))); } catch (e) { } renderHistory();
  try { const db = await Promise.race([dbP, new Promise(r => setTimeout(() => r(null), 4000))]); if (!db) throw 0; await db.doc('testlogs/log-' + Date.now()).set(o); $('saveNote').textContent = '저장했어요. 이제 Claude에게 "기록 확인해 줘"라고만 하면 돼요.'; toast('기록을 저장했어요'); }
  catch (e) { $('saveNote').textContent = '이 브라우저에만 저장했어요. Claude에게 보여 주려면 결과 복사를 써 주세요.'; toast('이 브라우저에만 저장했어요'); }
};
$('logCopy').onclick = async () => { try { await navigator.clipboard.writeText(resultText()); toast('결과를 복사했어요'); } catch (e) { toast('복사가 막혀 있어요'); } };
$('bigSave').onclick = async () => { if (!window.claude?.use) { const b = await (await fetch(lastPhoto.url)).blob(); saveFile('saudagar-photo.jpg', b); return; } if (!lastPhoto) return; try { const dl = await window.claude?.use?.('downloads'); if (!dl) throw 0; const bin = atob(lastPhoto.url.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); await dl.save({ filename: `saudagar-${RID}-${lastPhoto.meta.km}km-${lastPhoto.meta.time.replace(':', '')}.jpg`, data: new Blob([u8], { type: 'image/jpeg' }) }); } catch (e) { $('bigHint').textContent = '파일 저장을 쓸 수 없어요. 이미지를 우클릭하거나 길게 눌러 저장해 주세요'; } };
// 화면 흐름: 타이틀 → 지역 선택 → (다른 지역이면 다시 불러오기) → 출발
let pickR = CHOSEN ? RID : 'java', pickG = GENDER, pickD = DOGT; const dogHash = (t, n) => `${t}-${encodeURIComponent((n || '').replace(/[-%#&]/g, '').trim().slice(0, 8))}`;
const goRegion = () => { dogPick(); $('title').classList.add('hide'); $('loading').classList.add('hide'); $('settings').classList.add('hide'); $('region').classList.remove('hide'); document.querySelectorAll('.rc').forEach(b => b.classList.toggle('on', b.dataset.r === pickR)); $('rGo').disabled = !pickR; };
$('tStart').onclick = goRegion; $('otherRegion').onclick = goRegion; $('setRegion').onclick = goRegion;
$('rBack').onclick = () => { $('region').classList.add('hide'); if (started) return; (CHOSEN ? $('loading') : $('title')).classList.remove('hide'); };
document.querySelectorAll('.rc').forEach(b => b.onclick = () => { if (b.dataset.r !== 'java') { toast('만달레이는 다음 버전에서 새 방식으로 다시 열려요'); return; } pickR = b.dataset.r; document.querySelectorAll('.rc').forEach(x => x.classList.toggle('on', x === b)); $('rGo').disabled = false; });
document.querySelectorAll('#genderSeg button').forEach(b => { b.classList.toggle('on', b.dataset.v === pickG); b.onclick = () => { pickG = b.dataset.v; document.querySelectorAll('#genderSeg button').forEach(x => x.classList.toggle('on', x === b)); }; });
const BREED = [['b', '큰 개', 'by'], ['s', '프렌치 불독', 'sy'], ['bong', '웨스티 봉식이', 'bong']], DCOL = [['y', '노랑', '#d9a860'], ['w', '하양', '#fffdf8'], ['s', '점박이', 'radial-gradient(circle at 34% 38%,#3c312e 0 24%,transparent 26%),radial-gradient(circle at 70% 68%,#3c312e 0 17%,transparent 19%),#fffdf8']], DURL = {};
function dogPick() { // 종류를 먼저, 색은 따로
  const B = $('dogs'), C = $('dogCol'), br = pickD === 'bong' ? 'bong' : pickD[0], co = pickD === 'bong' ? '' : pickD[1];
  if (!B.children.length) {
    B.innerHTML = BREED.map(([k, ko]) => `<button data-v="${k}"><img alt=""><span>${ko}</span></button>`).join(''); C.innerHTML = DCOL.map(([k, ko, bg]) => `<button data-v="${k}"><i style="background:${bg}"></i>${ko}</button>`).join(''); $('dogName').value = DOGNAME; dogPick.co = co || 'y';
    const set = v => { pickD = v; const n = $('dogName'); if (v === 'bong' && !n.value.trim()) n.value = '봉식'; else if (v !== 'bong' && n.value === '봉식') n.value = ''; dogPick(); };
    B.querySelectorAll('button').forEach(b => b.onclick = () => set(b.dataset.v === 'bong' ? 'bong' : b.dataset.v + dogPick.co)); C.querySelectorAll('button').forEach(b => b.onclick = () => { dogPick.co = b.dataset.v; if (pickD !== 'bong') set(pickD[0] + b.dataset.v); });
  }
  B.querySelectorAll('button').forEach(b => { const k = b.dataset.v, id = k === 'bong' ? k : k + dogPick.co; b.classList.toggle('on', k === br); b.querySelector('img').src = DURL[id] || (DURL[id] = dogURL(id)); });
  C.style.visibility = br === 'bong' ? 'hidden' : ''; C.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === co));
}
function dogURL(k) { const S = 200, sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(26, 1, 0.01, 9), rt = new THREE.WebGLRenderTarget(S, S, { samples: 4 }), d = buildDog(k); d.head.rotation.y = -0.15; d.root.rotation.y = 0.45; sc.background = new THREE.Color('#f3e4c4'); sc.add(d.root, new THREE.HemisphereLight(0xfff6e6, 0xb09878, 2.2)); const l = new THREE.DirectionalLight(0xfff0d8, 2.4); l.position.set(-1, 2, 2); sc.add(l); cm.position.set(0, 0.55, k[0] === 'b' && k !== 'bong' ? 2.35 : 1.95); cm.lookAt(0, k[0] === 'b' && k !== 'bong' ? 0.38 : 0.3, 0); const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.setRenderTarget(rt); renderer.render(sc, cm); const b = new Uint8Array(S * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, S, S, b); renderer.setRenderTarget(null); renderer.shadowMap.enabled = sm; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S); for (let y = 0; y < S; y++) im.data.set(b.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); rt.dispose(); return c.toDataURL('image/jpeg', 0.9); }
$('rGo').onclick = () => { const dh = dogHash(pickD, $('dogName').value); if (pickR === RID && pickG === GENDER && CHOSEN && !started && dh === dogHash(DOGT, DOGNAME)) { $('region').classList.add('hide'); $('loading').classList.remove('hide'); return; } location.hash = pickR + '-' + pickG + '-n-' + dh; location.reload(); };
$('tCont').onclick = async () => { const v = await kv.get('save'); location.hash = 'java-' + (v.gender || 'm') + '-c-' + dogHash(v.dog || 'by', v.dogName); location.reload(); };

// ============================================================
// 23. 매 프레임: 차 · 사람 · 카메라
// ============================================================
const anim = { next: 8, armRest: 0, dogLean: 0, dogLook: 0, drvLook: 0, gearT: 0, dogHappy: 0 };
const GEARS = [0, 5.5, 10.5, 15.5, 20.5], _tgt = V3(), _cp = V3(), _v1 = V3();
// 자동주행: 차가 향한 쪽으로 지금 구간을 따라가고, 갈림길에서는 안내 경로(없으면 가장 곧은 길), 느린 앞차는 추월
const AP = { e: -1, dir: 1, over: 0, overT: 0, plan: [] };
function apLook(dist, out) { // 자동주행 계획을 따라 dist 앞의 점
  let e = AP.e, dir = AP.dir, s = car.s + dist * dir, guard = 0;
  while (guard++ < 6) { const E = EDGES[e]; if (s >= 0 && s <= E.L) break; const atEnd = s > E.L, over = atEnd ? s - E.L : -s; const nx = apNext(e, atEnd); e = nx.e; dir = nx.dir; s = nx.s + over * dir; }
  roadAt(e, s, out); out.dir = dir; out.edge = e; return out;
}
function apNext(e, atEnd) {
  const E = EDGES[e], n = atEnd ? E.n1 : E.n0; let prefer = null;
  if (nav.route) { const k = nav.route.legs.findIndex(L => L.e === e); if (k >= 0 && k < nav.route.legs.length - 1) prefer = nav.route.legs[k + 1].e; }
  if (prefer == null && n >= 0) { roadAt(e, atEnd ? E.L : 0, _ap2); const h0 = _ap2.h + (atEnd ? 0 : Math.PI); let bd = 9; for (const o of NODES[n].edges) { if (o.e === e) continue; const E2 = EDGES[o.e]; roadAt(o.e, o.end === 0 ? Math.min(12, E2.L) : Math.max(0, E2.L - 12), _ap2); const h = _ap2.h + (o.end === 0 ? 0 : Math.PI), d = Math.abs(wrapA(h - h0)); if (d < bd) { bd = d; prefer = o.e; } } }
  return nextEdge(e, atEnd, prefer);
}
// 길가에 세우기 · 돌아 나가기: 곡선을 따라 저절로 움직임
let tween = null;
function startTween(x1, z1, yaw1, m1, T, then) { const d = Math.hypot(x1 - car.x, z1 - car.z); tween = { x0: car.x, z0: car.z, x1, z1, a: car.yaw, b: yaw1, m0: Math.max(d, Math.abs(car.v) * T * 0.8), m1: m1 ?? d * 0.9, t: 0, T, then, v: car.v, lx: car.x, lz: car.z }; if (auto) setAuto(false); pending = null; }
function parkSpot(q, sd, s0, dir) { for (const o of [0, 3, -3, 6, -6, 9, 12, -9, 16, -14, 20]) { const s = s0 + o * dir, E = EDGES[q.edge]; if (s < 5 || s > E.L - 5) continue; roadAt(q.edge, s, _ap2); if (RB[_ap2.i] && o !== 20) continue; const st = SECS[E.road].style, lat = sd * (st === 'malioboro' || st === 'city' ? _ap2.hw - 0.75 : _ap2.hw + 0.35), [rx, rz] = rightOf(_ap2.h), x = _ap2.x + rx * lat, z = _ap2.z + rz * lat, fx = Math.sin(_ap2.h), fz = Math.cos(_ap2.h); if ([1.2, 0, -1.2].some(k => collide(x + fx * k, z + fz * k, 0.75)) || H(x, z) < 0 || traffic.some(t => t.e >= 0 && Math.hypot(t.x - x, t.z - z) < 3 && t.v < 0.5)) continue; return { x, z, yaw: _ap2.h + (dir > 0 ? 0 : Math.PI) }; } return null; }
function parkAt(T, then) { // T가 없으면 지금 달리는 쪽 길가, 있으면 그 앞 길가
  const q = roadQuery(car.x, car.z), run = () => { car.parked = true; then && then(); }; if (!q || Math.abs(q.lat) > 14) { pending = run; return; } const Q = { edge: q.edge, s: q.s, h: q.h, lat: q.lat }, dir = Math.cos(wrapA(car.yaw - Q.h)) >= 0 ? 1 : -1; let sd = SIDE * dir, s0 = Q.s + dir * clamp(5 + Math.abs(car.v) * 1.3, 5, 26);
  if (T) { const t = roadQuery(T.x, T.z), TQ = t && { edge: t.edge, s: t.s, lat: t.lat }; if (TQ && TQ.edge === Q.edge) { sd = Math.sign(TQ.lat) || sd; const ah = (TQ.s - Q.s) * dir; s0 = ah > 3.5 ? TQ.s : ah > -5 && Math.abs(car.v) < 2 && Math.abs(Q.lat - sd * Q.lat) < 9 ? Q.s + dir * 4.5 : TQ.s; if (s0 === TQ.s && Math.abs(TQ.lat) < q.hw + 3.5) s0 -= dir * 3.2; if (ah < -3) { turnBack(() => parkAt(T, then)); return; } } else if (car.parked || Math.abs(car.v) < 0.5 && Math.hypot(T.x - car.x, T.z - car.z) < 9) { run(); return; } }
  const P = parkSpot(Q, sd, s0, dir); if (!P) { pending = run; return; } const d = Math.hypot(P.x - car.x, P.z - car.z); if (d < 1.2) { car.v = 0; run(); return; } startTween(P.x, P.z, P.yaw, d * 0.9, clamp(2.1 * d / Math.max(5, Math.abs(car.v) + 2.5), 1.3, 5), run); }
function turnBack(then) { const q = roadQuery(car.x, car.z), dir = Math.cos(wrapA(car.yaw - q.h)) >= 0 ? 1 : -1, [rx, rz] = rightOf(q.h), s1 = clamp(q.s - dir * 2, 3, EDGES[q.edge].L - 3); roadAt(q.edge, s1, _ap2); const lat = -SIDE * dir * 1.5; startTween(_ap2.x + rx * lat, _ap2.z + rz * lat, _ap2.h + (dir > 0 ? Math.PI : 0), 13, 3.4, then); tween.m0 = 13; }
function driveTo(T, name) { // 멀리 보이는 사람·가게를 누르면 그 앞까지
  if (photo) { if (Math.hypot(T.x - walkerSt.x, T.z - walkerSt.z) < 45) { const q = roadQuery(T.x, T.z), a = Math.atan2(walkerSt.x - T.x, walkerSt.z - T.z); goWalk({ x: T.x + Math.sin(a) * 3.4, z: T.z + Math.cos(a) * 3.4 }, () => { }); } else toast('차에 타면 그곳까지 저절로 달려가요'); return; }
  const t = roadQuery(T.x, T.z); if (!t) return; goal = { x: T.x, z: T.z, e: t.edge, s: t.s, label: name }; nav.t = 0; nav.route = null; nav.len = 1e9; if (!auto) setAuto(true); toast(`${name} 쪽으로 가요 · 핸들을 돌리면 멈춰요`); updateNav(0.01); const L = nav.route && nav.route.legs[0]; if (L) { const q = roadQuery(car.x, car.z), dir = Math.cos(wrapA(car.yaw - q.h)) >= 0 ? 1 : -1, wd = Math.sign(L.to - L.from) || dir; if (wd !== dir && nav.len > 10) turnBack(() => { if (goal) setAuto(true); }); } }
const _ap = { x: 0, z: 0, e: 0, h: 0, hw: 3 }, _ap2 = { x: 0, z: 0, e: 0, h: 0, hw: 3 };
function updateCar(dt) {
  const q0 = roadQuery(car.x, car.z), qd = q0 ? { s: q0.s, lat: q0.lat, hw: q0.hw, dist: q0.dist, br: RB[q0.i], edge: q0.edge, h: q0.h } : null;
  if (qd && qd.dist < 20) { car.edge = qd.edge; car.s = qd.s; stats.visited.add(qd.edge); }
  let thr = 0, brk = 0, st = 0;
  if (!photo) { if (keys.up) thr = 1; if (keys.down) brk = 1; if (keys.left) st += 1; if (keys.right) st -= 1; }
  if (pending) { if (thr || st) pending = null; else { thr = 0; brk = Math.abs(car.v) > 0.35 ? 0.9 : 0; if (Math.abs(car.v) < 0.5) { car.v = 0; const f = pending; pending = null; f(); return { thr: 0, onRoad: true, qd, yawRate: 0 }; } } }
  if (tween && (thr || st)) { const f = tween; tween = null; } if (st && auto) { setAuto(false); goal = null; } if (!auto && !tween && goal && (thr || st)) goal = null; if (Math.abs(car.v) > 0.6 && !tween) car.parked = false; if ((thr || brk) && auto) { thr = 0; brk = 0; }
  const maxSt = lerp(0.42, 0.075, clamp(Math.abs(car.v) / 28, 0, 1)); let steerTarget = st * maxSt;
  if (auto) {
    if (!qd || Math.abs(qd.lat) > 25) { setAuto(false); toast('도로에서 너무 멀어 자동주행을 껐어요 (R로 복귀)'); }
    else {
      if (AP.e !== qd.edge) { AP.e = qd.edge; AP.dir = Math.cos(wrapA(car.yaw - qd.h)) >= 0 ? 1 : -1; }
      // 앞차 확인 → 추월
      let lead = null, leadD = 1e9, beside = false, oncoming = false; const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw), wantV = autoV / 3.6;
      for (const t of traffic) { if (t.e < 0) continue; const dx = t.x - car.x, dz = t.z - car.z, ah = dx * fx + dz * fz, sd = Math.abs(dx * fz - dz * fx), same = Math.cos(wrapA(t.g.rotation.y - car.yaw)) > 0.2; if (same) { if (ah > 2 && ah < 34 && sd < (AP.over > 0.3 ? 4 : 2.2) && ah < leadD) { leadD = ah; lead = t; } if (ah > -7.5 && ah < 7 && sd < 5) beside = true; } else if (ah > -4 && ah < 48 && sd < 6) oncoming = true; }
      if (AP.overT) { if (beside) AP.was = true; if (!beside && (!lead || leadD > 30)) { AP.overT = 0; if (AP.was) stats.over = (stats.over || 0) + 1; AP.was = false; } else if (oncoming && !beside) AP.overT = 0; } else if (lead && leadD < 24 && lead.v < wantV * 0.85 && !oncoming) AP.overT = 1;
      AP.over = lerp(AP.over, AP.overT, 1 - Math.exp(-dt * 1.9));
      const look = 9 + Math.abs(car.v) * 1.1; apLook(look, _ap); const [rx, rz] = rightOf(_ap.h + (_ap.dir > 0 ? 0 : Math.PI)), lane = 1.5 - AP.over * 3.05, tx = _ap.x + rx * lane * SIDE, tz = _ap.z + rz * lane * SIDE;
      const diff = wrapA(Math.atan2(tx - car.x, tz - car.z) - car.yaw), dist = Math.hypot(tx - car.x, tz - car.z); steerTarget = clamp(Math.atan(2 * 2.35 * Math.sin(diff) / Math.max(4, dist)), -0.6, 0.6);
      const h0 = _ap.h + (_ap.dir > 0 ? 0 : Math.PI); apLook(30, _ap2); const h1 = _ap2.h + (_ap2.dir > 0 ? 0 : Math.PI), bend = Math.abs(wrapA(h1 - h0)) + Math.abs(wrapA(h0 - car.yaw));
      let vT = Math.min(wantV, clamp(20 - bend * 15, 5, 26)); if (SECS[EDGES[qd.edge].road].style === 'malioboro') vT = Math.min(vT, 8);
      if (lead && AP.over < 0.55) vT = Math.min(vT, leadD < 7 ? lead.v * 0.6 : leadD < 14 ? lead.v + 0.4 : lead.v + 3);
      for (const w of HERD.on ? villagers.concat(HERD) : villagers) { if (!w.p.root.visible) continue; const dx = w.x - car.x, dz = w.z - car.z, ah = dx * fx + dz * fz, sd = Math.abs(dx * fz - dz * fx); if (ah > 0 && ah < 12 && sd < 2.2) vT = Math.min(vT, 1.5); }
      // 목적지에 닿으면 멈춤
      if (goal && nav.route && nav.len < 30) { const G0 = goal; goal = null; setAuto(false); nav.route = null; parkAt(G0, () => { }); }
      else if (!goal && nav.route && nav.len < 14) { vT = 0; if (Math.abs(car.v) < 0.3) { setAuto(false); toast('다 왔어요. 말풍선을 눌러 보세요'); } }
      thr = car.v < vT ? clamp((vT - car.v) * 0.45, 0, 1) : 0; brk = car.v > vT + 1.2 ? clamp((car.v - vT) * 0.3, 0, 1) : 0;
    }
  } else AP.e = -1;
  const onRoad = qd && Math.abs(qd.lat) < qd.hw + 0.8, gh0 = H(car.x, car.z); baseH(car.x, car.z); const sand = !onRoad && SURF.sand > 0.4;
  let vmax = onRoad ? 26 : sand ? 16 : 14; if (life.fuel <= 0) vmax = Math.min(vmax, 3); if (life.sta < 20) vmax *= 0.75;
  let a = 0;
  if (photo) car.v *= Math.exp(-dt * 6);
  else {
    if (thr > 0) { if (car.v < -0.2) a += 8 * thr; else a += 3.9 * thr * Math.max(0, 1 - car.v / vmax); }
    if (brk > 0) { if (car.v > 0.3) a -= 8.5 * brk; else a -= 2.4 * brk * Math.max(0, 1 + car.v / 5); } // 멈춘 뒤 S를 계속 누르면 후진
  }
  a -= car.v * Math.abs(car.v) * 0.0028 + Math.sign(car.v) * (onRoad ? 0.12 : sand ? 0.5 : 0.8);
  if (!onRoad && Math.abs(car.v) > vmax) a -= (Math.abs(car.v) - vmax) * Math.sign(car.v) * 1.6;
  const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw), lx = Math.cos(car.yaw), lz = -Math.sin(car.yaw);
  const hF = groundH(car.x + fx * 1.15, car.z + fz * 1.15), hB = groundH(car.x - fx * 1.15, car.z - fz * 1.15), slope = (hF - hB) / 2.3;
  a -= 9.8 * Math.sin(Math.atan(slope)) * 0.85; car.v += a * dt;
  if (!thr && !brk && Math.abs(car.v) < 0.5 && Math.abs(slope) < 0.4) car.v = 0;
  car.brake = brk; car.steer += (steerTarget - car.steer) * Math.min(1, dt * (auto ? 5 : st ? 2.8 : 5));
  const yawRate = car.v * Math.tan(car.steer) / 2.3; car.yaw += yawRate * dt;
  let nx = car.x + fx * car.v * dt, nz = car.z + fz * car.v * dt; const tw = tween;
  if (tw) { tw.t += dt; const u0 = clamp(tw.t / tw.T, 0, 1), u = tw.v > 3 ? 1 - Math.pow(1 - u0, 1.8) : u0 * u0 * (3 - 2 * u0), u2 = u * u, u3 = u2 * u, a0 = 2 * u3 - 3 * u2 + 1, a1 = u3 - 2 * u2 + u, b0 = -2 * u3 + 3 * u2, b1 = u3 - u2; nx = a0 * tw.x0 + a1 * Math.sin(tw.a) * tw.m0 + b0 * tw.x1 + b1 * Math.sin(tw.b) * tw.m1; nz = a0 * tw.z0 + a1 * Math.cos(tw.a) * tw.m0 + b0 * tw.z1 + b1 * Math.cos(tw.b) * tw.m1; const mx = nx - car.x, mz = nz - car.z, md = Math.hypot(mx, mz); if (md > 0.004) { const ty = Math.atan2(mx, mz), dy = wrapA(ty - car.yaw); if (Math.abs(dy) < 2) { car.yaw += dy * Math.min(1, dt * 14); car.steer = clamp(dy * 4, -0.5, 0.5); } } car.v = dt > 0 ? md / dt : 0; if (u0 >= 1) { tween = null; car.v = 0; car.steer = 0; car.yaw = tw.b; if (tw.then) setTimeout(tw.then, 0); } }
  baseH(nx, nz); if (groundH(nx, nz) < -0.3 || SURF.tarn) { car.v *= -0.25; toast('물이에요!'); nx = car.x; nz = car.z; }
  let bumped = false, by = '';
  if (!tw) for (const o of [1.15, 0, -1.15]) { const hit = collide(nx + fx * o, nz + fz * o, 0.6); if (hit) { by = 'prop'; nx += hit.nx * hit.depth; nz += hit.nz * hit.depth; bumped = true; } }
  if (!tw) for (const t of traffic) { if (t.s < 0) continue; const d = Math.hypot(t.x - nx, t.z - nz), rr = t.kind === 'bike' || t.kind === 'horserider' ? 1.15 : 1.75; if (d < rr) { by = t.kind; const k = (rr - d) / (d || 1); nx += (nx - t.x) * k; nz += (nz - t.z) * k; bumped = true; t.v *= 0.3; } }
  for (const w of HERD.on ? villagers.concat(HERD) : villagers) { if (!w.p.root.visible) continue; const pp = w.p.root.position, d = Math.hypot(pp.x - nx, pp.z - nz); if (!tw && d < 1.4) { const k = (1.4 - d) / (d || 1); nx += (nx - pp.x) * k; nz += (nz - pp.z) * k; car.v = 0; if (car.bumpT <= 0) { toast('사람이 지나가요! 천천히'); car.bumpT = 2; } } }
  if (bumped && Math.abs(car.v) > 1.4) { if (car.bumpT <= 0) { stats.bumps++; stats.bumpBy[by] = (stats.bumpBy[by] || 0) + 1; toast('쿵! 조심해요'); cam.shake = Math.min(1, Math.abs(car.v) / 8); anim.dogLook = 1.5; blip(120, 0.15, 0.15); car.bumpT = 2; for (const c of trade.cargo) if (GOODS[c.good].fragile) { c.cond -= Math.abs(car.v) * 6; if (c.cond < 40 && !c.broken) { c.broken = true; toast(`앗, ${GOODS[c.good].ko}이(가) 깨졌어요…`); } } } car.v = Math.abs(car.v) > 3 ? -car.v * 0.15 : 0; }
  { const dv = Math.abs(car.v) - (car.lastV || 0); car.lastV = Math.abs(car.v); }
  car.bumpT -= dt; car.x = nx; car.z = nz;
  stats.odo += Math.abs(car.v) * dt; life.fuel = Math.max(0, life.fuel - Math.abs(car.v) * dt * (0.0138 + thr * 0.0062));
  const hFL = groundH(car.x + fx * 1.15 + lx * 0.7, car.z + fz * 1.15 + lz * 0.7), hFR = groundH(car.x + fx * 1.15 - lx * 0.7, car.z + fz * 1.15 - lz * 0.7), hBL = groundH(car.x - fx * 1.15 + lx * 0.7, car.z - fz * 1.15 + lz * 0.7), hBR = groundH(car.x - fx * 1.15 - lx * 0.7, car.z - fz * 1.15 - lz * 0.7);
  car.y = lerp(car.y, (hFL + hFR + hBL + hBR) / 4, Math.min(1, dt * 18));
  const rough = onRoad ? 0 : Math.min(1, Math.abs(car.v) / 8);
  if (rough > 0.3) for (const c of trade.cargo) if (GOODS[c.good].fragile && !c.broken) { c.cond -= dt * rough * 3; if (c.cond < 40) { c.broken = true; toast(`앗, 험한 길에서 ${GOODS[c.good].ko}이(가) 깨졌어요…`); } }
  const pT = -Math.atan((hFL + hFR - hBL - hBR) / 2 / 2.3) - a * 0.009, rT = Math.atan((hFL + hBL - hFR - hBR) / 2 / 1.4) + yawRate * car.v * 0.016;
  car.pv += ((pT - car.pitch) * 70 - car.pv * 9) * dt; car.pitch += car.pv * dt; car.rv += ((rT - car.roll) * 60 - car.rv * 8) * dt; car.roll += car.rv * dt;
  car.bv += (((Math.random() - 0.5) * 0.06 * rough - car.bounce) * 120 - car.bv * 10) * dt; car.bounce += car.bv * dt;
  car3d.position.set(car.x, car.y, car.z); car3d.rotation.y = car.yaw; body.rotation.set(car.pitch, 0, car.roll); body.position.y = car.bounce + 0.02;
  car.wheelRot += car.v * dt / 0.31; const hs = [hFL, hFR, hBL, hBR];
  wheels.forEach((w, i) => { w.position.y = clamp(hs[i] - car.y, -0.25, 0.25) + 0.31; w.rotation.x = car.wheelRot; if (i < 2) w.rotation.y = car.steer; });
  if ((!onRoad || sand) && Math.abs(car.v) > 3 && Math.random() < Math.abs(car.v) * dt * 2.5) { const sd = Math.random() < 0.5 ? 1 : -1; puff(car.x - fx * 1.4 + lx * 0.7 * sd, car.y + 0.25, car.z - fz * 1.4 + lz * 0.7 * sd, sand ? '#bdb2a0' : '#c08a5e'); }
  const v = Math.abs(car.v); let g = car.v < -0.3 ? -1 : v < 0.3 ? 0 : 1; if (g === 1) for (let k = 1; k < GEARS.length; k++) if (v > GEARS[k] - (car.gear > k ? 1.2 : 0)) g = k + 1;
  if (g !== car.gear) { if (g > 0 && car.gear >= 0 && Math.abs(g - car.gear) === 1) anim.gearT = 0.55; car.gear = g; }
  tailMat.color.setScalar(brk > 0.1 && Math.abs(car.v) > 0.3 ? 2.6 : car.v < -0.3 ? 2.0 : lerp(0.9, 1.6, 1 - dayF));
  return { thr, onRoad, qd, yawRate };
}
function dogGait(d, t, v, dt) { // 걷기는 대각선 발, 달리기는 앞뒤로 모아 뜀
  d.ph = (d.ph || 0) + dt * (v > 3.4 ? 15 : 5 + v * 3.2); const run = smoothstep(2.8, 4.2, v), a = Math.min(1, v * 0.9); d.legs.forEach((L, i) => { const ph = d.ph + lerp(i === 0 || i === 3 ? 0 : Math.PI, L.fr ? (L.x > 0 ? 0.35 : 0) : Math.PI + (L.x > 0 ? 0.35 : 0), run), s = Math.sin(ph); L.hip.rotation.x = -s * lerp(0.5, 0.95, run) * a; L.kn.rotation.x = Math.max(0, Math.cos(ph)) * lerp(0.7, 1.2, run) * a * (L.fr ? -1 : 1) * -1; });
  d.stand.rotation.x = Math.sin(d.ph) * 0.1 * run * a; d.bob = (Math.abs(Math.sin(d.ph)) * lerp(0.015, 0.1, run)) * a; d.stand.position.y = -d.drop; }
function animDog(d, t, k, wind, happy) { d.ears.forEach(({ ear, sx }, i) => { ear.rotation.x = -wind * 1.2 - Math.sin(t * (14 + i * 3)) * 0.35 * wind; ear.rotation.z = sx * (0.15 + wind * 0.35); }); d.tail.rotation.y = Math.sin(t * (happy ? 22 : 8)) * (happy ? 0.8 : 0.35); }
function updateCrew(dt, t, res) {
  const k = 1 - Math.exp(-dt * 8), sp = Math.min(1, Math.abs(car.v) / 18);
  anim.next -= dt; if (anim.next <= 0) { anim.next = 10 + Math.random() * 14; const r = Math.random(); if (r < 0.35) anim.armRest = 8 + Math.random() * 6; else if (r < 0.7) anim.dogLean = 9 + Math.random() * 6; else if (r < 0.85) anim.dogLook = 3; else anim.drvLook = 3; }
  for (const key of ['armRest', 'dogLean', 'dogLook', 'drvLook', 'gearT', 'dogHappy']) anim[key] = Math.max(0, anim[key] - dt);
  steerWheel.rotation.z = -car.steer * 4.5; const sw = car.steer * 1.2;
  poseArm(driver.aL, anim.gearT > 0 ? [-0.75, 0.5, -0.35] : [-1.05 - sw * 0.2, -0.32 + sw * 0.3, -0.45], k);
  poseArm(driver.aR, anim.armRest > 0 && anim.gearT <= 0 ? [-0.2, -0.75, -1.2] : [-1.05 + sw * 0.2, 0.32 + sw * 0.3, -0.45], k);
  gearStick.rotation.x = lerp(gearStick.rotation.x, anim.gearT > 0.2 ? (car.gear % 2 ? 0.35 : -0.35) : (car.gear % 2 ? 0.25 : -0.25), k);
  driver.head.rotation.y = lerp(driver.head.rotation.y, anim.drvLook > 0 ? 0.9 : anim.dogLook > 0 ? 0.6 : -car.steer * 0.6, k * 0.5); driver.torso.rotation.z = lerp(driver.torso.rotation.z, -res.yawRate * 0.08, k);
  const lean = anim.dogLean > 0 && Math.abs(car.v) > 2;
  dog.root.position.x = lerp(dog.root.position.x, lean ? 0.48 : 0.36, k * 0.5); dog.root.rotation.z = lerp(dog.root.rotation.z, lean ? -0.35 : 0, k * 0.5);
  dog.head.position.x = lerp(dog.head.position.x, lean ? 0.2 : 0, k * 0.5); dog.head.rotation.y = lerp(dog.head.rotation.y, anim.dogLook > 0 ? -1.0 : lean ? 0.7 : 0.3 + Math.sin(t * 0.4) * 0.45, k * 0.4);
  dog.head.rotation.z = lerp(dog.head.rotation.z, lean ? -0.3 : 0, k * 0.5); dog.head.rotation.x = lerp(dog.head.rotation.x, anim.dogHappy > 0 ? Math.sin(t * 14) * 0.2 : lean ? -0.15 : 0, k);
  animDog(dog, t, k, lean ? 1 : sp * 0.5, anim.dogHappy > 0);
  if (photo) {
    const lock = !!vista || !!walkTo || !!sitting || overlayOpen() || mm.big, auto2 = updateWalkTo(dt);
    let mx = 0, mz = 0; const yaw = tpv ? cam.yaw + cam.off : cam.wyaw; crK = lerp(crK, crouch ? 1 : 0, 1 - Math.exp(-dt * 9));
    if (!lock) { if (keys.up) mz += 1; if (keys.down) mz -= 1; if (keys.left) mx += 1; if (keys.right) mx -= 1; }
    if ((mx || mz) && crouch) setCrouch(false); const spd = keys.shift || tripod && countdown > 0 ? 6.5 : 3.4, moving = (mx || mz || auto2) ? 1 : 0;
    if (auto2 || lock) { }
    else if (moving) { if (tpv && !cam.drag) cam.yaw += wrapA(walkerSt.yaw - cam.yaw - cam.off) * dt * 0.7 * (mz < 0 ? 0 : 1);
      const l = Math.hypot(mx, mz), fwx = Math.sin(yaw), fwz = Math.cos(yaw), slx = Math.cos(yaw), slz = -Math.sin(yaw);
      let nx = walkerSt.x + (fwx * mz + slx * mx) / l * spd * dt, nz = walkerSt.z + (fwz * mz + slz * mx) / l * spd * dt;
      const hit = collide(nx, nz, 0.3); if (hit) { nx += hit.nx * hit.depth; nz += hit.nz * hit.depth; }
      if (H(nx, nz) > -0.2 && Math.hypot(nx - car.x, nz - car.z) < 180) { walkerSt.x = nx; walkerSt.z = nz; } else toast(H(nx, nz) <= -0.2 ? '물속엔 들어갈 수 없어요' : '차에서 너무 멀어요');
      walkerSt.yaw += wrapA(Math.atan2(fwx * mz + slx * mx, fwz * mz + slz * mx) - walkerSt.yaw) * Math.min(1, dt * 12);
    } else if (!tpv && !tripod) walkerSt.yaw = cam.wyaw;
    else if (tripod) { const ty = Math.atan2(tripod.x - walkerSt.x, tripod.z - walkerSt.z), ah = (walkerSt.x - tripod.x) * Math.sin(tripod.yaw) + (walkerSt.z - tripod.z) * Math.cos(tripod.yaw); if (ah > 1.3) { walkerSt.yaw += wrapA(ty - walkerSt.yaw) * Math.min(1, dt * 6); if (!cam.drag) { cam.yaw += wrapA(ty - 0.28 - cam.yaw - cam.off) * Math.min(1, dt * 2.2); } } }
    walkerSt.moving = lerp(walkerSt.moving, moving, k);
    const wp = walker.root; wp.position.set(walkerSt.x, groundH(walkerSt.x, walkerSt.z), walkerSt.z); wp.rotation.y = walkerSt.yaw;
    const ph = t * (spd > 5 ? 11 : 7), swg = Math.sin(ph) * 0.6 * walkerSt.moving; walker.lL.rotation.set(swg, 0, 0); walker.lR.rotation.set(-swg, 0, 0); walker.lL.userData.k.rotation.x = Math.max(0, -Math.sin(ph)) * 0.9 * walkerSt.moving; walker.lR.userData.k.rotation.x = Math.max(0, Math.sin(ph)) * 0.9 * walkerSt.moving;
    const still = 1 - walkerSt.moving, holdCam = !tripod && !tpv;
    const PL = pose === 1 ? [-2.6, -0.2, -0.3 + Math.sin(t * 9) * 0.4] : pose === 2 ? [-2.8, -0.3, -0.6] : pose === 3 ? [-2.9, -0.5, 0] : holdCam ? [-1.35, -0.5, -1.55] : [0, 0.1, -0.1];
    const PR2 = pose === 3 ? [-2.9, 0.5, 0] : pose === 2 ? [-0.3, 0.2, -0.3] : holdCam && !pose ? [-1.35, 0.5, -1.55] : [0, -0.1, -0.1];
    if (!sitting) { poseArm(walker.aL, PL.map((v, i) => lerp(i === 0 ? -swg * 0.6 : 0, v, still)), k); poseArm(walker.aR, PR2.map((v, i) => lerp(i === 0 ? swg * 0.6 : 0, v, still)), k); }
    walker.cam.visible = !tripod; walker.cam.position.set(0, holdCam ? 1.64 : 1.16, holdCam ? 0.3 : 0.2);
    walker.root.visible = tpv || !!tripod || !!vista; if (vista && !sitting && !walkTo && !pas && camera.position.distanceTo(wp.position) < 3.6) walker.root.visible = false;
    if (crK > 0.02 && !sitting) { wp.position.y -= 0.8 * crK; for (const [L, sg] of [[walker.lL, 1], [walker.lR, -1]]) { L.rotation.set(-1.5 * crK, 0, 0.75 * sg * crK); L.userData.k.rotation.x = 2.2 * crK; } if (walker.skirt) walker.skirt.visible = crK < 0.3; } else if (!sitting && walker.skirt) walker.skirt.visible = true;
    if (sitting) { const s = sitting; s.biteT = Math.max(0, s.biteT - dt); wp.position.set(s.x, s.y - (s.floor ? 0.8 : 0.41), s.z); wp.rotation.y = s.yaw; if (walker.skirt) walker.skirt.visible = false; if (s.floor) { walker.lL.rotation.set(-1.5, 0, 0.75); walker.lR.rotation.set(-1.5, 0, -0.75); walker.lL.userData.k.rotation.x = walker.lR.userData.k.rotation.x = 2.2; } else { walker.lL.rotation.set(-1.5, 0, 0.06); walker.lR.rotation.set(-1.5, 0, -0.06); walker.lL.userData.k.rotation.x = walker.lR.userData.k.rotation.x = 1.5; }
      const q = s.biteT > 0 ? 1 - s.biteT / s.biteL : -1, br = Math.sin(t * 1.6) * 0.03, ka = 1 - Math.exp(-dt * 11); s.snackT = Math.max(0, (s.snackT || 0) - dt);
      poseArm(walker.aL, s.snackT > 1.6 ? [-0.8, 0.5, -0.45] : s.floor ? [-0.55, -0.12, -0.75] : [-0.62, -0.16, -1.0 + br], ka); biscuit.visible = s.snackT > 1.9;
      poseArm(walker.aR, q < 0 ? (s.floor ? [-0.55 + (pas && pas.st === 'ask' ? Math.sin(t * 2.4) * 0.25 : 0), 0.12, -0.75] : [-0.66, 0.2, -1.05 + br]) : q < 0.35 ? [-0.95, 0.34, -0.72] : q < 0.85 ? [-1.05, 0.42, -2.05] : [-0.7, 0.25, -1.1], ka * 1.15); walker.head.rotation.x = lerp(walker.head.rotation.x, q >= 0 && q < 0.35 ? 0.35 : s.back ? -0.02 : s.floor ? -0.12 : 0.14, ka); walker.head.rotation.y = lerp(walker.head.rotation.y, s.snackT > 1.2 ? 0.8 : 0, ka); walker.cam.visible = false; }
    else { walker.head.rotation.x = walker.head.rotation.y = 0; biscuit.visible = false; }
    // 멍멍이는 주인 옆을 따라다님
    updateDogOut(dt, t, k);
    if (countdown > 0) { const c0 = countdown, fast = c0 < 3 ? 0.5 : 1, prev = Math.ceil(c0 / fast); countdown -= dt; const now = Math.ceil(countdown / fast), C = $('count'); C.classList.remove('hide'); C.textContent = Math.max(1, Math.ceil(countdown)); C.classList.toggle('hot', countdown < 3); tripodLamp.visible = (countdown * (countdown < 3 ? 4 : 1)) % 1 > 0.5; if (now !== prev && now > 0) { blip(countdown < 3 ? 1500 : 1050, 0.05, 0.06); C.classList.remove('pop'); void C.offsetWidth; C.classList.add('pop'); }
      if (c0 >= 1.1 && countdown < 1.1 && !pose && !crouch && walkerSt.moving < 0.3) pose = 1 + Math.floor(Math.random() * 3); if (countdown <= 0) { countdown = 0; C.classList.add('hide'); tripodLamp.visible = false; wantShot = true; shotKind = 'tripod'; } }
  }
}
const biscuit = new THREE.Mesh(merge([P(CYL(0.016, 0.016, 0.07, 8), '#c98f4a', M(0, 0, 0, Math.PI / 2, 0, 0)), P(ICO(0.022, 1), '#c98f4a', M(0.012, 0, 0.035)), P(ICO(0.022, 1), '#c98f4a', M(-0.012, 0, 0.035)), P(ICO(0.022, 1), '#c98f4a', M(0.012, 0, -0.035)), P(ICO(0.022, 1), '#c98f4a', M(-0.012, 0, -0.035))]), solidMat); biscuit.position.set(0, -0.34, 0.03); biscuit.visible = false; walker.aL.el.add(biscuit);
// 멍멍이: 곁에서 걷고, 멀어지면 달려오고, 쉬는 동안 냄새를 맡거나 신나서 돌고, 오래 있으면 앉음
const DG = { mode: 'follow', idle: 0, t: 0, tx: 0, tz: 0, v: 0, a: 0, next: 5 };
function updateDogOut(dt, t, k) {
  const d = dogOut, p = d.root.position; DG.t += dt;
  if (sitting) { const s = sitting, sn = s.snackT || 0, near = sn > 0, gx = near ? lerp(s.x, s.dogP?.x ?? p.x, 0.97) : s.dogP?.x ?? p.x, gz = near ? lerp(s.z, s.dogP?.z ?? p.z, 0.97) : s.dogP?.z ?? p.z; p.x = lerp(p.x, gx, 1 - Math.exp(-dt * 6)); p.z = lerp(p.z, gz, 1 - Math.exp(-dt * 6)); const up = sn > 1.5; if (!!d.st !== up) d.pose(up ? 1 : 0); const y0 = (s.dogP?.y ?? s.y) + (s.floor ? 0.06 : 0.05); p.y = y0 + (sn > 2 ? Math.abs(Math.sin(t * 9)) * 0.14 : 0); if (up) dogGait(d, t, 0.2, dt); d.stand.rotation.x = up ? -0.16 : 0; d.root.rotation.y += wrapA(Math.atan2(s.x - p.x, s.z - p.z) - d.root.rotation.y) * Math.min(1, dt * 7);
    d.head.rotation.x = sn > 1.5 ? -0.45 : sn > 0 ? Math.sin(t * 17) * 0.13 + 0.1 : s.no > 0 ? 0 : -0.12; d.head.rotation.z = s.no > 0 ? 0.42 : 0; if (s.no > 0) s.no -= dt; animDog(d, t, k, 0, sn > 0 || !s.floor && s.biteT > 0); return; }
  const ox = walkerSt.x - Math.cos(walkerSt.yaw) * 0.9, oz = walkerSt.z + Math.sin(walkerSt.yaw) * 0.9, od = Math.hypot(ox - p.x, oz - p.z), moving = walkerSt.moving > 0.3; if (moving) DG.idle = 0; else DG.idle += dt;
  if (DG.mode !== 'follow' && (moving && od > 5 || DG.t > DG.dur || pose || tripod)) { DG.mode = 'follow'; DG.t = 0; DG.next = 6 + Math.random() * 7; }
  if (DG.mode === 'follow' && !moving && !pose && !tripod && DG.idle > DG.next) { DG.mode = Math.random() < 0.45 ? 'zoom' : 'sniff'; DG.t = 0; DG.idle = 0; DG.dur = DG.mode === 'zoom' ? 4.2 : 6; DG.a = Math.atan2(p.x - walkerSt.x, p.z - walkerSt.z); const a = Math.random() * 6.28; DG.tx = walkerSt.x + Math.sin(a) * 3.2; DG.tz = walkerSt.z + Math.cos(a) * 3.2; if (DG.mode === 'zoom') blip(900, 0.06, 0.04); }
  let tx = ox, tz = oz, vmax = od > 3 ? 5.6 : od > 1.2 || moving ? 3.2 : 1.6, stop = 0.35;
  if (DG.mode === 'zoom') { DG.a += dt * 2.3; tx = walkerSt.x + Math.sin(DG.a) * 2.7; tz = walkerSt.z + Math.cos(DG.a) * 2.7; vmax = 6; stop = 0.05; } else if (DG.mode === 'sniff') { tx = DG.tx; tz = DG.tz; vmax = 1.5; }
  let dx = tx - p.x, dz = tz - p.z, dd = Math.hypot(dx, dz), want = dd > stop ? Math.min(vmax, dd * 3.2) : 0; DG.v = lerp(DG.v, want, 1 - Math.exp(-dt * 7));
  if (DG.v > 0.15 && dd > 0.01) { const m = Math.min(dd, DG.v * dt), nx = p.x + dx / dd * m, nz = p.z + dz / dd * m, hit = collide(nx, nz, 0.2); p.x = nx + (hit ? hit.nx * hit.depth : 0); p.z = nz + (hit ? hit.nz * hit.depth : 0); d.root.rotation.y += wrapA(Math.atan2(dx, dz) - d.root.rotation.y) * Math.min(1, dt * 10); }
  else d.root.rotation.y += wrapA((tripod ? Math.atan2(tripod.x - p.x, tripod.z - p.z) : walkerSt.yaw) - d.root.rotation.y) * Math.min(1, dt * 2);
  const sit = DG.v < 0.15 && DG.mode === 'follow' && (DG.idle > 2.6 || pose > 0 || !!tripod); if (!!d.st === sit) d.pose(sit ? 0 : 1); if (d.st) dogGait(d, t, DG.v, dt); p.y = groundH(p.x, p.z) + (d.st ? d.bob || 0 : 0);
  const sniff = DG.mode === 'sniff' && DG.v < 0.4; d.head.rotation.x = lerp(d.head.rotation.x, sniff ? 0.75 + Math.sin(t * 9) * 0.08 : DG.v > 3 ? 0.1 : 0, k); d.head.position.y = lerp(d.head.position.y, d.st ? (sniff ? 0.44 : d.ht) - d.drop * 1 : d.hs, k); d.head.rotation.z = 0;
  animDog(d, t, k, DG.v > 3.5 ? 0.5 : 0, pose > 0 || anim.dogHappy > 0 || DG.mode === 'zoom');
}
const pipCam = new THREE.PerspectiveCamera(50, 1.6, 0.1, 4000), tripodLamp = new THREE.Mesh(ICO(0.025, 1), new THREE.MeshBasicMaterial({ color: 0xff3a20 })); tripodLamp.position.set(0.05, 1.57, 0.05); tripodLamp.visible = false; tripodMesh.add(tripodLamp);
function poseTripod(c) { const T = tripod, cp = Math.cos(T.pitch); c.position.set(T.x, T.y, T.z); c.fov = T.fov; c.lookAt(T.x + Math.sin(T.yaw) * cp, T.y + Math.sin(T.pitch), T.z + Math.cos(T.yaw) * cp); }
function tripodJoke() { const T = tripod, dx = walkerSt.x - T.x, dz = walkerSt.z - T.z, ah = dx * Math.sin(T.yaw) + dz * Math.cos(T.yaw), sd = dx * Math.cos(T.yaw) - dz * Math.sin(T.yaw), half = Math.tan(T.fov * Math.PI / 360) * (portrait ? 0.75 : camera.aspect) * ah; T.shots++; const m = ah < 0.3 ? '앗, 아무도 안 찍혔어요. 풍경은 멋져요' : Math.abs(sd) > half ? '아깝다! 한 발만 더 옆으로' : ah < 1.3 ? '너무 가까워요. 단추만 크게 찍혔어요' : walkerSt.moving > 0.5 ? '달리는 모습이 찍혔어요. 이것도 좋은데요?' : crouch ? '나란히 앉아서 한 장!' : ['잘 나왔어요!', '멍멍이도 카메라를 봤어요', '이 사진, 표지로 좋겠어요'][T.shots % 3]; setTimeout(() => toast(m + ' · 오른쪽 클릭으로 다시 찍기'), 900); pose = 0; }
function updateCamera(dt) {
  if (cine) { updateCine(dt); return; }
  if (vista) { const v = vista; v.t += dt; v.syo = lerp(v.syo || 0, v.yo || 0, 1 - Math.exp(-dt * 9)); v.spo = lerp(v.spo || 0, v.po || 0, 1 - Math.exp(-dt * 9)); v.szm = lerp(v.szm || 1, v.zm || 1, 1 - Math.exp(-dt * 8)); const e = 1 - Math.exp(-dt * 3.2), ox = v.pos.x - v.look.x, oy = v.pos.y - v.look.y, oz = v.pos.z - v.look.z;
    if (v.head) { _vl.copy(v.pos); camera.position.lerp(_vl, camera.position.distanceToSquared(_vl) > 600 ? 1 : e); const yw = Math.atan2(-ox, -oz) + v.syo, pt = v.spo - 0.02; _v1.set(camera.position.x + Math.sin(yw) * Math.cos(pt) * 10, camera.position.y + Math.sin(pt) * 10, camera.position.z + Math.cos(yw) * Math.cos(pt) * 10); _vlk.lerp(_v1, v.t > 1.2 ? 1 : e); }
    else { const R0 = Math.hypot(ox, oy, oz) * v.szm, yw = Math.atan2(ox, oz) + v.syo, pt = clamp(Math.asin(oy / Math.hypot(ox, oy, oz)) + v.spo, 0.04, 1.35); _vl.set(v.look.x + Math.sin(yw) * Math.cos(pt) * R0, v.look.y + Math.sin(pt) * R0, v.look.z + Math.cos(yw) * Math.cos(pt) * R0); _vl.y = Math.max(_vl.y, groundH(_vl.x, _vl.z) + 0.25); camera.position.lerp(_vl, camera.position.distanceToSquared(_vl) > 600 ? 1 : cam.drag ? Math.min(1, e * 4) : e); _vlk.lerp(v.look, e); }
    camera.lookAt(_vlk); if (Math.abs(camera.fov - v.fov) > 0.05) { camera.fov = lerp(camera.fov, v.fov, e); camera.updateProjectionMatrix(); } return; }
  const k = 1 - Math.exp(-dt * 2.6); if (!photo) cam.yaw += wrapA(car.yaw - cam.yaw) * k; cam.idle += dt;
  if (!photo && !cam.drag && !keys.space && cam.idle > 1.6) { cam.off = wrapA(cam.off) * Math.exp(-dt * 1.1); cam.pitch = lerp(cam.pitch, 0.24, 1 - Math.exp(-dt * 0.8)); cam.dist = lerp(cam.dist, 6.2, 1 - Math.exp(-dt * 0.5)); }
  cam.shake = Math.max(0, cam.shake - dt * 2.5); const sh = cam.shake * 0.15;
  if (photo && !tpv) { _cp.set(walkerSt.x, groundH(walkerSt.x, walkerSt.z) + 1.62 - 0.85 * crK, walkerSt.z); camera.position.lerp(_cp, 1 - Math.exp(-dt * 14)); camera.lookAt(camera.position.x + Math.sin(cam.wyaw) * Math.cos(cam.wpitch), camera.position.y + Math.sin(cam.wpitch), camera.position.z + Math.cos(cam.wyaw) * Math.cos(cam.wpitch)); }
  else if (photo && tpv) { const yaw = cam.yaw + cam.off; _tgt.set(walkerSt.x, groundH(walkerSt.x, walkerSt.z) + 1.4 - 0.5 * crK, walkerSt.z); const cd = 3.7 * Math.cos(cam.pitch); _cp.set(_tgt.x - Math.sin(yaw) * cd, _tgt.y + 3.7 * Math.sin(cam.pitch) + 0.2, _tgt.z - Math.cos(yaw) * cd); const gh = groundH(_cp.x, _cp.z) + 0.5; if (_cp.y < gh) _cp.y = gh; camera.position.lerp(_cp, 1 - Math.exp(-dt * 8)); camera.lookAt(_tgt); }
  else if (cockpit) { _v1.set(-0.36, 1.48, -0.3); body.localToWorld(_v1); camera.position.copy(_v1); const yaw = car.yaw + cam.off * 0.8; camera.lookAt(_v1.x + Math.sin(yaw) * 10, _v1.y + (0.24 - cam.pitch) * 4 - 0.6, _v1.z + Math.cos(yaw) * 10); stats.cockpitT += dt; }
  else { const yaw = cam.yaw + cam.off; _tgt.set(car.x, car.y + 1.05, car.z); const cd = cam.dist * Math.cos(cam.pitch); _cp.set(_tgt.x - Math.sin(yaw) * cd, _tgt.y + cam.dist * Math.sin(cam.pitch) + 0.4, _tgt.z - Math.cos(yaw) * cd); const gh = groundH(_cp.x, _cp.z) + 0.7; if (_cp.y < gh) _cp.y = gh; camera.position.lerp(_cp, camera.position.distanceToSquared(_cp) > 900 ? 1 : 1 - Math.exp(-dt * 10)); camera.position.x += (Math.random() - 0.5) * sh; camera.position.y += (Math.random() - 0.5) * sh; camera.lookAt(_tgt.x + Math.sin(cam.yaw) * 2.2, _tgt.y, _tgt.z + Math.cos(cam.yaw) * 2.2); }
  driver.headMesh.visible = !cockpit || photo; driver.torso.visible = !cockpit || photo;
  const f = photo ? (tpv ? 52 : cam.fov) : cockpit ? 62 : 52 + Math.min(8, Math.abs(car.v) * 0.25);
  if (Math.abs(camera.fov - f) > 0.05) { camera.fov = lerp(camera.fov, f, 1 - Math.exp(-dt * 4)); camera.updateProjectionMatrix(); }
}
const droneFrom = V3(), droneLook = V3();
function dronePose(t) { const a = car.yaw + Math.PI * 0.75 + t * 0.03, Rr = 230; _cp.set(car.x + Math.sin(a) * Rr, car.y + 105, car.z + Math.cos(a) * Rr); _tgt.set(car.x + Math.sin(car.yaw) * 160, car.y + 10, car.z + Math.cos(car.yaw) * 160); }
let shTick = 0; const eyeNow = () => wantShot;
const PRMAX = Math.min(devicePixelRatio, 1.35); let fpsGood = 0, upAt = -1e9, upCap = 0, fpsMs = 16, fpsHold = 0, cargoKey = null, zkey = null, lowFuel = false, autoSee = 0;
function updateGauge() { const v = Math.abs(car.v) * 3.6; $('spd').textContent = Math.round(v); $('ndSpd').setAttribute('transform', `rotate(${(-120 + Math.min(v, 120) * 2).toFixed(1)} 110 112)`); $('ndFuel').setAttribute('transform', `rotate(${(-58 + life.fuel * 1.16).toFixed(1)} 262 118)`); $('fuelLamp').classList.toggle('on', life.fuel < 22); const g = car.gear < 0 ? 'R' : car.gear === 0 ? 'N' : String(car.gear); document.querySelectorAll('#gears text').forEach(t => t.classList.toggle('on', t.dataset.g === g)); }
let mmT = 0, lastT = performance.now(), elapsed = 0, lightTimer = 0, hudTimer = 0, waterTimer = 0;
let noDraw = false;
function frame(now) {
  if (!noDraw) requestAnimationFrame(frame);
  const ms = now - lastT; if (ms < 400) fpsMs = lerp(fpsMs, ms, 0.02); if (adapt && started && !document.hidden) { fpsHold += ms; if (fpsHold > 3500) { fpsHold = 0; const now2 = performance.now(); if (fpsMs > 25) { fpsGood = 0; if (now2 - upAt < 15000) upCap++; if (PR > 1.02) setPR(Math.max(1, PR * 0.85)); else if (quality) quality = 0; else if (fpsMs > 32 && PR > 0.87) setPR(Math.max(0.85, PR * 0.9)); else if (fpsMs > 42 && postOn) postOn = false; } else if (fpsMs < 18.5 && upCap < 3) { if (++fpsGood >= 2) { fpsGood = 0; if (!postOn && shadowsOn) { postOn = true; upAt = now2; } else if (PR < 0.99) { setPR(Math.min(1, PR * 1.1)); upAt = now2; } else if (!quality && shadowsOn) { quality = 1; upAt = now2; } else if (PR < PRMAX - 0.02) { setPR(Math.min(PRMAX, PR * 1.12)); upAt = now2; } } } else fpsGood = 0; } }
  const dt = clamp((now - lastT) / 1000, 0, 0.05); lastT = now; elapsed += dt;
  updateWeather(dt); lightTimer -= dt; if (lightTimer <= 0) { applyLight(); lightTimer = 0.1; }
  let res = { thr: 0, onRoad: true, qd: null, yawRate: 0 };
  if (!started || intro > 0) {
    dronePose(elapsed);
    if (intro > 0) { intro = Math.max(0, intro - dt); const t = ease(1 - intro / 3.5); updateCamera(dt); const cp = camera.position.clone(); camera.position.copy(droneFrom).lerp(cp, t); camera.lookAt(droneLook.clone().lerp(V3(car.x, car.y + 1.05, car.z), t)); if (intro === 0) { $('hud').classList.remove('hide'); splash(0); lastSec = 0; } }
    else { camera.position.copy(_cp); camera.lookAt(_tgt); droneFrom.copy(_cp); droneLook.copy(_tgt); if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); } }
    updateChunks(car.x, car.z, 6);
  } else {
    if (!overlayOpen()) {
      res = updateCar(dt); hour += dt * timeSpeed * 24 / (CFG.dayLengthMinutes * 60);
      const h24 = ((hour % 24) + 24) % 24, nightNow = h24 >= 21.5 || h24 < 5;
      life.sta = Math.max(0, life.sta - dt * ((vista || sitting || overlayOpen() ? 0 : photo ? 1.7 : Math.abs(car.v) > 2 ? 4.2 : 1.7) / 60) * Math.max(1, timeSpeed * 0.5) * (life.nightCont && nightNow ? 3 : 1));
      stats.time += dt; if (auto) stats.autoT += dt; const v = Math.abs(car.v); if (v > 4) stats.moved = true;
      if (stats.moved && v < 0.4 && !auto && !photo) { stats.stillT += dt; if (stats.stillT > 2.5 && stats.stillT - dt <= 2.5) { stats.stops++; const S = R.sights.find(q => !book.sights.has(q.id) && sightDist(q) < q.r * 0.8); if (S && !BUB.some(b => b.show && b.el.classList.contains('near') && b.kind === 'npc')) startCine(S); } } else stats.stillT = 0;
      checkNight(); if (camp.visible && Math.hypot(car.x - camp.userData.x, car.z - camp.userData.z) > 60) camp.visible = false;
    } else if (talking) car.v = 0;
    updateCrew(dt, elapsed, res); updateCamera(dt); updateChunks(car.x, car.z, 7);
  }
  updateTraffic(dt); updateVillagers(dt, elapsed); if (vista) for (const w of villagers) if (Math.hypot(w.x - camera.position.x, w.z - camera.position.z) < 4 || Math.hypot(w.x - vista.look.x, w.z - vista.look.z) < 2.2) w.p.root.visible = false; updateDust(dt); updateSmoke(elapsed); updateEvents(dt, elapsed); updatePasar(dt, elapsed); if (started) { saveT -= dt; if (saveT <= 0 && !vista) { saveT = 40; saveGame(); } } if (started) { updateNav(dt); mmT -= dt; if (mmT <= 0) { mmT = 0.12; drawMinimap(); } }
  const fx = photo ? walkerSt.x : camera.position.x, fz = photo ? walkerSt.z : camera.position.z;
  if ((shTick = (shTick + 1) % 2) === 0 || eyeNow()) renderer.shadowMap.needsUpdate = true;
  sunL.position.set(fx + lightDir.x * 400, car.y + lightDir.y * 400, fz + lightDir.z * 400); sunL.target.position.set(fx, car.y, fz);
  sky.position.copy(camera.position); cloudU.cloudOff.value.set(elapsed * 6, elapsed * 2.5);
  waterTimer -= dt; if (waterTimer <= 0) { updateWater(elapsed, camera.position.x, camera.position.z); waterTimer = 0.05; }
  for (const c of clouds) { const rx = ((c.bx + elapsed * c.sp - camera.position.x) % 9000 + 13500) % 9000 - 4500, rz = ((c.bz - camera.position.z) % 9000 + 13500) % 9000 - 4500; c.m.position.set(camera.position.x + rx, c.y, camera.position.z + rz); c.m.rotation.y = Math.atan2(-rx, -rz); }
  for (const b of boats) { b.m.position.y = 0.05 + Math.sin(elapsed * 1.3 + b.ph) * 0.12 * (1 + WAVE); b.m.rotation.z = Math.sin(elapsed * 0.9 + b.ph) * 0.05; }
  if (camp.visible) camp.userData.fire.scale.set(1, 0.8 + Math.sin(elapsed * 17) * 0.15 + Math.sin(elapsed * 7) * 0.1, 1);
  if (rainMat.opacity > 0.01) { const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z; for (let i = 0; i < RAIN_N; i++) { let y = rainSeed[i * 3 + 1] - elapsed * 28; y = ((y % 40) + 40) % 40; const x = cx + rainSeed[i * 3], z = cz + rainSeed[i * 3 + 2], yy = cy - 12 + y; rainPos.set([x, yy, z, x + 0.05, yy + 0.8, z], i * 6); } rainGeo.attributes.position.needsUpdate = true; }
  for (const n of NPC) { const d = Math.hypot(n.x - car.x, n.z - car.z); if (d < 25 && !photo) n.person.root.rotation.y = Math.atan2(car.x - n.x, car.z - n.z); n.joy = Math.max(0, n.joy - dt); const base = groundH(n.x, n.z) + (SECS[EDGES[n.e].road].style === 'malioboro' || SECS[EDGES[n.e].road].style === 'city' ? 0.18 : 0); n.person.root.position.y = base + (n.joy > 0 ? Math.abs(Math.sin(elapsed * 9)) * 0.35 : 0); if (n.joy > 0) { poseArm(n.person.aR, [-2.7, 0.2, -0.3 + Math.sin(elapsed * 12) * 0.4], 0.3); poseArm(n.person.aL, [-2.7, -0.2, 0.3], 0.3); } else { walkAnim(n.person, false, elapsed, 0); } }
  baseH(car.x, car.z); updateAudio(res.thr, elapsed, SURF.water ? 1 : 0.4 * smoothstep(400, 60, COAST ? coastZ(car.x) - car.z : 400));
  hudTimer -= dt;
  if (hudTimer <= 0 && started) {
    hudTimer = 0.08;
    updateGauge(); $('autoTag').textContent = '자동주행 ' + autoV + 'km/h';
    $('km').textContent = '주행 ' + (stats.odo / 1000).toFixed(1) + 'km · 가 본 길 ' + visitPct() + '%'; $('progBar').style.width = visitPct() + '%';
    $('time').textContent = clockStr(); $('tspeed').textContent = timeSpeed ? '시간 ' + timeSpeed + '×' : '시간 멈춤'; $('wx').textContent = wxBlend.ko || '';
    $('money').textContent = money(life.money); $('rep').textContent = '명성 ' + Math.round(trade.rep);
    $('staBar').style.width = life.sta + '%'; $('mSta').classList.toggle('low', life.sta < 25);
    { const key = trade.cargo.map(c => c.good + (c.broken ? 'x' : '') + (c.req || '')).join('|'); if (cargoKey !== key) { cargoKey = key; $('cargo').classList.toggle('hide', !trade.cargo.length); $('cargo').innerHTML = '<h3>짐칸</h3>' + trade.cargo.map(c => `<div class="slot"><i style="background:${GOODS[c.good].color}"></i>${esc(GOODS[c.good].ko)}${c.req ? '<em>전할 것</em>' : ''}</div>`).join(''); }
      const zk = zines.length + '/' + bagN() + '/' + photos.length; if (zkey !== zk) { zkey = zk; const z = zines[zines.length - 1]; $('zpT').textContent = z ? z.title : '첫 진을 만들어 봐요'; $('zpS').textContent = z ? (z.printed ? `${fmtOf(z).ko} · ${z.sold}권 팔림` : ready(z) ? '인쇄를 기다리는 원고' : needTxt(z)) : photos.length ? `사진 ${photos.length}장이 모였어요` : '사진을 찍어 책으로 만들어요'; $('zpB').textContent = `가방 ${bagN()}/${BAG}권`; $('zpC').classList.toggle('none', !z); if (z) thumb($('zpC'), z, 110); } }
    $('vign').style.opacity = life.sta < 20 ? (0.3 + (20 - life.sta) / 30).toFixed(2) : '0';
    const jt = jobsText(); $('jobs').innerHTML = jt; $('jobs').classList.toggle('hide', !jt);
    updateCargoVis();
    const sec = res.qd ? EDGES[res.qd.edge].road : lastSec;
    if (res.qd && res.qd.dist < 40 && sec !== lastSec && sec >= 0 && intro === 0) { $('secName').textContent = SECS[sec].ko; $('secLocal').textContent = SECS[sec].local || SECS[sec].latin; $('secLocal').className = SECS[sec].local ? R.script : ''; if (lastSec !== -1) splash(sec); lastSec = sec; }
    if (life.fuel < 25 && !lowFuel) { lowFuel = true; const st = STATIONS.slice().sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z))[0]; toast(`기름이 줄었어요. 가까운 주유소는 ${dirWord(st.x, st.z)} ${fmtD(Math.hypot(st.x - car.x, st.z - car.z))} (지도의 빨간 G)`); } if (life.fuel > 40) lowFuel = false;
  }
  if (splashT > 0) { splashT -= dt; if (splashT <= 0) $('splash').classList.remove('show'); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  updateBubbles(dt); if (noDraw) return;
  const eye = wantShot && (tripod && shotKind === 'tripod' || !photo && !vista && !cine && !talking), draw = () => { if (postOn) composer.render(); else renderer.render(scene, camera); };
  if (eye) { _vl.copy(camera.position); const f0 = camera.fov, q0 = camera.quaternion.clone(), tp = photo && tripod; if (tp) { poseTripod(camera); tripodMesh.visible = false; } else { const yw = cam.yaw + cam.off; car3d.visible = false; camera.position.set(car.x + Math.sin(yw) * 0.6, car.y + 1.75, car.z + Math.cos(yw) * 0.6); camera.lookAt(camera.position.x + Math.sin(yw) * 10, camera.position.y + 1.15 - (cam.pitch - 0.2) * 5, camera.position.z + Math.cos(yw) * 10); camera.fov = 46; } camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    draw(); wantShot = false; capture(); if (tp) { tripodMesh.visible = true; tripodJoke(); } car3d.visible = true; camera.position.copy(_vl); camera.quaternion.copy(q0); camera.fov = f0; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
  draw();
  if (photo && tripod && !vista) { const W = innerWidth, w = Math.round(portrait ? 168 : 300), h = Math.round(portrait ? 224 : 188), x = W - w - 24, y = 154; pipCam.aspect = w / h; poseTripod(pipCam); pipCam.updateProjectionMatrix(); pipCam.updateMatrixWorld(); tripodMesh.visible = false; renderer.setScissorTest(true); renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.render(scene, pipCam); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, innerHeight); tripodMesh.visible = true; }
  if (wantShot) { wantShot = false; capture(); }
}

// ============================================================
// 24. 시작
// ============================================================
async function boot(data) {
  data = data || {};
  { const f = roadFrac(0, 0.03); if (data.e != null && EDGES[data.e]) placeCarAt(data.e, data.s || 0, data.dir || 1); else placeCarAt(f.e, f.s, 1); } if (data.hour != null && data.v === 6) hour = data.hour;
  cam.yaw = car.yaw; applyLight(); updateWater(0, car.x, car.z); dronePose(0); camera.position.copy(_cp); camera.lookAt(_tgt);
  let have = null; try { have = await kv.get('save'); } catch (e) { } if (hC === 'c' && have) { await loadGame(); cam.yaw = car.yaw; applyLight(); }
  $('tCont').classList.toggle('hide', !have); $('tStart').textContent = have ? '새로 시작하기' : '시작하기'; $('tStart').classList.toggle('main', !have); $('rNote').classList.toggle('hide', !have); try { if (sessionStorage.getItem('bye')) { sessionStorage.removeItem('bye'); $('tBye').classList.remove('hide'); } } catch (e) { }
  requestAnimationFrame(frame); makeSigns();
  dbP = (async () => { try { return await window.claude?.use?.('db'); } catch (e) { return null; } })(); if (!window.claude?.use) $('mLog').classList.add('hide');
  $('loadTitle').textContent = `${R.ko} · ${R.country}`; $('loadSub').innerHTML = `<span class="${R.script}">${esc(R.local)}</span> · 좌측통행 · 길 ${(ROAD_L / 1000).toFixed(1)}km · 운전자 ${GENDER === 'f' ? '여성' : '남성'}`;
  (CHOSEN ? $('loading') : $('title')).classList.remove('hide');
  const nearJobs = () => chunkJobs(car.x, car.z).filter(j => j.d < 3.3), total = nearJobs().length; let done = 0;
  await new Promise(res => { const step = () => { const t0 = performance.now(), jobs = nearJobs(); for (const j of jobs) { runJob(j); done++; if (performance.now() - t0 > 30) break; } const pct = Math.round(Math.min(1, done / total) * 100); $('loadFill').style.width = pct + '%'; $('loadTxt').textContent = `길을 만드는 중… ${pct}%`; $('tLoad').textContent = pct < 100 ? `풍경을 그리는 중… ${pct}%` : ''; if (jobs.length > 1 && done < total * 1.05) setTimeout(step, 0); else res(); }; step(); });
  $('loadTxt').textContent = resumed ? '준비됐어요 · 멈췄던 곳에서 이어 달려요' : '준비됐어요 · 안개 낀 디엥의 아침에서 출발해요'; $('tLoad').textContent = ''; $('go').disabled = false;
}
$('go').onclick = () => { $('loading').classList.add('hide'); started = true; intro = 3.5; if (!resumed) wipeSave(); if (!AC) initAudio(); if (AC && AC.state === 'suspended') AC.resume(); setSound(soundOn); syncSeg(); };
window.claude?.hot?.snapshot?.(() => ({ v: 6, e: car.edge, s: car.s, dir: Math.cos(wrapA(car.yaw - (roadAt(car.edge, car.s, _ra).h))) >= 0 ? 1 : -1, hour }));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
window.__g = { THREE, scene, groundH, updateVillagers, ACT: act, BUB, goWalk, parkAt, turnBack, driveTo, setPhoto, setTripod, setCrouch, setPortrait, setVista, dogURL, get goal() { return goal; }, get nav() { return nav; }, get tween() { return tween; }, get tripod() { return tripod; }, get countdown() { return countdown; }, BUB2: BUB, FMT, walker, dogOut, DG, bite, eatView, nextCust, haggle, offer, fmtOf, setFmt, zinePDF, sheetSide, accCanvas, popCanvas, ready, pageCanvas, priceOf, unit, villagers, cam, walkerSt, warp(n) { noDraw = true; for (let i = 0; i < n * 20; i++) frame(lastT + 50); lastT = performance.now(); noDraw = false; }, photos, zines, openMaker, openAlbum, openDesk, openReader, openPrint, openPasar, PASARS, visitShop, startEat, closeFood, setAim, saveGame, kv, autoFill, zineTags, closeMaker, capture, readScene, EV, EVG, dishURL, setPR, VEG_HI, get pas() { return pas; }, get sitting() { return sitting; }, get vista() { return vista; }, get photo() { return photo; }, set adapt(v) { adapt = v; }, set bow(v) { bowT = v; }, BUB, R, SHOPS, STATIONS, book, startCine, endCine, openShop, startEat, openBook, interact, AP, camera, scene, zoneAt, placeCarAt, get cine() { return cine; }, H, baseH, tpLL: (lon, lat, dir = 1) => { const q = snapLL(lon, lat); placeCarAt(q.e, q.s, dir); cam.yaw = car.yaw; updateChunks(car.x, car.z, 1e9); }, tp: (road, f, dir = 1) => { const q = roadFrac(road, f); placeCarAt(q.e, q.s, dir); cam.yaw = car.yaw; updateChunks(car.x, car.z, 1e9); }, nav, NODES, EDGES, SECS, villagers, findRoute, dialogAct, quizWord, LEX, toggleMap, mm, cam, car, stats, life, trade, NPC, ROAD_L, chunks, renderer, setAuto, setPhoto, setTripod, keys, anim, traffic, openDialog, get hour() { return hour; }, set hour(v) { hour = v; }, applyLight, setWx: i => { wxMode = 'fixed'; wxIdx = i; Object.assign(wxBlend, CFG.weather[i]); }, setCockpit: v => { cockpit = v; }, setTpv: v => { tpv = v; }, walkerSt, skipIntro: () => { intro = 0.01; }, RB };
}
