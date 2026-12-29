// SPDX-License-Identifier: GPL-2.0-or-later
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const manifest = JSON.parse(fs.readFileSync('snapshotcamera/manifest.json', 'utf8'));
const defaults = Object.fromEntries([...manifest.settings, ...manifest.cardSettings].map(s => [s.key, s.default]));
let tile, screen, change, watch, updates = 0;
const states = new Map(), timers = [];
for (const id of ['camera.front', 'camera.side']) states.set(id, {
    state: 'idle', name: id, get attributes() { throw Error('Must not inspect credentials'); }
});
const ctx = {setTimeout(fn) { timers.push(fn); return timers.length; }, clearTimeout() {}, retoon: {
    state(id) { return states.get(id) || null; }, tile(fn) { tile = fn; }, screen(fn) { screen = fn; },
    onSettings(fn) { change = fn; }, watch(ids, fn) { watch = {ids: [...ids], fn}; }, update() { updates++; }
}};
vm.runInNewContext(fs.readFileSync('snapshotcamera/main.js', 'utf8'), ctx);
function render(settings = {}, full = false, width = 1000, height = 400) {
    const result = {images: [], texts: [], icons: [], strips: [], clicks: []};
    function area(w, h) { return {width: w, height: h, set() {},
        box(o) { if (o.opacity) result.strips.push(o); return area(o.w, o.h); },
        text(s) { result.texts.push(s); }, icon(s) { result.icons.push(s); },
        image(o) { result.images.push(o); }, onClick(fn) { result.clicks.push(fn); }}; }
    (full ? screen : tile)(area(width, height), {settings: {...defaults, camera1: 'camera.front', twoCameras: false, ...settings}});
    while (timers.length) timers.shift()();
    return result;
}
let d = render();
assert.equal(d.images.length, 1); assert.equal(d.images[0].every, 5); assert(!d.images[0].stream);
assert.equal(d.strips.length, 2); assert.equal(d.icons.length, 1);
for (const [title, status, strips] of [[false, true, 1], [true, false, 1], [false, false, 0]]) {
    d = render({cardShowTitle: title, cardShowStatus: status});
    assert.equal(d.strips.length, strips); assert.equal(d.icons.length, Number(title));
    assert.equal(d.texts.some(t => t.includes('Snapshot')), status);
}
d = render({fill: true, cardShowTitle: false, cardShowStatus: false, cardTileMode: 'mjpeg', cardDetailMode: 'snapshot'});
assert(d.images[0].stream); assert.equal(d.images[0].fps, 2); assert.equal(d.images[0].w, 1000); assert.equal(d.images[0].h, 400);
assert(d.images[0].cover); assert.equal(d.images[0].every, undefined);
d = render({fill: true, border: 8}); assert.equal(d.images[0].w, 984); assert.equal(d.images[0].h, 384);
d = render({cardTileMode: 'snapshot', cardDetailMode: 'mjpeg'}, true); assert(d.images[0].stream);
d = render({cardTileMode: 'mjpeg', cardDetailMode: 'snapshot', cardShowTitle: false, cardShowStatus: false}, true);
assert(!d.images[0].stream); assert.equal(d.icons.length, 1); assert(d.texts.some(t => t.includes('Snapshot')));
assert.equal(render({cardTileMode: 'mjpeg', fps: -10}).images[0].fps, 1);
assert.equal(render({cardTileMode: 'mjpeg', fps: 99}).images[0].fps, 10);
assert.equal(render({every: 1}).images[0].every, 2);
const both = {cardCameras: [{entity: 'camera.front', name: 'Front'}, {entity: 'camera.side', name: 'Side'}], cardTileMode: 'mjpeg', cardDetailMode: 'snapshot'};
d = render(both); assert.equal(d.images.length, 2); assert(d.images.every(i => i.stream));
assert(d.images.every(i => i.w === 498)); // 1000 pixels minus the four-pixel gap, split equally
d.clicks[1](); d = render(both, true); assert.equal(d.images.length, 1); assert.equal(d.images[0].camera, 'camera.side'); assert(!d.images[0].stream);
assert(watch.ids.includes('camera.front') && watch.ids.includes('camera.side'));
d = render({cardCameras: [{entity: 'camera.missing'}], cardShowTitle: false, cardShowStatus: false, cardTileMode: 'mjpeg'});
assert.equal(d.images.length, 0); assert(d.texts.includes('Controleer camerakeuze'));
states.set('camera.front', {state: 'unavailable'}); watch.fn();
d = render({cardShowTitle: false, cardShowStatus: false}); assert.equal(d.images.length, 0); assert(d.texts.includes('Camera niet beschikbaar'));
change(); assert.deepEqual(watch.ids, []);
console.log('ok: independent overlays/modes, full-width fill, persisted border, two-camera selection, shared limits, availability and credential isolation');
