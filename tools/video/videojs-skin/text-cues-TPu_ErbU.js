// node_modules/.pnpm/@videojs+utils@10.7.0/node_modules/@videojs/utils/dist/predicate/predicate.js
function e(e) {
	return typeof e == "string";
}
function t(e) {
	return typeof e == "number";
}
function n(e) {
	return typeof e == "boolean";
}
function r(e) {
	return typeof e == "function";
}
function i(e) {
	return e === null;
}
function a(e) {
	return e === void 0;
}
function o(e) {
	return e == null;
}
function s(e) {
	return e instanceof Promise;
}
function c(e) {
	return typeof e == "object" && !!e;
}
function l(e, t) {
	return c(e) ? t.every((t) => r(e[t])) : !1;
}
function u(e) {
	if (!c(e)) return !1;
	let t = Object.getPrototypeOf(e);
	return t === null || t === Object.prototype;
}
function d(e) {
	return e instanceof Error && e.name === "AbortError";
}
// node_modules/.pnpm/@videojs+utils@10.7.0/node_modules/@videojs/utils/dist/object/deep-equal.js
function f(e, t) {
	if (Object.is(e, t)) return !0;
	if (Array.isArray(e) || Array.isArray(t)) return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => f(e, t[n]));
	if (!u(e) || !u(t)) return !1;
	let n = Object.keys(e).filter((t) => !a(e[t])), r = Object.keys(t).filter((e) => !a(t[e]));
	return n.length === r.length && n.every((n) => f(e[n], t[n]));
}
// node_modules/.pnpm/@videojs+core@10.7.0_@videojs+element@10.7.0_react@19.3.1/node_modules/@videojs/core/dist/default/dom/store/text-cues.js
function p(e, t = {}) {
	if (!e) return [];
	let { kind: n, duration: r } = t, i = h(r), a = Array.from(e), o = S(a);
	return a.map((e) => x(e, n, i, o));
}
function m(e, t, n = {}) {
	let r = h(n.duration), i = 0;
	for (let a of e ?? []) if (a !== t[i++] || !_(g.get(a), a, n.kind, r)) return !1;
	return i === t.length;
}
function h(e = NaN) {
	return Number.isFinite(e) && e > 0 ? e : Infinity;
}
var g = /* @__PURE__ */ new WeakMap();
function _(e, t, n, r) {
	return e ? e.kind === n && e.id === t.id && e.data === ("value" in t ? t.value : void 0) && e.cue.startTime === t.startTime && e.cue.endTime === Math.min(t.endTime, r) && e.cue.text === v(t) && e.cue.type === b(t) : !1;
}
function v(t) {
	return "text" in t && e(t.text) ? t.text : "";
}
var y = /* @__PURE__ */ new Map([["https://aomedia.org/emsg/ID3", "org.id3"]]);
function b(t) {
	if (!("value" in t) || a(t.value)) return;
	let n = "type" in t && e(t.type) && t.type ? t.type : void 0;
	return n && (y.get(n) ?? n);
}
function x(e, t, n, r) {
	let i = r(e), o = g.get(e);
	if (_(o, e, t, n) && o.cue.id === i) return o.cue;
	let s = v(e), c = "value" in e ? e.value : void 0, l = b(e), u = {
		id: i,
		startTime: e.startTime,
		endTime: Math.min(e.endTime, n),
		text: s
	};
	if (!a(c)) u.value = c, l && (u.type = l);
	else if (t === "metadata") {
		let e = C(s);
		a(e) || (u.value = e);
	}
	return g.set(e, {
		kind: t,
		id: e.id,
		data: c,
		cue: u
	}), u;
}
function S(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
	for (let n of e) n.id && t.add(n.id);
	return (e) => {
		let i = e.id || `${e.startTime}-${e.endTime}`, a = i;
		if (n.has(a) || !e.id && t.has(a)) {
			let e = r.get(i) ?? 0;
			do
				a = `${i}-${++e}`;
			while (t.has(a) || n.has(a));
			r.set(i, e);
		}
		return n.add(a), a;
	};
}
function C(e) {
	let t = e.trim();
	if (t.startsWith("{") || t.startsWith("[")) try {
		let e = JSON.parse(t);
		return c(e) ? e : void 0;
	} catch {
		return;
	}
}
function w(e, t) {
	if (!e) return t;
	let n = E(e, t) ? t : T(e, t);
	return E(e, n) ? e : n;
}
function T(e, t) {
	let n = new Map(e.map((e) => [e.id, e]));
	return t.map((e) => {
		let t = n.get(e.id);
		return t && D(t, e) ? t : e;
	});
}
function E(e, t) {
	return e.length === t.length && e.every((e, n) => e === t[n]);
}
function D(e, t) {
	return e.startTime === t.startTime && e.endTime === t.endTime && e.text === t.text && e.type === t.type && f(e.value, t.value);
}
function O(e) {
	return e.sort((e, t) => e.startTime - t.startTime || e.endTime - t.endTime);
}
function k(e, t) {
	if (e.every((e) => e.endTime > e.startTime)) return e;
	let n = Number.isFinite(t) && t > 0 ? t : void 0;
	return e.map((t, r) => t.endTime > t.startTime ? t : {
		...t,
		endTime: e[r + 1]?.startTime ?? n ?? t.endTime
	});
}
export { p as a, n as c, i as d, t as f, a as g, e as h, O as i, r as l, s as m, m as n, l as o, c as p, w as r, d as s, k as t, o as u };
