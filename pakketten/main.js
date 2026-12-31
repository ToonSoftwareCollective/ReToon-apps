// Pakketten voor ReToon. Toont de pakketten van PostNL, DHL, DPD, PDN Express,
// Dragonfly, GLS en Amazon die onderweg zijn en geeft een melding als er iets verandert. De
// gegevens komen uit Home Assistant: de integraties van ha-parcel-integrations,
// die elk pakket in dezelfde vorm in het attribuut "parcels" zetten.

const S = () => retoon.settings;

const DAYS = ["zo", "ma", "di", "wo", "do", "vr", "za"];
const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

// base: het begin van de sensornamen zoals de integraties ze zelf maken. Bij GLS
// zit de postcode in de naam: die sensoren kiest de gebruiker onder Apps.
// Let op: ReToon volgt hoogstens 64 namen per app; elke base kost er 8.
const CARRIERS = [
	{ key: "postnl", name: "PostNL", bg: "#f56900", fg: "#ffffff", base: ["postnl_account"] },
	{ key: "dhl", name: "DHL", bg: "#ffcc00", fg: "#c4000e", base: ["dhl_account"] },
	{ key: "dpd", name: "DPD", bg: "#dc0032", fg: "#ffffff", base: ["dpd_account"] },
	{ key: "pdn", name: "PDN", bg: "#0e7490", fg: "#ffffff", base: ["pdn_express"] },
	{ key: "dragonfly", name: "Dragonfly", bg: "#4f46e5", fg: "#ffffff", base: ["dragonfly"] },
	{ key: "gls", name: "GLS", bg: "#061ab1", fg: "#ffd100", base: [] },
	{ key: "amazon", name: "Amazon", bg: "#ff9900", fg: "#111111", base: ["amazon_amazon_nl", "amazon_amazon_de"] }
];

// Nederlands en Engels, naar de taal van Home Assistant
const NAMES = {
	incoming: ["inkomende_pakketten", "incoming_parcels"],
	delivered: ["bezorgde_pakketten", "delivered_parcels"]
};

const STATUS = {
	registered: { text: "Aangemeld", icon: "mdi:package-variant", color: "muted", order: 4 },
	in_transit: { text: "Onderweg", icon: "mdi:truck", color: "text", order: 3 },
	out_for_delivery: { text: "Bezorger is onderweg", icon: "mdi:truck-delivery", color: "ok", order: 0 },
	at_pickup_point: { text: "Ligt klaar om op te halen", icon: "mdi:store", color: "warn", order: 1 },
	problem: { text: "Probleem met de bezorging", icon: "mdi:alert", color: "bad", order: 2 },
	returning: { text: "Gaat terug naar de afzender", icon: "mdi:truck", color: "warn", order: 5 },
	delivered: { text: "Bezorgd", icon: "mdi:package-variant-closed", color: "ok", order: 9 },
	unknown: { text: "Status onbekend", icon: "mdi:package-variant", color: "muted", order: 6 }
};

// ---- gegevens

function ids(c, what) {
	const own = S()[c.key + (what === "incoming" ? "Incoming" : "Delivered")];
	if (own) return [own];
	// Home Assistant zet soms de ruimte van het apparaat voor de naam
	const out = [];
	c.base.forEach(b => ["sensor.", "sensor.home_"].forEach(pre => NAMES[what].forEach(n => out.push(pre + b + "_" + n))));
	return out;
}

// de lijst van een sensor, of null zolang die er niet is
function parcels(c, what) {
	for (const id of ids(c, what)) {
		const st = retoon.state(id);
		if (!st || st.state === "unavailable" || st.state === "unknown") continue;
		const list = st.attributes && st.attributes.parcels;
		if (Array.isArray(list)) return list.filter(p => p && p.barcode).map(p => Object.assign({}, p, { c: c }));
	}
	return null;
}

function statusOf(p) {
	return STATUS[p.status] || STATUS.unknown;
}

function date(v) {
	const d = v ? new Date(v) : null;
	return d && isFinite(d.getTime()) ? d : null;
}

function active() {
	const out = [];
	CARRIERS.forEach(c => (parcels(c, "incoming") || []).forEach(p => out.push(p)));
	const when = p => { const d = date(p.planned_from); return d ? d.getTime() : Infinity; };
	return out.sort((a, b) => {
		const o = statusOf(a).order - statusOf(b).order, x = when(a), y = when(b);
		return o || (x === y ? 0 : x < y ? -1 : 1);
	});
}

