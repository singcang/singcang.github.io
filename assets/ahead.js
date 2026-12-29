(function () {
"use strict";
function spline(p, closed, n) {
var out = [], m = p.length, last = closed ? m : m - 1, get = function (i) { return closed ? p[(i + m) % m] : p[Math.max(0, Math.min(m - 1, i))]; };
for (var s = 0; s < last; s++) for (var j = 0; j < n; j++) {
var t = j / n, a = get(s - 1), b = get(s), c = get(s + 1), d = get(s + 2);
out.push([0, 1].map(function (i) { return 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t); }));
}
out.push(closed ? out[0].slice() : p[m - 1].slice()); return out;
}
function far(r, a, b, c, m) { var d = [], q = m.map(function (v, i) { return v + (v - c[i]) * 0.75; }); r.along(d, a, b, c, m, 90); r.along(d, m, q, [2, 0.06, -130], [-14, 0.06, -330], 50); return d; }
function lay(r, list, count, n) { var out = []; list.forEach(function (d, i) { d.forEach(function (x) { if (x.n[0] * n[0] + x.n[2] * n[2] < 0) x.n = x.n.map(function (v) { return -v; }); }); out = out.concat(r.road(d, [0, 1.9, 9], count[i])); }); return out; }
function ring(x, y, r) { return function (u) { var a = u * Math.PI * 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }; }
function trace(list) { return function (u) { var x = (u % 1) * (list.length - 1), i = Math.min(list.length - 2, x | 0), f = x - i; return [list[i][0] + (list[i + 1][0] - list[i][0]) * f, list[i][1] + (list[i + 1][1] - list[i][1]) * f]; }; }
var half = [[4.30, -3.05], [3.42, -2.45], [2.66, -1.32], [1.62, -0.84], [0, -0.76]], side = [[5.10, -2.30], [5.02, -0.65], [4.40, 1.02], [3.36, 1.80], [2.10, 1.76], [1.05, 1.52]], flip = function (p) { return [-p[0], p[1]]; };
var PAD = half.concat(half.slice(0, 4).reverse().map(flip), side.map(flip), [[0, 1.50]], side.slice().reverse());
var horn = [[-1.5, 0.04], [-3.0, 0.42], [-4.12, 1.34], [-4.78, 2.7], [-5.0, 4.1], [-4.86, 5.2], [-4.36, 5.72], [-3.84, 5.36], [-3.72, 4.6], [-3.82, 3.9], [-3.56, 3.12], [-2.96, 2.42], [-2.1, 2.08], [-1.46, 2.24], [-1.04, 2.68]];
var YOKE = [[0, 0]].concat(horn, [[0, 2.86]], horn.slice().reverse().map(flip));
window.routeMore = [
{ /* 6: the controller */
sky: { c: ["0a0618", "2b1048", "ff6b5e", "ff9a6a", "0a0514"], sun: [0.42, 0.0, -1], q: [0.12, 0.7, 13], k: 0, a: 1.15, v: 0.15 },
cam: [[0, 2.0, 9.9], [1.0, 3.0, -8], 46, [0.02, -0.04], [4.7, 2.4, 17.5], [5.3, 3.0, -8], 52, [0, 0.40]],
draw: function (k, r) {
var yaw = 0.40, e = [-Math.cos(yaw), 0, -Math.sin(yaw)], n = [Math.sin(yaw), 0, -Math.cos(yaw)], B = [5.35, 0.06, -8.2], D = 1.7, low = 3.05, line = spline(PAD, true, 24), d = [], i, l;
var at = function (p, deep) { return [B[0] - e[0] * p[0] + n[0] * deep, B[1] + p[1] + low, B[2] - e[2] * p[0] + n[2] * deep]; };
var from = at(line[0], -D / 2), to = at(line[line.length - 1], D / 2), on = function (p, s) { return [p[0] + e[0] * s, p[1], p[2] + e[2] * s]; };
r.along(d, [16, 0.06, 13], [16.5, 0.06, 4], on(from, -6), from, 80);
var way = lay(r, [d, line.map(function (p, i) { return { p: at(p, D * (i / (line.length - 1) - 0.5)), n: n }; }), far(r, to, on(to, 9), [-13, 0.06, -26], [-8.6, 0.06, -58])], [40, 200, 60], n), R = 26;
for (l = 0; l < R; l++) {
var s = l < R / 2 ? -1 : 1, lane = (l % (R / 2)) / (R / 2 - 1), o = s * (0.10 + lane * 0.56), h = r.rnd() * 0.10, f = 1 + r.rnd() * 3, g = r.rnd() * r.TAU, amp = 0.03 + r.rnd() * 0.03;
for (i = 0; i < r.N; i++) { var q = way[i], x = o + amp * Math.sin(i / r.N * r.TAU * f + g); r.put(k, l, i, [q.p[0] + q.n[0] * x, q.p[1] + h, q.p[2] + q.n[2] * x], 1); }
r.style(k, l, r.lamp(l < R / 2 ? l : 20 + l), 0.018 + r.rnd() * 0.018);
}
var plus = [[-0.2, 0.62], [0.2, 0.62], [0.2, 0.2], [0.62, 0.2], [0.62, -0.2], [0.2, -0.2], [0.2, -0.62], [-0.2, -0.62], [-0.2, -0.2], [-0.62, -0.2], [-0.62, 0.2], [-0.2, 0.2], [-0.2, 0.62]], cross = function (z) { return trace(plus.map(function (p) { return [-3.12 + p[0] * z, 0.72 + p[1] * z]; })); };
var parts = [ring(-1.5, 0.08, 0.70), ring(-1.5, 0.08, 0.62), ring(-1.5, 0.08, 0.30), ring(1.5, 0.08, 0.70), ring(1.5, 0.08, 0.62), ring(1.5, 0.08, 0.30), cross(1), cross(0.86), ring(3.12, 1.24, 0.24), ring(3.12, 0.20, 0.24), ring(2.60, 0.72, 0.24), ring(3.64, 0.72, 0.24), ring(-0.36, 0.86, 0.10), ring(0.36, 0.86, 0.10)];
parts.forEach(function (c, j) { for (i = 0; i < r.N; i++) { var p = c(i / (r.N - 1) * 1.08 + j * 0.13); r.put(k, R + j, i, at(p, -0.62), 1); } r.style(k, R + j, r.hex(j < 6 ? "fff3dc" : j < 8 ? "ffd79a" : "ffe9c4"), j === 2 || j === 5 ? 0.026 : 0.042); });
} },
{ /* 7: the yoke, the artificial horizon between its horns, and a small plane that has just left */
sky: { c: ["0b1f4d", "2c5a9e", "ffd0a0", "fff0c8", "0b1a36"], sun: [-0.80, 0.05, -1], q: [0.55, 0.1, 8], k: 0.25, a: 1.1, v: 0.17 },
cam: [[0, 2.2, 9.8], [-1.0, 3.5, -8], 48, [-0.02, -0.02], [-4.7, 2.6, 17.5], [-5.0, 3.7, -8], 54, [0, 0.38]],
draw: function (k, r) {
var yaw = -0.32, e = [-Math.cos(yaw), 0, -Math.sin(yaw)], n = [Math.sin(yaw), 0, -Math.cos(yaw)], B = [-5.2, 0.06, -7.8], D = 1.5, line = spline(YOKE, true, 20), d = [], i, l;
var at = function (p, deep) { return [B[0] - e[0] * p[0] + n[0] * deep, B[1] + p[1], B[2] - e[2] * p[0] + n[2] * deep]; };
var from = at(line[0], -D / 2), to = at(line[line.length - 1], D / 2), on = function (p, s) { return [p[0] + e[0] * s, p[1], p[2] + e[2] * s]; };
r.along(d, [15, 0.06, 13], [14, 0.06, 2], on(from, -11), from, 90);
var way = lay(r, [d, line.map(function (p, i) { return { p: at(p, D * (i / (line.length - 1) - 0.5)), n: n }; }), far(r, to, on(to, 12), [-34, 0.06, -34], [-20, 0.06, -80])], [46, 200, 54], n), R = 20;
for (l = 0; l < R; l++) {
var s = l < R / 2 ? -1 : 1, lane = (l % (R / 2)) / (R / 2 - 1), o = s * (0.10 + lane * 0.54), h = r.rnd() * 0.10, f = 1 + r.rnd() * 3, g = r.rnd() * r.TAU, amp = 0.03 + r.rnd() * 0.03;
for (i = 0; i < r.N; i++) { var q = way[i], x = o + amp * Math.sin(i / r.N * r.TAU * f + g); r.put(k, l, i, [q.p[0] + q.n[0] * x, q.p[1] + h, q.p[2] + q.n[2] * x], 1); }
r.style(k, l, r.lamp(l < R / 2 ? l : 20 + l), 0.018 + r.rnd() * 0.018);
}
var C = [0, 5.35], tilt = 0.24, turn = function (x, y) { return [C[0] + x * Math.cos(tilt) - y * Math.sin(tilt), C[1] + x * Math.sin(tilt) + y * Math.cos(tilt)]; }, bar = function (x, y, w) { return trace([turn(x - w, y), turn(x + w, y), turn(x - w, y)]); };
var wing = trace([[-1.25, 5.35], [-0.45, 5.35], [0, 4.96], [0.45, 5.35], [1.25, 5.35], [0.45, 5.35], [0, 4.96], [-0.45, 5.35], [-1.25, 5.35]]);
var parts = [ring(C[0], C[1], 2.35), ring(C[0], C[1], 2.22), bar(0, 0, 2.2), bar(0, 0.02, 2.2), wing, wing, wing, bar(0, 0.72, 0.5), bar(0, -0.72, 0.5), bar(0, 1.36, 0.8), bar(0, -1.36, 0.8), ring(-4.36, 5.02, 0.24), ring(4.36, 5.02, 0.24), ring(0, 1.42, 0.62)];
parts.forEach(function (c, j) { for (i = 0; i < r.N; i++) r.put(k, R + j, i, at(c(i / (r.N - 1) * (j < 2 || j > 10 ? 1.08 : 0.999)), j < 11 ? 0.9 : -0.6), 1); r.style(k, R + j, r.hex(j > 3 && j < 7 ? "ffb35a" : "fff8ea"), j < 7 ? 0.07 : 0.05); });
for (l = R + parts.length; l < r.L; l++) {
var j = l - R - parts.length, tw = j / (r.L - R - parts.length) * r.TAU;
for (i = 0; i < r.N; i++) { var u = i / (r.N - 1), lo = Math.min(1, Math.max(0, (u - 0.42) / 0.30)), a = lo * lo * (3 - 2 * lo) * r.TAU, t = tw + u * 20; r.put(k, l, i, [B[0] - 9 + u * 17 + Math.sin(a) * 2.0 + Math.cos(t) * 0.1, 9.0 + u * 0.8 + Math.pow(Math.max(0, u - 0.6), 2) * 34 + 1.8 * (1 - Math.cos(a)) + Math.sin(t) * 0.1, B[2] - 5 - u * 5], Math.min(1, u * 5) * Math.min(1, (1 - u) * 9)); }
r.style(k, l, j % 4 === 1 ? r.hex("bfe9ff") : r.hex("ffffff"), 0.05);
}
} }
];
})();
