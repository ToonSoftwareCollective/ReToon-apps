// Toont één hackerspace per kaart (te kiezen in de instellingen van die
// kaart), open of dicht, via SpaceAPI-feeds (https://spaceapi.io). De lijst
// van spaces staat bij Apps; standaard een aantal bekende Nederlandse
// hackerspaces. Een tik opent een volledig scherm met de hele lijst.

const S = () => retoon.settings;

let spaces = [];	// [{ name, open (bool or null = onbekend), since (ms epoch, or null) }]
let listError = "";	// why there is nothing to show at all

const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

function pad(n) { return (n < 10 ? "0" : "") + n; }

function formatSince(ms) {
	const d = new Date(ms), now = new Date();
	const time = pad(d.getHours()) + ":" + pad(d.getMinutes());
	const sameDay = d.getFullYear() === now.getFullYear() &&
		d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
	return sameDay ? time : MONTHS[d.getMonth()] + " " + d.getDate() + ", " + time;
}

function hostOf(url) {
	const m = /^https?:\/\/([^/]+)/i.exec(url);
	return m ? m[1] : url;
}

function parseUrls() {
	return (S().urls || "").split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
}

async function fetchSpace(url) {
	const r = await retoon.fetch(url, { timeout: 20 });
	if (r.status !== 200) throw new Error("HTTP " + r.status);
	const data = JSON.parse(r.text);
	const state = data.state || {};
	return {
		name: data.space || hostOf(url),
		open: !!state.open,
		since: state.lastchange ? state.lastchange * 1000 : null,
	};
}

async function load() {
	const urls = parseUrls();
	if (!urls.length) {
		listError = "Stel minstens één SpaceAPI-URL in bij Apps in de webinterface";
		spaces = [];
		retoon.update();
		return;
	}
	listError = "";
	const results = [];
	for (let i = 0; i < urls.length; i += 4) {	// hooguit 4 fetches tegelijk
		const batch = urls.slice(i, i + 4);
		const settled = await Promise.allSettled(batch.map(fetchSpace));
		settled.forEach((s, j) => {
			if (s.status === "fulfilled") {
				results.push(s.value);
			} else {
				retoon.log("spacestatus: " + hostOf(batch[j]) + ": " + s.reason);
				results.push({ name: hostOf(batch[j]), open: null, since: null });
			}
		});
	}
	spaces = results;
	retoon.update();
}

function statusColor(open) {
	return open === null ? "muted" : open ? "ok" : "bad";
}

function findSpace(query) {
	if (!spaces.length) return null;
	if (!query) return spaces[0];
	const q = query.trim().toLowerCase();
	return spaces.find(sp => sp.name.toLowerCase().includes(q)) || spaces[0];
}

function drawTile(el, card) {
	if (listError || !spaces.length) {
		el.text(listError || "Laden…", { align: "center", color: listError ? "bad" : "muted" });
		return;
	}
	const sp = findSpace(card && card.settings && card.settings.space);
	const color = statusColor(sp.open);
	el.icon(sp.open === null ? "mdi:help-circle-outline" : sp.open ? "mdi:lock-open-variant" : "mdi:lock",
		{ x: 0, y: 0, size: "mid", color });
	el.text(sp.name, { x: 46, y: 6, color: "muted" });
	el.text(sp.open === null ? "Onbekend" : sp.open ? "Open" : "Gesloten",
		{ x: 0, y: 0, align: "bottom-left", font: "mid", color });
	if (sp.since)
		el.text("sinds " + formatSince(sp.since), { x: 0, y: 0, align: "bottom-right", font: "small", color: "muted" });
}

function drawScreen(el) {
	if (listError || !spaces.length) {
		el.text(listError || "Laden…", { align: "center", color: listError ? "bad" : "muted" });
		return;
	}
	const w = el.width, rowH = Math.max(40, el.height / spaces.length);
	spaces.forEach((sp, i) => {
		const row = el.box({ x: 0, y: i * rowH, w, h: rowH });
		const color = statusColor(sp.open), textY = rowH / 2 - 19;
		row.icon(sp.open === null ? "mdi:help-circle-outline" : sp.open ? "mdi:lock-open-variant" : "mdi:lock",
			{ align: "left-mid", size: "mid", color });
		row.text(sp.name, { x: 42, y: textY, color: "text" });
		row.text(sp.open === null ? "?" : sp.open ? "Open" : "Gesloten",
			{ x: 0, y: textY, w, textAlign: "right", color });
		if (sp.since)
			row.text("sinds " + formatSince(sp.since), { x: 42, y: rowH / 2 + 2, font: "small", color: "muted" });
	});
}

retoon.tile(drawTile);
retoon.screen(drawScreen);
retoon.onSettings(() => load());
load();
setInterval(load, 2 * 60 * 1000);