function delivered() {
	const out = [];
	CARRIERS.forEach(c => (parcels(c, "delivered") || []).forEach(p => out.push(p)));
	const when = p => { const d = date(p.delivered_at); return d ? d.getTime() : 0; };
	return out.sort((a, b) => when(b) - when(a));
}

function found() {
	return CARRIERS.filter(c => parcels(c, "incoming") !== null);
}

// ---- tekst

function two(n) { return n < 10 ? "0" + n : String(n); }
function hhmm(d) { return two(d.getHours()) + ":" + two(d.getMinutes()); }
function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

function clip(s, n) {
	s = String(s || "");
	return s.length > n ? s.slice(0, Math.max(1, n - 1)) + "…" : s;
}

function dayLabel(d) {
	const diff = Math.round((dayStart(d) - dayStart(new Date())) / 86400000);
	if (diff === 0) return "vandaag";
	if (diff === 1) return "morgen";
	if (diff === -1) return "gisteren";
	return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
}

// "14:05 - 16:05"; "" als alleen de dag bekend is
function windowText(p) {
	const a = date(p.planned_from), b = date(p.planned_to);
	if (!a) return "";
	const open = !b || hhmm(b) === "23:59" || dayStart(b) > dayStart(a);	// geen echte eindtijd
	if (open) return hhmm(a) === "00:00" ? "" : "rond " + hhmm(a);
	return hhmm(a) === hhmm(b) ? "rond " + hhmm(a) : hhmm(a) + " - " + hhmm(b);
}

function whenText(p) {
	if (p.status === "at_pickup_point") return "ophalen";
	if (p.status === "problem") return "probleem";
	if (p.status === "returning") return "retour";
	const a = date(p.planned_from);
	if (!a) return p.status === "out_for_delivery" ? "vandaag" : statusOf(p).text.toLowerCase();
	const w = windowText(p);
	return dayLabel(a) + (w ? " " + w : "");
}

function nameOf(p) {
	return clip(p.contents || p.sender, 60) || "Pakket …" + String(p.barcode).slice(-5);
}

// ---- meldingen

// per vervoerder: streepjescode -> laatste status; null = nog niets gezien.
// De eerste keer (na een herstart) wordt alleen onthouden, niet gemeld.
const seen = {};
const reported = {};
CARRIERS.forEach(c => { seen[c.key] = null; reported[c.key] = null; });

function tell(p, title, message, level) {
	const h = new Date().getHours(), night = h >= 22 || h < 7;
	retoon.notify({
		title: p.c.name + ": " + title, message: clip(message, 110), level: level || "info",
		icon: statusOf(p).icon, style: "banner", timeout: S().stay ? 0 : 20,
		sound: night ? "none" : S().sound || "none", wake: !night,
		tag: "pakket-" + p.barcode
	});
}

function check() {
	CARRIERS.forEach(c => {
		const now = parcels(c, "incoming");
		if (now) {
			const first = seen[c.key] === null;
			const map = first ? (seen[c.key] = {}) : seen[c.key];
			now.forEach(p => {
				const old = map[p.barcode];
				map[p.barcode] = p.status;
				if (first || old === p.status) return;
				const w = windowText(p);
				if (p.status === "out_for_delivery") {
					if (S().notifyToday) tell(p, "pakket komt eraan", nameOf(p) + (w ? ", " + w : ", vandaag"));
				} else if (p.status === "at_pickup_point") {
					if (S().notifyPickup) tell(p, "pakket ligt klaar", nameOf(p) + (p.pickup_point ? ", bij " + p.pickup_point : ""));
				} else if (p.status === "problem") {
					tell(p, "probleem met je pakket", nameOf(p), "warning");
				} else if (!old && S().notifyNew) {
					tell(p, "nieuw pakket", nameOf(p) + ", " + whenText(p));
				}
			});
		}
		const done = parcels(c, "delivered");
		if (done) {
			const first = reported[c.key] === null;
			if (first) reported[c.key] = {};
			done.forEach(p => {
				if (reported[c.key][p.barcode]) return;
				reported[c.key][p.barcode] = true;
				const at = date(p.delivered_at);
				// een andere bewaartermijn in Home Assistant haalt oude pakketten terug: die niet melden
				if (first || !S().notifyDelivered || (at && Date.now() - at.getTime() > 24 * 3600 * 1000)) return;
				tell(p, "pakket bezorgd", nameOf(p) + (at ? ", " + dayLabel(at) + " om " + hhmm(at) : ""));
			});
		}
	});
}

// ---- tekenen

function chip(el, c, x, y) {
	const b = el.box({ x: x, y: y, w: 80, h: 24, bg: c.bg, radius: 5 });
	b.text(c.name, { align: "center", font: "small", color: c.fg });
}

