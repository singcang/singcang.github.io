(function () {
"use strict";
var canvas = document.getElementById("route"); if (!canvas) return;
var gl = canvas.getContext("webgl2", { alpha: false, antialias: true, depth: false, powerPreference: "low-power" });
if (!gl) return;
var calm = matchMedia("(prefers-reduced-motion: reduce)"), still = canvas.hasAttribute("data-still"), more = window.routeMore || [], N = 300, L = 40, K = 6 + more.length, TAU = Math.PI * 2;
var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; }
function hex(s) { var v = parseInt(s, 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }
function mix(a, b, k) { return a.map(function (x, i) { return x + (b[i] - x) * k; }); }
function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function smooth(x) { x = clamp(x); return x * x * (3 - 2 * x); }
var P = new Float32Array(N * L * K * 4), S = new Float32Array(L * K * 4);
function put(k, l, i, p, w) { var o = ((k * L + l) * N + i) * 4; P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2]; P[o + 3] = w === undefined ? 1 : w; }
function style(k, l, c, w) { var o = (k * L + l) * 4; S[o] = c[0]; S[o + 1] = c[1]; S[o + 2] = c[2]; S[o + 3] = w; }
function bezier(a, b, c, d, t) { var u = 1 - t; return [0, 1, 2].map(function (i) { return u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]; }); }
function road(dense, eye, count) {
var sum = [0], i, j, a, b, n = dense.length, m = count || N;
for (i = 1; i < n; i++) { a = dense[i - 1].p; b = dense[i].p; j = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); sum.push(sum[i - 1] + j / (5 + Math.hypot(a[0] - eye[0], a[1] - eye[1], a[2] - eye[2]))); }
var out = [], s = 0;
for (i = 0; i < m; i++) {
var want = sum[n - 1] * i / (m - 1); while (s < n - 2 && sum[s + 1] < want) s++;
var f = (want - sum[s]) / Math.max(1e-6, sum[s + 1] - sum[s]); out.push({ p: mix(dense[s].p, dense[s + 1].p, f), n: mix(dense[s].n, dense[s + 1].n, f) });
}
return out;
}
function flat(d) { var h = Math.hypot(d[0], d[2]) || 1; return [-d[2] / h, 0, d[0] / h]; }
function along(list, a, b, c, d, n) { for (var i = 0; i <= n; i++) { var p = bezier(a, b, c, d, i / n), q = bezier(a, b, c, d, Math.min(1, i / n + 0.001)), o = bezier(a, b, c, d, Math.max(0, i / n - 0.001)); list.push({ p: p, n: flat([q[0] - o[0], 0, q[2] - o[2]]) }); } }
var WARM = [hex("ffd79a"), hex("ffbe5e"), hex("ffa02e"), hex("fff0d2")], TAIL = [hex("ff2a1f"), hex("ff4a26"), hex("f0143a"), hex("ff6a2c")];
function lamp(l) { return l < L / 2 ? WARM[(l * 7) % 4] : TAIL[(l * 5) % 4]; }
(function detour() {
var yaw = 0.62, e = [-Math.cos(yaw), 0, -Math.sin(yaw)], n = [e[2] * -1, 0, e[0]], R = 3.55, B = [6.1, 0.05, -7.6], D = 2.5, d = [], i, t;
var at = function (t) { var a = t * TAU, k = R * (1 - 0.10 * Math.cos(a)); return [0, 1, 2].map(function (i) { return B[i] + e[i] * k * Math.sin(a) * 0.98 + (i === 1 ? R * 1.06 * (1 - Math.cos(a)) : 0) + n[i] * D * (t - 0.5); }); };
var s = at(0), z = at(1), back = function (p, k) { return [p[0] - e[0] * k, p[1], p[2] - e[2] * k]; };
along(d, [15, 0.05, 14], [14.5, 0.05, 6], back(s, 7), s, 90);
for (i = 1; i < 160; i++) { t = i / 160; d.push({ p: at(t), n: n }); }
along(d, z, back(z, -9), [-13, 0.05, -24], [-8.6, 0.05, -56], 90); along(d, [-8.6, 0.05, -56], [-5.2, 0.05, -80], [2, 0.05, -120], [-14, 0.05, -330], 60);
d.forEach(function (x) { if (x.n[0] * n[0] + x.n[2] * n[2] < 0) x.n = x.n.map(function (v) { return -v; }); });
var r = road(d, [0, 1.7, 9]);
for (var l = 0; l < L; l++) {
var side = l < L / 2 ? -1 : 1, lane = (l % (L / 2)) / (L / 2 - 1), o = side * (0.16 + lane * 1.12), h = 0.04 + rnd() * 0.16, f = 1 + rnd() * 3, g = rnd() * TAU, amp = 0.05 + rnd() * 0.05;
for (i = 0; i < N; i++) { var q = r[i], x = o + amp * Math.sin(i / N * TAU * f + g); put(0, l, i, [q.p[0] + q.n[0] * x, q.p[1] + h, q.p[2] + q.n[2] * x], 1); }
style(0, l, lamp(l), 0.018 + rnd() * 0.022);
}
})();
(function city() {
var way = [], turn = [[1.2, 14], [1.2, 1.5], [7.5, -2.5], [7.5, -13], [-3, -19], [-3, -40], [6, -52], [6, -160]], i, l, a = -0.16;
var tilt = function (x, z) { return [x * Math.cos(a) - z * Math.sin(a), 0.05, x * Math.sin(a) + z * Math.cos(a)]; };
for (i = 0; i < turn.length - 1; i++) {
var p = turn[i], q = turn[i + 1], m = [p[0], q[1] + (p[1] - q[1]) * 0.12], steps = 60;
for (var j = 0; j < steps; j++) { var t = j / steps, u = t * t * (3 - 2 * t), c = i % 2 ? [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * t] : [p[0], p[1] + (q[1] - p[1]) * t]; var w = tilt(c[0], c[1]); way.push({ p: w, n: [1, 0, 0] }); }
}
for (i = 1; i < way.length - 1; i++) way[i].n = flat([way[i + 1].p[0] - way[i - 1].p[0], 0, way[i + 1].p[2] - way[i - 1].p[2]]);
var r = road(way, [0, 8, 12]);
for (l = 0; l < 8; l++) { var o = (l - 3.5) * 0.085; for (i = 0; i < N; i++) put(1, l, i, [r[i].p[0] + r[i].n[0] * o, 0.09, r[i].p[2] + r[i].n[2] * o], 1); style(1, l, l % 3 ? hex("4dffe0") : hex("c8fff4"), 0.046); }
for (l = 8; l < L; l++) {
var up = l % 2, k = (l - 8) >> 1, at = up ? -30 + k * 4.1 + rnd() * 1.6 : 11 - k * (2.6 + k * 0.32) - rnd() * 1.2, bend = (rnd() - 0.5) * 2.4;
for (i = 0; i < N; i++) { var s = i / (N - 1), y = up ? 15 - s * s * 150 : -46 + s * 92, b = bend * Math.sin(s * 5 + k); put(1, l, i, up ? tilt(at + b, y) : tilt(y, at + b * 0.6), 1); }
style(1, l, k % 4 ? hex("0f8f8a") : hex("25c9bd"), k % 4 ? 0.022 : 0.034);
}
})();
(function party() {
var c = [hex("ff4d67"), hex("3f8cff"), hex("35d06a"), hex("ffc12e")], from = [[-13, 6], [13, 6], [-17, -20], [17, -20]];
for (var l = 0; l < L; l++) {
var g = l >> 2 << 2 === l ? 0 : 0, who = l % 4, k = (l >> 2) / 10 * TAU, a = from[who], rad = 0.30 + 0.10 * Math.sin(k * 3);
for (var i = 0; i < N; i++) {
var u = i / (N - 1), s = who < 2 ? 1 : -1, x = a[0] * (1 - 2 * u) + Math.sin(u * TAU * 1.5 + who) * 1.8, z = a[1] + (-9 * s) * Math.sin(u * Math.PI) * 1.2 + (who < 2 ? -4 : 4) * u, hop = Math.abs(Math.sin(u * Math.PI * (5 + who % 2) + who * 0.6)) * (3.1 - who * 0.35);
var tw = k + u * 7; put(2, l, i, [x + Math.cos(tw) * rad, 0.34 + hop + Math.sin(tw) * rad + g, z + Math.sin(tw + 1) * rad], 1);
}
style(2, l, mix(c[who], [1, 1, 1], (l >> 2) % 5 === 0 ? 0.55 : 0.04), 0.05);
}
})();
(function air() {
for (var l = 0; l < L; l++) {
var who = l >> 3 === 5 ? 0 : l % 8, k = (l / 8 | 0) / 5 * TAU, d = who % 2 ? 1 : -1, base = 2.2 + who * 0.95, deep = -4 - who * 3.1, ph = who * 1.7, rolls = 1 + who % 3;
for (var i = 0; i < N; i++) {
var u = i / (N - 1), x = d * (-26 + 52 * u), lo = smooth((u - 0.22 - who * 0.03) / 0.42) * TAU * rolls, r = 1.25 + (who % 3) * 0.55, on = Math.sin(Math.PI * smooth((u - 0.18) / 0.55));
var y = base + Math.sin(u * 5 + ph) * 1.3 + r * (1 - Math.cos(lo)) * 0.9, tw = k + u * 16, w = 0.10 + 0.05 * on;
put(3, l, i, [x - d * r * Math.sin(lo) * 1.2 + Math.cos(tw) * w, y + Math.sin(tw) * w, deep + Math.cos(u * 4 + ph) * 3 + Math.sin(lo * 0.5) * 1.5], smooth(u * 6) * smooth((1 - u) * 6));
}
style(3, l, who % 4 === 1 ? hex("ffe08a") : who % 4 === 3 ? hex("ffd0c2") : hex("ffffff"), 0.045);
}
})();
(function storm() {
for (var l = 0; l < L; l++) {
var i, u, bolt = l % 4 === 3;
if (bolt) {
var x = -15 + (l >> 2) * 3.5 + rnd() * 2, z = -9 - rnd() * 16, a = [], n = 14; for (i = 0; i <= n; i++) a.push([x + (rnd() - 0.5) * 2.6 * (1 - i / n * 0.3), 15 * (1 - i / n), z + (rnd() - 0.5) * 2]);
for (i = 0; i < N; i++) { u = i / (N - 1) * n; var s = Math.min(n - 1, u | 0); put(4, l, i, mix(a[s], a[s + 1], u - s), 0.85); }
style(4, l, (l >> 2) % 3 ? hex("b48cff") : hex("eadcff"), 0.03);
} else {
var y = 0.5 + rnd() * 6.2, zz = 3 - rnd() * 24, rise = (rnd() - 0.4) * 3.4, dir = l % 2 ? 1 : -1;
for (i = 0; i < N; i++) { u = i / (N - 1); put(4, l, i, [dir * (-30 + 60 * u), y + rise * u + Math.sin(u * Math.PI) * 0.8, zz - u * 6], 1); }
style(4, l, l % 3 === 0 ? hex("ffb03a") : l % 3 === 1 ? hex("5fd4ff") : hex("ff6ad5"), 0.032);
}
}
})();
(function home() {
for (var l = 0; l < L; l++) {
var side = l < L / 2 ? -1 : 1, lane = (l % (L / 2)) / (L / 2 - 1), o = side * (1.1 + lane * 5.2 + rnd() * 0.1), h = 0.05 + rnd() * 0.2;
for (var i = 0; i < N; i++) { var u = i / (N - 1), z = 12 - Math.pow(u, 2.2) * 320; put(5, l, i, [o + Math.sin(z * 0.021 + 0.5) * 7 - 3.4, h, z], 1); }
style(5, l, lamp(l), 0.02 + rnd() * 0.02);
}
})();
more.forEach(function (m, i) { m.draw(6 + i, { N: N, L: L, TAU: TAU, put: put, style: style, road: road, along: along, lamp: lamp, hex: hex, rnd: rnd }); });
var SKY = [
{ c: ["03152c", "0d4468", "ff9d5c", "ff8a4a", "041120"], sun: [-0.42, 0.0, -1], q: [0.10, 0.5, 15], k: 0, a: 1.3, v: 0.16 },
{ c: ["02191d", "064a4e", "1c9c93", "3fe0cc", "021417"], sun: [0.5, 0.05, -1], q: [0, 0.2, 7], k: 0, a: 1.25, v: 0.13 },
{ c: ["35104e", "a42468", "ff9b62", "ffc073", "3a0f3e"], sun: [0.35, 0.10, -1], q: [0.42, 0, 5.2], k: 0.72, a: 1.0, v: 0.2 },
{ c: ["0a3ea6", "126fd3", "8fdcff", "fff3cf", "0b4fae"], sun: [0.75, 0.62, -1], q: [0.85, 0, 5], k: 0.8, a: 0.8, v: 0.18 },
{ c: ["0f0730", "38177e", "b45cf0", "c57bff", "0c0526"], sun: [-0.3, 0.06, -1], q: [0.55, 0, 6], k: 0.05, a: 1.0, v: 0.5 },
{ c: ["02050f", "0a1a38", "2c4e86", "3a63a8", "02060f"], sun: [-0.25, -0.02, -1], q: [0, 1, 12], k: 0, a: 0.62, v: 0.14 }
].concat(more.map(function (m) { return m.sky; })).map(function (s) { s.c = s.c.map(hex); var n = Math.hypot(s.sun[0], s.sun[1], s.sun[2]); s.sun = s.sun.map(function (x) { return x / n; }); return s; });
var CAM = [
[[0, 1.75, 9.5], [1.2, 2.9, -8], 46, [0.03, -0.06], [3.2, 2.2, 17.5], [5.5, 2.9, -8], 52, [0.02, 0.40]],
[[0, 8.2, 13], [0.8, 0, -7], 46, [0, 0.06], [0.6, 9.5, 14], [1.8, 0, -7], 58, [0, 0.05]],
[[0, 3.9, 13], [0, 3.3, -6], 46, [0, -0.10], [0, 4.2, 15], [0, 2.6, -6], 62, [0, 0]],
[[0, 2.2, 13], [0, 5.4, -8], 48, [0, 0], [0, 2.4, 15], [0, 5.6, -8], 64, [0, 0]],
[[0, 2.1, 13], [0, 3.9, -8], 46, [0, 0], [0, 2.4, 15], [0, 4.2, -8], 62, [0, 0]],
[[0, 1.5, 9], [0, 2.0, -20], 46, [0, -0.22], [0, 1.7, 9], [0, 2.2, -20], 60, [0, -0.2]]
].concat(more.map(function (m) { return m.cam; }));
function program(v, f) {
var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) {
var s = gl.createShader(x[0]); gl.shaderSource(s, "#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n" + x[1]); gl.compileShader(s);
if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && window.console) console.warn(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
});
gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[a] = gl.getUniformLocation(p, a); }
return { p: p, u: u };
}
var sky = program("out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}",
"uniform vec3 X,Y,Z,C,top,mid,hor,glo,gnd,sun;uniform vec2 O;uniform vec4 q;uniform float T;in vec2 v;out vec4 o;" +
"float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
"float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}" +
"vec3 S(vec3 d){float e=max(d.y,0.);vec3 c=mix(mid,top,smoothstep(.03,.6,e));c=mix(hor,c,1.-exp(-e*q.z));float s=max(dot(d,sun),0.);c+=glo*(pow(s,10.)*.16+pow(s,60.)*.16)*exp(-e*3.);" +
"if(q.x>.001){vec2 p=vec2(d.x,d.z)/(e+.13);float f=fbm(p*.9+vec2(T*.012,3.)),g=fbm(p*.9+vec2(T*.012+.22,3.1));float a=smoothstep(.46,.80,f)*smoothstep(.0,.10,e)*(1.-smoothstep(.55,.95,e)*.6);vec3 l=mix(hor,vec3(1.),.45),k=mix(mid,hor,.35);c=mix(c,mix(k,l,clamp(.55+(f-g)*3.2,0.,1.)),a*q.x);}" +
"if(q.y>.001&&d.y>0.){vec2 p=vec2(atan(d.x,-d.z),asin(d.y))*46.,i=floor(p);float r=h(i+3.);if(r>.80){vec2 w=fract(p)-.5-(vec2(h(i+9.),h(i+17.))-.5)*.7;float b=smoothstep(.055,.0,length(w))*(r-.8)*5.*(.72+.28*sin(T*(.6+r)+r*90.));c+=b*q.y*smoothstep(.02,.3,e);}}return c;}" +
"void main(){vec3 d=normalize(Z+X*(v.x-O.x)+Y*(v.y-O.y));vec3 c;if(d.y>=0.)c=S(d);else{float t=min(C.y/-d.y,900.);vec2 g=C.xz+d.xz*t;float far=1.-exp(-t*.03),w=(fbm(g*vec2(.35,1.1)+vec2(0.,T*.10))-.5)*(1.-far*.85);vec3 m=normalize(vec3(d.x+w*.10,-d.y+abs(w)*.22,d.z));" +
"float fr=mix(.26,.92,pow(1.-min(-d.y*1.25,1.),4.));c=mix(gnd,S(m)*.86,fr);}" +
"c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)/160.;o=vec4(c,1.);}");
var line = program("const int N=" + N + ";const int L=" + L + ";uniform sampler2D P,Q;uniform mat4 M;uniform vec4 R;uniform ivec2 K;uniform float m,T,F,V,G,A;out vec4 c;out vec2 z;" +
"float r1(float x){return fract(sin(x*91.7+4.1)*4375.85);}" +
"vec4 at(int i,int l,float k){i=clamp(i,0,N-1);vec4 a=texelFetch(P,ivec2(i,K.x*L+l),0),b=texelFetch(P,ivec2(i,K.y*L+l),0);vec4 p=mix(a,b,k);float s=k*(1.-k)*4.,u=float(i)/float(N-1);p.xyz+=s*vec3(sin(u*9.+float(l)*1.3),1.1+cos(u*7.+float(l)*2.1),sin(u*8.+float(l)*.7))*1.3;p.y*=F;return p;}" +
"void main(){int i=gl_VertexID>>1,l=gl_InstanceID;float e=float(gl_VertexID&1)*2.-1.,f=float(l),u=float(i)/float(N-1),k=clamp(m*1.45-.45*r1(f),0.,1.);k=k*k*(3.-2.*k);" +
"vec4 p=at(i,l,k),a=M*vec4(p.xyz,1),n=M*vec4(at(i+1,l,k).xyz,1),b=M*vec4(at(i-1,l,k).xyz,1),s=mix(texelFetch(Q,ivec2(l,K.x),0),texelFetch(Q,ivec2(l,K.y),0),k);" +
"vec2 t=(n.xy*b.w-b.xy*n.w)*R.xy;t=length(t)>1e-6?normalize(t):vec2(1,0);vec2 y=vec2(-t.y,t.x);" +
"float w=max(a.w,.05),px=s.a*R.z/w,wide=clamp(px,.9,R.w),half_=wide*(F<0.?6.5:4.6)+1.;" +
"gl_Position=vec4(a.xy/w+y*e*half_/R.xy*2.,0,1);if(a.w<.05)gl_Position=vec4(2,2,2,1);" +
"float ph=fract(u*(1.3+r1(f+5.))-T*V*(.55+.9*r1(f+9.))+r1(f+2.)),pu=pow(ph,9.)*2.2+pow(ph,60.)*3.;" +
"float fade=smoothstep(.05,1.6,a.w)*exp(-a.w*.012)*min(1.,.35+px/.9*.65)*smoothstep(0.,.05,G*1.08-u)*smoothstep(1.,.97,u);" +
"float lead=smoothstep(.10,.0,abs(G*1.08-u))*(1.-smoothstep(.95,1.,G))*3.;c=vec4(s.rgb+.28*min(pu+lead,1.6),p.w*fade*(.30+.55*pu+lead)*A);z=vec2(e*half_/wide,float(F<0.));}",
"in vec4 c;in vec2 z;uniform float J;out vec4 o;void main(){float d=abs(z.x),a=z.y>.5?exp(-d*d*.16)*.5:smoothstep(1.2,.3,d)*.9+exp(-d*d*.34)*.13;a=clamp(a*c.a,0.,1.);o=vec4(min(c.rgb,vec3(1.25))*a,a*J);}");
if (!sky || !line) return;
function texture(w, h, d) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, d); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, gl.NEAREST); }); return t; }
var tp = texture(N, L * K, P), ts = texture(L, K, S), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
var W = 0, H = 0, scale = Math.min(devicePixelRatio || 1, 1.75), stops = [], road = [+canvas.getAttribute("data-shape") || 0], want = 0, now = 0, reveal = calm.matches ? 1 : 0, mx = 0, my = 0, px = 0, py = 0, time = 3, last = 0, slow = 0, seen = true, dirty = true, halted = false;
function size() { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); dirty = true; }
function measure() { if (still) return; stops = [].map.call(document.querySelectorAll("[data-sky]"), function (s) { var b = s.getBoundingClientRect(); return { top: b.top + scrollY, k: +s.getAttribute("data-sky") }; }); if (stops.length) road = stops.map(function (s) { return s.k; }); }
function follow() {
if (still || !stops.length) return; var y = scrollY, h = innerHeight, p = 0;
for (var i = 1; i < stops.length; i++) { var f = clamp((y + h * 0.92 - stops[i].top) / (h * 0.74)); if (f <= 0) break; p = i - 1 + f; }
want = p; dirty = true;
}
function frame(t) {
requestAnimationFrame(frame); if (!seen || document.hidden || !W) { last = t; return; }
var dt = Math.min((t - last) / 1000, 0.1); if (dt < 0.0125 && last) return; last = t;
if (calm.matches || halted) { if (!dirty) return; now = want; reveal = 1; } else { now += (want - now) * (1 - Math.exp(-dt * 6)); if (Math.abs(want - now) < 0.0005) now = want; time += dt; reveal = Math.min(1, reveal + dt / 2.6); px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3)); }
dirty = false; draw();
if (dt > 0.026) { if (++slow > 40 && scale > 0.8) { scale *= 0.8; slow = 0; size(); } } else if (slow > 0) slow -= 0.5;
}
function draw() {
var at = Math.min(road.length - 1, Math.floor(now)), a = road[at], b = road[Math.min(road.length - 1, at + 1)], f = now - at, g = calm.matches ? smooth(f) : smooth(f), A = SKY[a], B = SKY[b], asp = canvas.width / canvas.height, up = clamp((1.25 - asp) / 0.6);
var cam = function (k) { var c = CAM[k]; return [mix(c[0], c[4], up), mix(c[1], c[5], up), c[2] + (c[6] - c[2]) * up, mix(c[3], c[7], up)]; }, ca = cam(a), cb = cam(b), C = mix(ca[0], cb[0], g), D = mix(ca[1], cb[1], g), fov = ca[2] + (cb[2] - ca[2]) * g, O = mix(ca[3], cb[3], g);
C[0] += px * 0.55; C[1] += py * 0.22 + Math.sin(time * 0.23) * 0.05; if (g > 0 && g < 1) C[1] += Math.sin(g * Math.PI) * 1.1;
var Z = [D[0] - C[0], D[1] - C[1], D[2] - C[2]], n = Math.hypot(Z[0], Z[1], Z[2]); Z = Z.map(function (x) { return x / n; });
var h = Math.hypot(Z[0], Z[2]), X = [-Z[2] / h, 0, Z[0] / h], Y = [X[1] * Z[2] - X[2] * Z[1], X[2] * Z[0] - X[0] * Z[2], X[0] * Z[1] - X[1] * Z[0]], tn = Math.tan(fov * Math.PI / 360), tx = tn * asp;
var col = A.c.map(function (x, i) { return mix(x, B.c[i], g); }), sun = mix(A.sun, B.sun, g), q = mix(A.q, B.q, g), dot = function (u, v) { return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; };
gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND); gl.useProgram(sky.p); var u = sky.u;
gl.uniform3fv(u.X, X.map(function (x) { return x * tx; })); gl.uniform3fv(u.Y, Y.map(function (x) { return x * tn; })); gl.uniform3fv(u.Z, Z); gl.uniform3fv(u.C, C); gl.uniform2fv(u.O, O);
["top", "mid", "hor", "glo", "gnd"].forEach(function (k, i) { gl.uniform3fv(u[k], col[i]); }); gl.uniform3fv(u.sun, sun); gl.uniform4f(u.q, q[0], q[1], q[2], 0); gl.uniform1f(u.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3);
var fx = 1 / tx, fy = 1 / tn, tX = -dot(X, C), tY = -dot(Y, C), tZ = -dot(Z, C);
var M = new Float32Array([X[0] * fx + Z[0] * O[0], Y[0] * fy + Z[0] * O[1], 0, Z[0], X[1] * fx + Z[1] * O[0], Y[1] * fy + Z[1] * O[1], 0, Z[1], X[2] * fx + Z[2] * O[0], Y[2] * fy + Z[2] * O[1], 0, Z[2], tX * fx + tZ * O[0], tY * fy + tZ * O[1], 0, tZ]);
var solid = A.k + (B.k - A.k) * g; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, solid < 0.4 ? gl.ONE_MINUS_SRC_COLOR : gl.ONE_MINUS_SRC_ALPHA); /* light adds up at night, by day the trails cover the sky */ gl.useProgram(line.p); u = line.u;
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tp); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ts); gl.uniform1i(u.P, 0); gl.uniform1i(u.Q, 1);
gl.uniformMatrix4fv(u.M, false, M); gl.uniform4f(u.R, canvas.width, canvas.height, canvas.height / tn / 2, canvas.height * 0.014); gl.uniform2i(u.K, a, b); gl.uniform1f(u.m, f); gl.uniform1f(u.T, time); gl.uniform1f(u.V, A.v + (B.v - A.v) * g); gl.uniform1f(u.G, reveal >= 1 ? 2 : 1 - Math.pow(1 - reveal, 2.2));
gl.uniform1f(u.J, solid); var s = A.a + (B.a - A.a) * g;
gl.uniform1f(u.F, -1); gl.uniform1f(u.A, s * 0.34); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, N * 2, L);
gl.uniform1f(u.F, 1); gl.uniform1f(u.A, s); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, N * 2, L);
}
window.routeHalt = function (x) { halted = x; dirty = true; };
window.routeAt = function (k, t) { road = [Math.floor(k), Math.min(K - 1, Math.floor(k) + 1)]; now = want = k % 1; reveal = 1; if (t !== undefined) time = t; size(); draw(); };
addEventListener("resize", function () { size(); measure(); follow(); }); addEventListener("load", function () { size(); measure(); follow(); }); addEventListener("scroll", follow, { passive: true });
if (window.ResizeObserver) new ResizeObserver(function () { measure(); follow(); if (canvas.clientWidth !== W || canvas.clientHeight !== H) size(); }).observe(still ? canvas : document.body);
if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", function (e) { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
if (still && window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(canvas);
canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); seen = false; document.documentElement.classList.remove("gl"); canvas.style.visibility = "hidden"; });
size(); measure(); follow(); now = want; document.documentElement.classList.add("gl"); canvas.classList.add("on"); requestAnimationFrame(frame);
})();
