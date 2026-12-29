(function () {
"use strict";
var d = document, root = d.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, save = navigator.connection && navigator.connection.saveData, halted = calm;
function each(s, f) { [].forEach.call(d.querySelectorAll(s), f); }
function load(v) { if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute("data-src"); } }
function play(v) { if (halted || save) { v.controls = true; return; } load(v); var p = v.play(); if (p) p.catch(function () { v.controls = true; }); }
var live = [];
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target, i = live.indexOf(v); if (e.isIntersecting) { if (i < 0) live.push(v); play(v); } else { if (i >= 0) live.splice(i, 1); if (!v.paused) v.pause(); } }); }, { rootMargin: "12% 0px" });
each("video[data-src]", function (v) { io.observe(v); v.addEventListener("play", function () { load(v); }); });
var on = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("on", e.isIntersecting); }); }, { threshold: 0.15 });
each(".scene", function (s) { on.observe(s); });
} else each("video[data-src]", function (v) { load(v); v.controls = true; });
var hud = d.querySelector(".hud"), stops = [].slice.call(d.querySelectorAll("[data-name]")), parts = [].slice.call(d.querySelectorAll(".stop"));
if (hud && stops.length) {
var a = hud.querySelector("a"), far = hud.querySelector("b"), name = hud.querySelector("em"), pic = hud.querySelector("i svg"), path = pic.querySelector("path"), asked = false;
var WAY = { on: "M14 24V5M7 12l7-7 7 7", right: "M8 24V13q0-4 4-4h11M17 3l6 6-6 6", left: "M20 24V13q0-4-4-4H5M11 3 5 9l6 6", loop: "M3 23h9c7 0 10-6 10-10.500 0-4-3-7-7-7s-7 3-7 7C8 17 12 23 20 23h5M21 19l4 4-4 4", here: "M8 25V4M8 5h12l-3 4.500 3 4.500H8", up: "M20 24V11q0-6-6-6T8 11v9M3 15l5 5 5-5" }, ways = ["loop", "right", "left", "right", "on", "on", "right"];
var say = function (k, x) { return hud.getAttribute("data-" + k) || x; }, unit = function (u, n) { try { return new Intl.NumberFormat(root.lang || "en", { style: "unit", unit: u, minimumFractionDigits: n, maximumFractionDigits: n }).format; } catch (e) { return function (x) { return x.toFixed(n) + (n ? " km" : " m"); }; } }, m = unit("meter", 0), km = unit("kilometer", 1);
var metres = function (x) { return x >= 1000 ? km(Math.round(x / 100) / 10) : m(x > 300 ? Math.round(x / 50) * 50 : Math.max(10, Math.round(x / 10) * 10)); };
var draw = function () {
asked = false; var y = scrollY, h = innerHeight, end = y + h > d.body.scrollHeight - h * 0.35, i, next = null;
for (i = 0; i < stops.length; i++) { var t = stops[i].getBoundingClientRect().top; if (t > h * 0.42) { next = i; break; } }
if (end || next === null) { a.href = "#start"; far.textContent = say("here", "You have arrived"); name.textContent = say("back", "Back to the start"); path.setAttribute("d", WAY[end ? "here" : "up"]); }
else { a.href = "#" + stops[next].id; far.textContent = metres(stops[next].getBoundingClientRect().top - h * 0.1); name.textContent = stops[next].getAttribute("data-name"); path.setAttribute("d", WAY[ways[next % ways.length]]); }
parts.forEach(function (p) { var b = p.getBoundingClientRect(); if (b.bottom > -h && b.top < 2 * h) p.style.setProperty("--p", halted ? 0 : Math.max(-1, Math.min(1, (b.top + b.height / 2 - h / 2) / (h * 1.1))).toFixed(3)); });
};
var ask = function () { if (!asked) { asked = true; requestAnimationFrame(draw); } };
addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); addEventListener("load", ask); draw(); hud.classList.add("on");
}
var stop = d.querySelector(".hud button");
if (stop) {
var set = function (x) { halted = x; root.classList.toggle("halt", x); stop.setAttribute("aria-label", x ? hud.getAttribute("data-play") || "Play motion" : hud.getAttribute("data-pause") || "Pause motion"); if (window.routeHalt) window.routeHalt(x); live.forEach(function (v) { if (x) v.pause(); else { v.controls = false; play(v); } }); };
if (calm) set(true); stop.addEventListener("click", function () { set(!halted); });
}
each("[data-copy]", function (b) { b.addEventListener("click", function () { var t = d.getElementById(b.getAttribute("data-copy")).innerText.trim(), was = b.textContent; navigator.clipboard.writeText(t).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = was; }, 1600); }); }); });
})();