function setupText(el) {
	el.text("Nog geen pakketsensoren gevonden", { x: 0, y: 40, w: el.width, color: "muted" });
	el.text("Voeg een bezorger toe in Home Assistant", { x: 0, y: 68, w: el.width, font: "small", color: "muted" });
}

function drawTile(el) {
	const list = active(), w = el.width;
	el.icon("mdi:package-variant-closed", { x: 0, y: 0, size: "small", color: "accent" });
	el.text(clip(S().title || "Pakketten", 28), { x: 34, y: 1, font: "head" });
	if (!found().length) return setupText(el);
	if (!list.length) {
		el.text("Niets onderweg", { x: 0, y: 44, color: "muted" });
		const last = delivered()[0], at = last && date(last.delivered_at);
		if (at) el.text(clip("Laatst bezorgd: " + nameOf(last) + ", " + dayLabel(at) + " " + hhmm(at), Math.floor(w / 8.5)),
			{ x: 0, y: 74, font: "small", color: "muted" });
		return;
	}
	const ROW = 30, n = Math.max(1, Math.floor((el.height - 34) / ROW));
	el.text(list.length > n ? "+" + (list.length - n) + " meer" : list.length + " onderweg",
		{ x: w - 140, y: 3, w: 140, textAlign: "right", color: "muted" });
	list.slice(0, n).forEach((p, i) => {
		const y = 36 + i * ROW, when = whenText(p), ww = Math.ceil(when.length * 10) + 20;
		chip(el, p.c, 0, y);
		el.text(clip(nameOf(p), Math.floor((w - 92 - ww) / 10)), { x: 92, y: y + 1 });
		el.text(when, { x: w - ww, y: y + 1, w: ww, textAlign: "right", color: statusOf(p).color });
	});
}

function drawScreen(el) {
	if (!found().length) return setupText(el);
	const w = el.width, list = active(), done = delivered();
	const ROW = 58, HEAD = 34, max = el.height;
	let y = 0;
	const row = (p, right, sub) => {
		const st = statusOf(p);
		el.icon(st.icon, { x: 4, y: y + 8, size: "mid", color: st.color });
		chip(el, p.c, 52, y + 12);
		el.text(clip(nameOf(p), 44), { x: 148, y: y + 2, font: "head" });
		el.text(clip(sub, 62), { x: 148, y: y + 30, font: "small", color: "muted" });
		el.text(right, { x: w - 330, y: y + 12, w: 326, textAlign: "right", font: "head", color: st.color });
		y += ROW;
	};
	el.text("Onderweg", { x: 0, y: y, font: "head", color: "accent" });
	y += HEAD;
	if (!list.length) {
		el.text("Niets onderweg", { x: 4, y: y, color: "muted" });
		y += 34;
	}
	// houd ruimte voor de kop en het laatste bezorgde pakket
	const room = Math.floor((max - y - (done.length ? HEAD + ROW + 8 : 0) - 22) / ROW);
	list.slice(0, room).forEach(p => {
		const extra = p.status === "at_pickup_point" && p.pickup_point ? " bij " + p.pickup_point : "";
		row(p, whenText(p), statusOf(p).text + extra + (p.receiver ? "  ·  voor " + p.receiver : ""));
	});
	if (list.length > room) {
		el.text("en nog " + (list.length - room), { x: 148, y: y, font: "small", color: "muted" });
		y += 22;
	}
	if (!done.length || y + 8 + HEAD + ROW > max) return;
	y += 8;
	el.text("Bezorgd", { x: 0, y: y, font: "head", color: "accent" });
	y += HEAD;
	for (const p of done) {
		if (y + ROW > max) break;
		const at = date(p.delivered_at);
		row(Object.assign({}, p, { status: "delivered" }), at ? dayLabel(at) + " " + hhmm(at) : "bezorgd",
			"Bezorgd" + (p.receiver ? "  ·  voor " + p.receiver : ""));
	}
}

function follow() {
	const all = [];
	CARRIERS.forEach(c => ["incoming", "delivered"].forEach(k => all.push(...ids(c, k))));
	retoon.watch(all, () => { check(); retoon.update(); });
	check();
}

retoon.tile(drawTile);
retoon.screen(drawScreen);
retoon.onSettings(() => {
	CARRIERS.forEach(c => { seen[c.key] = null; reported[c.key] = null; });	// andere sensoren: niets oud melden
	follow();
	retoon.update();
});
follow();
// "vandaag" en "morgen" schuiven op zonder nieuwe gegevens
setInterval(() => retoon.update(), 10 * 60 * 1000);
