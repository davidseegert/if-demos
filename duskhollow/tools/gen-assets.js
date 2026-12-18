#!/usr/bin/env node
'use strict';

/*
 * Duskhollow asset generator.
 * Produces the replaceable PNG textures and sprites in web/assets/.
 * Run from the demo folder: node tools/gen-assets.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.resolve(__dirname, '..', 'web', 'assets');
fs.mkdirSync(OUT, { recursive: true });

// ── Tiny RGBA bitmap + PNG writer ──────────────────────────────────────────
function Bitmap(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
}
Bitmap.prototype.px = function (x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.data[i] = col[0]; this.data[i + 1] = col[1]; this.data[i + 2] = col[2];
    this.data[i + 3] = col.length > 3 ? col[3] : 255;
};
Bitmap.prototype.rect = function (x, y, w, h, col) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.px(xx, yy, col);
};
Bitmap.prototype.wrapPx = function (x, y, col) {
    x = ((x % this.w) + this.w) % this.w;
    y = ((y % this.h) + this.h) % this.h;
    this.px(x, y, col);
};
Bitmap.prototype.fill = function (col) { this.rect(0, 0, this.w, this.h, col); };

function crc32(buf) {
    let c, crc = 0xffffffff;
    for (let n = 0; n < buf.length; n++) {
        c = (crc ^ buf[n]) & 0xff;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        crc = (crc >>> 8) ^ c;
    }
    return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
    return Buffer.concat([len, td, crc]);
}
function writePNG(name, bmp) {
    const raw = Buffer.alloc((bmp.w * 4 + 1) * bmp.h);
    for (let y = 0; y < bmp.h; y++) {
        raw[y * (bmp.w * 4 + 1)] = 0;
        Buffer.from(bmp.data.buffer, y * bmp.w * 4, bmp.w * 4).copy(raw, y * (bmp.w * 4 + 1) + 1);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(bmp.w, 0); ihdr.writeUInt32BE(bmp.h, 4);
    ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
    const png = Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', ihdr),
        chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
        chunk('IEND', Buffer.alloc(0))
    ]);
    fs.writeFileSync(path.join(OUT, name), png);
    console.log('  wrote', name, bmp.w + 'x' + bmp.h);
}

function hash(x, y, seed) {
    let n = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 127412, 2246822519) ^ Math.imul(seed || 0, 3266489917);
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    n = Math.imul(n ^ (n >>> 13), 3266489917);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function shade(col, delta, alpha) {
    return [clamp(col[0] + delta), clamp(col[1] + delta), clamp(col[2] + delta), alpha === undefined ? 255 : alpha];
}
function clamp(v) { return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v)); }

// ── Wall textures (64x64, horizontally seamless) ───────────────────────────
function stoneBrickWall(opts) {
    const b = new Bitmap(64, 64);
    const mortar = opts.mortar, bases = opts.bases, highlight = opts.highlight, shadow = opts.shadow;
    for (let y = 0; y < 64; y++) {
        const course = Math.floor(y / 16);
        const ly = y % 16;
        const xoff = (course % 2) * 16;
        for (let x = 0; x < 64; x++) {
            const shifted = x + xoff;
            const lx = shifted % 32;
            const brick = Math.floor(shifted / 32) + course * 7;
            if (ly === 0 || lx === 0) {
                b.px(x, y, shade(mortar, Math.floor(hash(x, y, 3) * 10) - 5));
                continue;
            }
            const base = bases[Math.floor(hash(brick, course, opts.seed || 0) * bases.length)];
            const grain = Math.floor(hash(x, y, (opts.seed || 0) + 11) * 18) - 8;
            let col = shade(base, grain);
            if (ly === 1 || lx === 1) col = shade(col, highlight);
            if (ly === 15 || lx === 31) col = shade(col, -shadow);
            if (ly === 14 && lx > 2 && lx < 29) col = shade(col, -Math.floor(shadow / 2));
            b.px(x, y, col);
        }
    }
    // A few weathered cracks and chips
    const cracks = opts.cracks || 4;
    for (let i = 0; i < cracks; i++) {
        let cx = Math.floor(hash(i, 9, opts.seed || 0) * 64);
        let cy = 3 + Math.floor(hash(i, 17, opts.seed || 0) * 44);
        for (let s = 0; s < 10; s++) {
            b.wrapPx(cx, cy, shade(mortar, 6));
            cx += hash(i + s, 3, 9) > 0.45 ? 1 : -1;
            cy += 1;
        }
    }
    return b;
}

function makeWallStone() {
    const b = stoneBrickWall({
        mortar: [24, 21, 27], bases: [[86, 80, 80], [76, 72, 74], [94, 87, 83], [70, 67, 71]],
        highlight: 16, shadow: 24, seed: 1, cracks: 4
    });
    return b;
}

function makeWallMoss() {
    const b = stoneBrickWall({
        mortar: [21, 23, 21], bases: [[78, 82, 70], [70, 75, 64], [86, 88, 76], [64, 70, 61]],
        highlight: 14, shadow: 22, seed: 5, cracks: 3
    });
    for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
            const h = hash(x, y, 44);
            const edge = 1 - Math.min(1, Math.abs(y - 48) / 22);
            const drip = hash(x >> 1, 2, 19) * 22;
            const mossy = (y > 42 && h > 0.38 - edge * 0.14) || (y > 10 + drip && h > 0.8);
            if (mossy) {
                const tone = h > 0.62 ? [72, 98, 54] : (h > 0.48 ? [56, 82, 48] : [43, 66, 42]);
                b.px(x, y, shade(tone, Math.floor(hash(x, y, 5) * 16) - 8));
            }
        }
    }
    // hanging moss tendrils
    for (let i = 0; i < 7; i++) {
        const x = Math.floor(hash(i, 21, 77) * 64);
        const len = 6 + Math.floor(hash(i, 22, 77) * 14);
        for (let y = 0; y < len; y++) b.wrapPx(x + (y % 4 === 2 ? 1 : 0), y, y < len - 2 ? [62, 90, 52] : [48, 72, 44]);
    }
    return b;
}

function makeWallCrypt() {
    const b = stoneBrickWall({
        mortar: [13, 14, 23], bases: [[58, 61, 80], [50, 53, 72], [66, 68, 86], [46, 50, 67]],
        highlight: 14, shadow: 22, seed: 9, cracks: 5
    });
    // Blue damp sheen in a few block corners
    for (let i = 0; i < 40; i++) {
        const x = Math.floor(hash(i, 4, 101) * 64), y = Math.floor(hash(i, 7, 101) * 64);
        b.wrapPx(x, y, [76, 98, 118]);
    }
    // Faint ember runes cut into the stone, one per half-tile
    const rune = [160, 112, 60];
    const dim = [98, 68, 42];
    function vrune(cx, top, col) {
        b.rect(cx - 1, top, 2, 18, col);
        b.rect(cx + 1, top + 2, 3, 2, col); b.rect(cx + 1, top + 6, 3, 2, col);
        b.rect(cx - 4, top + 2, 3, 2, col); b.rect(cx - 4, top + 8, 3, 4, col);
    }
    function arune(cx, top, col) {
        b.rect(cx - 1, top, 2, 18, col);
        b.rect(cx - 4, top + 2, 3, 2, col); b.rect(cx + 1, top + 2, 3, 2, col);
        b.rect(cx - 4, top + 8, 3, 2, col); b.rect(cx + 1, top + 8, 3, 2, col);
    }
    vrune(8, 22, dim); arune(24, 24, rune); vrune(40, 22, dim); arune(56, 26, dim);
    // tiny ember glow dots
    b.px(24, 33, [255, 196, 104]); b.px(8, 31, [180, 126, 70]); b.px(56, 35, [150, 104, 58]);
    return b;
}

function makeWallPillar() {
    const b = new Bitmap(64, 64);
    // stone wall backing so the pillar reads as masonry, not a void
    for (let y = 0; y < 64; y++) {
        const course = Math.floor(y / 16), ly = y % 16, xoff = (course % 2) * 16;
        for (let x = 0; x < 64; x++) {
            const lx = (x + xoff) % 32;
            let col = shade([48, 45, 50], Math.floor(hash(x, y, 61) * 10) - 5);
            if (ly === 0 || lx === 0) col = [24, 22, 28];
            else if (ly === 1 || lx === 1) col = shade(col, 10);
            b.px(x, y, col);
        }
    }
    // Round fluted column occupying most of the tile
    for (let y = 0; y < 64; y++) {
        for (let x = 6; x < 58; x++) {
            const dx = Math.abs(x - 32);
            const flute = (x % 8 === 0) ? -24 : (x % 8 === 1 ? 14 : 0);
            let col = shade([112, 104, 98], -Math.floor(dx * 1.55) + flute + Math.floor(hash(x, y, 12) * 12) - 6);
            if (y % 20 === 0 || y % 20 === 1) col = shade(col, -32);
            if (y % 20 === 2) col = shade(col, 16);
            // dark outline on the column edge
            if (x === 6 || x === 57) col = [30, 27, 32];
            b.px(x, y, col);
        }
    }
    // capital and base bands
    b.rect(4, 0, 56, 6, [92, 87, 88]); b.rect(4, 0, 56, 1, [142, 134, 122]); b.rect(4, 5, 56, 1, [42, 38, 44]);
    b.rect(3, 58, 58, 6, [88, 83, 84]); b.rect(3, 58, 58, 1, [132, 124, 112]); b.rect(3, 63, 58, 1, [36, 32, 38]);
    for (let x = 6; x < 58; x += 8) { b.rect(x, 2, 2, 2, [52, 48, 52]); b.rect(x, 60, 2, 2, [52, 48, 52]); }
    // moss at base
    for (let x = 5; x < 59; x++) {
        if (hash(x, 1, 88) > 0.58) b.px(x, 55 + Math.floor(hash(x, 3, 88) * 3), [58, 84, 50]);
        if (hash(x, 2, 88) > 0.7) b.px(x, 56 + Math.floor(hash(x, 5, 88) * 2), [46, 68, 44]);
    }
    return b;
}

function makeWallDoor() {
    const b = new Bitmap(64, 64);
    // Stone surround
    b.fill([46, 44, 48]);
    for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 16) {
        b.rect(x, y, 15, 7, shade([54, 52, 56], Math.floor(hash(x, y, 4) * 20) - 10));
        b.rect(x + 15, y, 1, 8, [22, 20, 24]); b.rect(x, y + 7, 16, 1, [22, 20, 24]);
    }
    // Door leaf
    const plankCols = [[76, 48, 29], [88, 56, 34], [72, 45, 28], [82, 52, 31]];
    for (let y = 3; y < 62; y++) for (let x = 5; x < 59; x++) {
        const plank = Math.floor((x - 5) / 13);
        let col = plankCols[plank % plankCols.length];
        col = shade(col, Math.floor(hash(x, y, 31) * 14) - 7);
        if ((x - 5) % 13 === 0 || x === 5 || x === 58) col = [36, 22, 14];
        if (y === 3 || y === 61) col = [38, 23, 14];
        b.px(x, y, col);
    }
    // Wood grain
    for (let i = 0; i < 28; i++) {
        const gx = 7 + Math.floor(hash(i, 2, 5) * 50), gy = 6 + Math.floor(hash(i, 3, 5) * 48);
        b.rect(gx, gy, 2 + Math.floor(hash(i, 4, 5) * 3), 1, [52, 32, 19]);
    }
    // Iron bands and rivets
    for (const by of [9, 47]) {
        b.rect(4, by, 56, 8, [58, 61, 68]);
        b.rect(4, by, 56, 1, [108, 112, 120]);
        b.rect(4, by + 7, 56, 1, [28, 30, 36]);
        for (let rx = 8; rx <= 56; rx += 12) {
            b.rect(rx, by + 3, 2, 2, [154, 160, 168]); b.px(rx, by + 3, [224, 226, 224]);
        }
    }
    // Iron ring and keyhole plate
    const ring = [96, 100, 108], ringDark = [38, 40, 46];
    for (let y = 26; y <= 38; y++) for (let x = 25; x <= 39; x++) {
        const d = Math.hypot(x - 32, y - 32);
        if (d <= 7 && d >= 4.4) b.px(x, y, d > 6.1 ? ringDark : ring);
        if (d < 3.6) b.px(x, y, [54, 56, 62]);
        if (x >= 31 && x <= 33 && y >= 30 && y <= 36) b.px(x, y, (x === 32 && y <= 34) || (y >= 34 && x >= 31 && x <= 33) ? [12, 9, 8] : [24, 22, 24]);
    }
    b.px(30, 29, [170, 174, 180]);
    return b;
}

// ── Sprites (transparent RGBA) ─────────────────────────────────────────────
function makeRat() {
    const b = new Bitmap(32, 24);
    const outline = [28, 20, 18], fur = [96, 83, 72], furDark = [66, 56, 50], furHi = [130, 114, 98];
    const belly = [138, 120, 102], ear = [148, 104, 100], eye = [255, 88, 62], tooth = [238, 230, 204], tail = [148, 108, 100];
    // tail curling behind
    const tailPts = [[5, 15], [4, 14], [3, 13], [2, 12], [1, 11], [1, 9], [2, 8]];
    tailPts.forEach(p => b.rect(p[0], p[1], 2, 2, tail));
    // body
    for (let y = 7; y < 22; y++) for (let x = 4; x < 28; x++) {
        const ex = (x - 16) / 12, ey = (y - 14) / 7.2;
        const d = ex * ex + ey * ey;
        if (d <= 1) {
            let col = fur;
            if (d > 0.78) col = outline;
            else if (ey < -0.2 && ex < 0.3) col = furHi;
            else if (ey > 0.35) col = belly;
            else if (ex < -0.35) col = furDark;
            if (hash(x, y, 7) > 0.82 && d < 0.75) col = shade(col, -16);
            b.px(x, y, col);
        }
    }
    // head and snout
    for (let y = 8; y < 19; y++) for (let x = 21; x < 32; x++) {
        const ex = (x - 26) / 6.2, ey = (y - 13) / 5.2;
        if (ex * ex + ey * ey <= 1) b.px(x, y, ey > 0.3 ? belly : fur);
    }
    // ear
    b.rect(23, 6, 4, 4, outline); b.rect(24, 7, 2, 2, ear);
    // eye and nose
    b.rect(27, 11, 2, 2, outline); b.px(27, 11, eye); b.px(31, 14, [40, 26, 24]);
    // tooth
    b.px(30, 17, tooth); b.px(29, 17, tooth);
    // legs/feet
    const feet = [8, 13, 19, 24];
    feet.forEach((fx, i) => {
        b.rect(fx, 20, 3, 3, i % 2 ? furDark : fur);
        b.rect(fx - 1, 22, 5, 2, tail);
        b.px(fx - 1, 22, outline);
    });
    return b;
}

function makeThrall() {
    const b = new Bitmap(32, 48);
    const bone = [214, 206, 178], boneHi = [242, 236, 210], boneSh = [154, 146, 120], socket = [24, 20, 22];
    const iron = [86, 88, 96], ironHi = [132, 136, 144], ironDark = [44, 46, 54];
    const cloth = [84, 50, 64], clothDark = [52, 32, 44], leather = [78, 54, 34], leatherDark = [46, 32, 22];
    const glow = [134, 255, 194], blade = [146, 154, 158], rust = [140, 78, 48];
    // tattered cloak behind
    b.rect(8, 18, 16, 24, clothDark);
    b.rect(6, 26, 5, 14, clothDark); b.rect(21, 26, 5, 16, clothDark);
    // legs
    b.rect(9, 32, 4, 12, boneSh); b.rect(10, 32, 2, 11, bone);
    b.rect(19, 32, 4, 12, boneSh); b.rect(20, 32, 2, 11, bone);
    b.rect(8, 42, 6, 3, leatherDark); b.rect(18, 42, 6, 3, leatherDark);
    b.rect(8, 43, 4, 1, leather); b.rect(18, 43, 4, 1, leather);
    // pelvis belt
    b.rect(9, 29, 14, 4, leather); b.rect(9, 29, 14, 1, leatherDark);
    b.rect(15, 30, 3, 3, [176, 138, 66]); b.px(16, 31, [255, 224, 140]);
    // tattered tabard strips
    b.rect(12, 30, 3, 12, cloth); b.rect(17, 30, 3, 10, cloth); b.rect(14, 36, 2, 5, cloth);
    b.px(12, 41, [32, 20, 28]); b.px(18, 39, [32, 20, 28]);
    // ribcage
    b.rect(9, 17, 14, 13, [34, 28, 28]);
    b.rect(15, 18, 2, 12, boneSh);
    for (const ry of [19, 23, 27]) {
        b.rect(10, ry, 5, 2, bone); b.rect(17, ry, 5, 2, bone);
        b.px(10, ry, boneHi); b.px(21, ry, boneSh);
        b.rect(11, ry + 1, 4, 1, boneSh); b.rect(17, ry + 1, 4, 1, boneSh);
    }
    // shoulder plates
    b.rect(4, 17, 7, 5, iron); b.rect(4, 17, 7, 1, ironHi); b.rect(4, 21, 7, 1, ironDark);
    b.rect(21, 17, 7, 5, iron); b.rect(21, 17, 7, 1, ironHi); b.rect(21, 21, 7, 1, ironDark);
    b.px(5, 19, [200, 170, 96]); b.px(26, 19, [200, 170, 96]);
    // neck
    b.rect(14, 15, 4, 3, boneSh);
    // skull
    b.rect(11, 5, 10, 9, bone); b.rect(12, 4, 8, 1, bone); b.rect(12, 14, 8, 2, boneSh);
    b.rect(11, 5, 1, 7, boneHi); b.rect(20, 6, 1, 7, boneSh);
    b.rect(12, 8, 3, 3, socket); b.rect(17, 8, 3, 3, socket);
    b.rect(13, 9, 2, 1, glow); b.rect(17, 9, 2, 1, glow);
    b.px(15, 11, socket); b.px(16, 11, socket);
    b.rect(14, 13, 1, 2, socket); b.rect(16, 13, 1, 2, socket); b.rect(17, 13, 1, 2, socket);
    // rusty iron cap
    b.rect(11, 3, 10, 2, iron); b.rect(12, 2, 8, 1, ironHi); b.rect(10, 5, 2, 2, ironDark); b.rect(20, 5, 2, 2, ironDark);
    // left arm holding a raised cleaver
    b.rect(6, 22, 3, 6, boneSh); b.rect(5, 27, 3, 4, bone);
    b.rect(4, 30, 2, 2, boneHi);
    // cleaver handle + blade
    b.rect(3, 26, 2, 8, [92, 60, 34]); b.rect(4, 27, 1, 6, [128, 88, 48]);
    b.rect(1, 12, 5, 14, blade); b.rect(0, 15, 1, 8, blade);
    b.rect(1, 12, 5, 2, [196, 202, 204]); b.rect(1, 24, 5, 2, [96, 102, 108]);
    b.rect(1, 17, 2, 2, rust); b.rect(4, 21, 2, 3, rust); b.px(2, 23, [104, 56, 36]);
    b.rect(0, 14, 1, 1, [214, 218, 218]); b.rect(5, 18, 1, 2, [96, 102, 108]);
    // right arm hanging with claws
    b.rect(24, 22, 3, 7, boneSh); b.rect(24, 23, 2, 5, bone);
    b.rect(24, 29, 4, 3, bone);
    b.px(24, 32, boneHi); b.px(26, 32, boneHi); b.px(28, 32, boneHi);
    return b;
}

function makeWarden() {
    const b = new Bitmap(48, 64);
    const cloak = [74, 30, 32], cloakDark = [45, 20, 23], cloakHi = [102, 42, 40];
    const steel = [66, 76, 92], steelHi = [116, 130, 150], steelDark = [32, 38, 50], steelEdge = [22, 25, 34];
    const brass = [176, 134, 62], brassHi = [232, 194, 108], brassDark = [104, 74, 34];
    const ember = [255, 142, 46], emberHi = [255, 222, 132], emberDark = [170, 68, 28];
    const bone = [198, 178, 134], boneSh = [144, 126, 92], voidCol = [10, 9, 14];
    // ragged cloak behind the armour
    for (let y = 16; y < 59; y++) {
        const half = 14 + Math.floor((y - 16) * 0.28);
        for (let x = 24 - half; x < 24 + half; x++) {
            const edge = Math.abs(x - 24) > half - 2;
            if (y > 52 && (x % 4 === 0 || hash(x, y, 8) > 0.56)) continue;
            b.px(x, y, edge ? cloakDark : (y < 24 ? cloakHi : cloak));
        }
    }
    // tattered bottom
    for (const tx of [11, 15, 20, 28, 33, 37]) b.rect(tx, 56 + (tx % 3), 3, 5 - (tx % 2), cloakDark);
    // legs and sabatons
    for (const lx of [14, 26]) {
        b.rect(lx, 44, 8, 14, steelDark); b.rect(lx + 1, 45, 6, 11, steel);
        b.rect(lx + 2, 47, 2, 8, steelHi); b.rect(lx, 52, 8, 2, steelEdge);
        b.rect(lx - 1, 58, 10, 4, [24, 26, 34]); b.rect(lx, 58, 8, 1, [58, 64, 78]);
        b.rect(lx + 1, 43, 6, 3, brass); b.rect(lx + 2, 43, 4, 1, brassHi);
    }
    // faulds / armoured skirt
    b.rect(11, 36, 26, 11, steel); b.rect(11, 36, 26, 2, brass); b.rect(12, 37, 24, 1, brassHi);
    for (let x = 14; x < 36; x += 5) { b.rect(x, 38, 2, 9, steelDark); b.rect(x + 2, 38, 2, 8, steelHi); }
    b.rect(11, 46, 26, 2, steelEdge);
    // torso cuirass
    b.rect(13, 20, 22, 18, steel); b.rect(13, 20, 22, 2, steelHi); b.rect(13, 36, 22, 2, steelEdge);
    b.rect(14, 22, 3, 13, steelHi); b.rect(31, 22, 3, 14, steelDark);
    b.rect(22, 22, 4, 14, [84, 96, 114]); b.rect(23, 22, 2, 13, steelHi);
    // glowing ember cracks across the breastplate
    b.rect(20, 27, 8, 2, emberDark); b.rect(22, 25, 4, 6, ember); b.rect(23, 27, 2, 2, emberHi);
    b.rect(17, 29, 4, 1, ember); b.rect(16, 31, 3, 1, ember); b.rect(18, 33, 2, 1, emberDark);
    b.rect(27, 24, 4, 1, ember); b.rect(30, 26, 2, 1, emberDark); b.rect(28, 32, 4, 1, ember);
    // brass belt and buckle
    b.rect(12, 34, 24, 3, brassDark); b.rect(13, 34, 22, 1, brass);
    b.rect(22, 34, 4, 4, brassHi); b.rect(23, 35, 2, 2, emberDark);
    // gorget and pauldrons
    b.rect(18, 17, 12, 5, steelDark); b.rect(19, 17, 10, 2, brass); b.px(24, 18, emberHi);
    for (const side of [0, 1]) {
        const sx = side === 0 ? 3 : 34;
        b.rect(sx, 16, 11, 12, steel); b.rect(sx + 1, 15, 9, 2, steelHi);
        b.rect(sx, 16, 11, 2, brass); b.rect(sx + 1, 17, 9, 1, brassHi);
        b.rect(sx + (side === 0 ? 0 : 9), 18, 2, 9, steelDark);
        b.rect(sx + 3, 22, 5, 2, emberDark); b.px(sx + 4, 22, ember);
        // spikes
        b.rect(sx + (side === 0 ? 1 : 8), 11, 2, 5, brass); b.px(sx + (side === 0 ? 1 : 8), 10, brassHi);
    }
    // arms and gauntlets
    b.rect(5, 28, 5, 11, steel); b.rect(6, 29, 2, 9, steelHi); b.rect(4, 38, 6, 4, steelDark);
    b.rect(38, 28, 5, 11, steel); b.rect(39, 29, 2, 9, steelHi); b.rect(38, 38, 6, 4, steelDark);
    // halberd on the right
    b.rect(42, 8, 2, 55, [82, 60, 40]); b.rect(42, 8, 1, 55, [122, 90, 58]); b.px(43, 8, [184, 142, 82]);
    b.rect(41, 14, 4, 1, brass); b.rect(41, 40, 4, 1, brass);
    b.rect(38, 8, 9, 13, [122, 134, 146]); b.rect(38, 8, 9, 2, [188, 198, 204]);
    b.rect(45, 10, 2, 9, [74, 84, 96]); b.rect(36, 12, 3, 7, [122, 134, 146]); b.rect(35, 14, 2, 3, [86, 96, 108]);
    b.px(37, 11, [206, 214, 216]); b.rect(40, 17, 2, 2, [90, 58, 46]);
    // horned helm
    b.rect(19, 5, 10, 12, steel); b.rect(20, 4, 8, 2, steelHi); b.rect(19, 5, 2, 10, steelHi); b.rect(27, 6, 2, 11, steelDark);
    b.rect(17, 8, 2, 8, steelDark); b.rect(29, 8, 2, 8, steelDark);
    // crown / crest
    b.rect(20, 1, 2, 4, brass); b.rect(23, 0, 2, 5, brassHi); b.rect(26, 1, 2, 4, brass);
    // curved horns
    const hornPts = [[18, 6], [17, 5], [16, 4], [14, 3], [12, 2], [11, 3], [12, 4], [14, 5], [15, 7], [16, 8]];
    hornPts.forEach(p => { b.rect(p[0], p[1], 2, 2, bone); b.px(p[0] + 1, p[1], [232, 216, 174]); });
    const hornPts2 = hornPts.map(p => [47 - p[0] - 1, p[1]]);
    hornPts2.forEach(p => { b.rect(p[0], p[1], 2, 2, bone); b.px(p[0], p[1], [232, 216, 174]); });
    // visor and ember eyes
    b.rect(20, 9, 8, 4, voidCol); b.rect(21, 10, 2, 2, ember); b.rect(25, 10, 2, 2, ember);
    b.px(21, 10, emberHi); b.px(25, 10, emberHi);
    b.rect(21, 14, 2, 1, voidCol); b.rect(25, 14, 2, 1, voidCol); b.rect(23, 13, 2, 2, voidCol);
    return b;
}

function makeKey() {
    const b = new Bitmap(16, 16);
    const gold = [214, 162, 74], goldHi = [255, 228, 146], goldSh = [126, 86, 38], rust = [148, 86, 46];
    for (let y = 0; y < 9; y++) for (let x = 3; x < 13; x++) {
        const d = Math.hypot((x - 8) / 4.2, (y - 4) / 3.6);
        if (d <= 1 && d >= 0.5) b.px(x, y, d > 0.82 ? goldSh : gold);
    }
    b.px(6, 2, goldHi); b.px(7, 2, goldHi); b.px(5, 3, goldHi);
    b.rect(7, 8, 2, 8, gold); b.rect(7, 8, 1, 8, goldHi); b.rect(8, 10, 1, 2, rust);
    b.rect(9, 10, 4, 2, gold); b.rect(9, 10, 3, 1, goldHi); b.rect(11, 10, 1, 2, goldSh);
    b.rect(9, 13, 3, 2, gold); b.rect(9, 13, 2, 1, goldHi); b.px(11, 14, goldSh);
    b.px(8, 15, goldSh);
    return b;
}

function makePotion() {
    const b = new Bitmap(16, 20);
    const glass = [164, 190, 192], glassHi = [232, 248, 244], cork = [146, 102, 58], corkDark = [92, 62, 34];
    const liquid = [178, 44, 44], liquidHi = [236, 98, 74], liquidDark = [108, 26, 34];
    for (let y = 7; y < 20; y++) for (let x = 1; x < 15; x++) {
        const d = Math.hypot((x - 8) / 6.2, (y - 13.2) / 5.8);
        if (d <= 1) {
            let col = glass;
            if (d < 0.82) col = y > 10 ? (x < 7 && y < 14 ? liquidHi : liquid) : glass;
            if (y > 16 || x > 12) col = y > 10 ? liquidDark : glass;
            if (d > 0.9 && y > 8) col = glass;
            b.px(x, y, col);
        }
    }
    b.rect(6, 5, 4, 4, glass); b.rect(6, 5, 1, 4, glassHi); b.rect(9, 5, 1, 4, [110, 136, 142]);
    b.rect(6, 2, 4, 3, cork); b.rect(6, 2, 4, 1, [184, 136, 82]); b.rect(9, 3, 1, 2, corkDark);
    b.rect(5, 6, 6, 1, [112, 138, 146]);
    b.rect(4, 11, 1, 3, glassHi); b.px(5, 9, glassHi); b.px(11, 13, liquidHi); b.px(7, 15, [255, 178, 142]);
    return b;
}

function makeSigil() {
    const b = new Bitmap(24, 24);
    const frame = [202, 154, 66], frameHi = [255, 228, 146], frameDark = [108, 72, 34];
    const inner = [186, 74, 34], ember = [255, 138, 44], emberHi = [255, 232, 156];
    // Hanging chain hint
    b.rect(11, 0, 2, 3, frameDark); b.rect(12, 0, 1, 3, frame);
    for (let y = 2; y < 23; y++) for (let x = 1; x < 23; x++) {
        const dx = Math.abs(x - 12), dy = Math.abs(y - 12.5);
        const d = dx + dy;
        if (d <= 10) {
            let col = frame;
            if (d > 8.4) col = (x + y > 24) ? frameDark : frame;
            else if (d > 6.2) col = frameHi;
            else if (d > 3.4) col = (x + y > 24) ? inner : ember;
            else col = (d <= 1.8 ? emberHi : ember);
            if ((x === 12 || y === 12 || Math.abs(x - 12) === Math.abs(y - 12)) && d > 6.4 && d <= 8.4) col = emberHi;
            b.px(x, y, col);
        }
    }
    // tiny floating sparks
    b.px(3, 4, emberHi); b.px(20, 3, ember); b.px(2, 18, ember); b.px(21, 19, emberHi);
    b.px(12, 12, [255, 250, 224]);
    return b;
}

function makeStairs() {
    const b = new Bitmap(32, 40);
    const stone = [96, 92, 94], stoneHi = [142, 136, 128], stoneDark = [52, 50, 56], mortar = [26, 24, 30];
    // Stone archway
    for (let y = 0; y < 40; y++) for (let x = 0; x < 32; x++) {
        const arch = y < 13 ? Math.hypot((x - 16) / 13.5, (y - 15) / 13.5) <= 1 : (x >= 3 && x < 29);
        if (arch) {
            const inner = y < 13 ? Math.hypot((x - 16) / 9.2, (y - 16) / 10.5) <= 1 : (x >= 8 && x < 24);
            if (!inner) {
                let col = stone;
                const border = (x + y) % 6 === 0 || y % 7 === 0;
                if (border) col = mortar;
                else if (x < 6 || x > 26) col = stoneDark;
                else if (hash(x, y, 4) > 0.72) col = stoneHi;
                b.px(x, y, col);
            }
        }
    }
    // Opening with cool moonlit stair
    for (let y = 6; y < 40; y++) for (let x = 8; x < 24; x++) {
        if (y < 16 && Math.hypot((x - 16) / 8.6, (y - 16) / 10.2) > 1) continue;
        const t = (y - 6) / 34;
        const col = [
            Math.round(206 - t * 126), Math.round(228 - t * 122), Math.round(224 - t * 100)
        ];
        b.px(x, y, col);
    }
    // Stair steps
    for (let i = 0; i < 6; i++) {
        const y = 22 + i * 3;
        const x1 = 8 + (i === 0 ? 4 : 0), x2 = 24 - (i === 0 ? 4 : 0);
        b.rect(x1, y, x2 - x1, 3, shade([158, 168, 166], -i * 15));
        b.rect(x1, y, x2 - x1, 1, shade([222, 232, 226], -i * 17));
        b.rect(x1, y + 2, x2 - x1, 1, shade([76, 84, 90], -i * 6));
    }
    // Moonbeams / dust motes
    b.px(12, 12, [255, 255, 244]); b.px(19, 10, [255, 255, 244]); b.px(15, 16, [244, 252, 246]);
    b.px(21, 18, [226, 244, 236]); b.px(10, 20, [226, 244, 236]);
    // Moss on arch top
    for (let x = 5; x < 28; x++) if (hash(x, 2, 45) > 0.55) b.px(x, 1 + Math.floor(hash(x, 3, 45) * 3), [60, 88, 50]);
    return b;
}

function makeCrate() {
    const b = new Bitmap(24, 22);
    const wood = [110, 72, 40], woodHi = [154, 108, 62], woodDark = [66, 42, 26], seam = [34, 22, 14];
    const iron = [84, 88, 96], ironHi = [150, 156, 162];
    b.rect(2, 7, 20, 14, woodDark);
    for (let y = 8; y < 21; y++) for (let x = 3; x < 21; x++) {
        if (x % 6 === 0 || y === 8) continue;
        b.px(x, y, (y + x) % 9 === 0 ? woodDark : (x % 6 === 1 ? woodHi : wood));
    }
    // broken lid planks leaning at the top
    b.rect(1, 4, 12, 3, wood); b.rect(1, 4, 12, 1, woodHi); b.rect(11, 2, 11, 3, woodDark); b.rect(12, 2, 10, 1, wood);
    b.rect(14, 6, 3, 2, woodDark); b.rect(19, 5, 4, 2, wood);
    // diagonal brace and corner iron
    for (let i = 0; i < 12; i++) b.px(5 + i, 10 + i, woodHi);
    for (let i = 0; i < 12; i++) b.px(6 + i, 10 + i, woodDark);
    b.rect(2, 7, 2, 14, iron); b.rect(20, 7, 2, 14, iron); b.rect(2, 19, 20, 2, iron);
    b.rect(3, 8, 1, 1, ironHi); b.rect(20, 8, 1, 1, ironHi); b.px(4, 19, ironHi); b.px(19, 19, ironHi);
    b.rect(9, 13, 6, 4, seam); b.rect(10, 12, 4, 1, seam); // dark gap where the key sat
    b.px(11, 14, [214, 162, 74]); b.px(12, 15, [126, 86, 38]);
    return b;
}

// ── Build all assets ───────────────────────────────────────────────────────
const timingStart = Date.now();
console.log('Generating Duskhollow assets ->', OUT);
const assets = {
    'wall_stone.png': makeWallStone(), 'wall_moss.png': makeWallMoss(), 'wall_crypt.png': makeWallCrypt(),
    'wall_pillar.png': makeWallPillar(), 'wall_door.png': makeWallDoor(),
    'rat.png': makeRat(), 'thrall.png': makeThrall(), 'warden.png': makeWarden(),
    'key.png': makeKey(), 'potion.png': makePotion(), 'sigil.png': makeSigil(),
    'stairs.png': makeStairs(), 'crate.png': makeCrate()
};
Object.keys(assets).forEach(name => writePNG(name, assets[name]));

if (process.argv.includes('--preview')) {
    const sheet = new Bitmap(960, 420);
    sheet.fill([22, 20, 28]);
    const blit = (bmp, x0, y0, scale) => {
        for (let y = 0; y < bmp.h; y++) for (let x = 0; x < bmp.w; x++) {
            const i = (y * bmp.w + x) * 4;
            const col = [bmp.data[i], bmp.data[i + 1], bmp.data[i + 2], bmp.data[i + 3]];
            if (col[3] === 0) continue;
            sheet.rect(x0 + x * scale, y0 + y * scale, scale, scale, col);
        }
    };
    let x = 12;
    ['wall_stone.png', 'wall_moss.png', 'wall_crypt.png', 'wall_pillar.png', 'wall_door.png'].forEach(n => {
        blit(assets[n], x, 12, 2); x += 140;
    });
    x = 12;
    ['rat.png', 'thrall.png', 'warden.png', 'key.png', 'potion.png', 'sigil.png', 'stairs.png', 'crate.png'].forEach(n => {
        blit(assets[n], x, 170, 3); x += assets[n].w * 3 + 18;
    });
    const pp = path.join(require('os').tmpdir(), 'duskhollow-assets-preview.png');
    fs.writeFileSync(pp, (() => {
        const raw = Buffer.alloc((sheet.w * 4 + 1) * sheet.h);
        for (let y = 0; y < sheet.h; y++) {
            raw[y * (sheet.w * 4 + 1)] = 0;
            Buffer.from(sheet.data.buffer, y * sheet.w * 4, sheet.w * 4).copy(raw, y * (sheet.w * 4 + 1) + 1);
        }
        const ih = Buffer.alloc(13); ih.writeUInt32BE(sheet.w, 0); ih.writeUInt32BE(sheet.h, 4); ih[8] = 8; ih[9] = 6;
        return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
    })());
    console.log('  preview:', pp);
}
console.log('Done in', Date.now() - timingStart, 'ms');
