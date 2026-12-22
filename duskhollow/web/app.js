(function () {
    'use strict';

    // ─────────────────────────────────────────────────────────────────────
    //  DUSKHOLLOW — 320×200 retro dungeon crawler frontend
    //  The .if engine owns the dungeon state; this file is only eyes + input.
    // ─────────────────────────────────────────────────────────────────────

    var VW = 320, VH = 200, VIEW_H = 132, HUD_Y = VIEW_H;
    var FOV = 0.70;                           // horizontal half-FOV tangent
    var PROJ_DIST = (VW / 2) / FOV;           // projection plane distance
    var TEX_SIZE = 64;
    var MAX_VIEW_DIST = 42;

    var COL = {
        ink: '#e9d9b4', inkDim: '#a39278', inkFaint: '#6e6255',
        gold: '#d8a84e', goldHi: '#ffe29a', goldDim: '#8a642e',
        blood: '#a43228', bloodHi: '#d86147', bloodDark: '#5f1c17',
        steel: '#aeb8c0', moon: '#cde2df', green: '#7fb37a', greenHi: '#b5e0a2',
        panel: '#151118', panelHi: '#241d25', panelLow: '#0c090e', border: '#5a4630',
        shadow: '#050409', black: '#08070b'
    };

    // ── 5×7 bitmap font (all text is upper-cased before rendering) ────────
    var FONT = {
        'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
        'B': ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
        'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
        'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
        'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
        'F': ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
        'G': ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
        'H': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
        'I': ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
        'J': ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
        'K': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
        'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
        'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
        'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
        'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
        'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
        'Q': ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
        'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
        'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
        'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
        'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
        'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
        'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
        'X': ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
        'Y': ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
        'Z': ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
        '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
        '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
        '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
        '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
        '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
        '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
        '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
        '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
        '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
        '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
        '.': ['00000', '00000', '00000', '00000', '00000', '00110', '00110'],
        ',': ['00000', '00000', '00000', '00000', '00110', '00110', '00100'],
        ':': ['00000', '00110', '00110', '00000', '00110', '00110', '00000'],
        ';': ['00000', '00110', '00110', '00000', '00110', '00110', '00100'],
        '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
        '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100'],
        "'": ['00100', '00100', '00000', '00000', '00000', '00000', '00000'],
        '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
        '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
        '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
        '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
        '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
        ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
        '[': ['01110', '01000', '01000', '01000', '01000', '01000', '01110'],
        ']': ['01110', '00010', '00010', '00010', '00010', '00010', '01110'],
        '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
        '*': ['00000', '10101', '01110', '11111', '01110', '10101', '00000'],
        '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
        '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
        '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
        '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
        '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
        '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
        '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100']
    };

    function textWidth(text, scale) {
        scale = scale || 1;
        return text.length ? text.length * 6 * scale - scale : 0;
    }

    function drawText(g, text, x, y, color, scale) {
        scale = scale || 1;
        g.fillStyle = color;
        text = String(text).toUpperCase();
        var cx = Math.round(x), cy = Math.round(y);
        for (var i = 0; i < text.length; i++) {
            var ch = text.charAt(i);
            if (ch !== ' ') {
                var glyph = FONT[ch];
                if (glyph) {
                    for (var row = 0; row < 7; row++) {
                        var bits = glyph[row];
                        for (var col = 0; col < 5; col++) {
                            if (bits.charAt(col) === '1') {
                                g.fillRect(cx + col * scale, cy + row * scale, scale, scale);
                            }
                        }
                    }
                }
            }
            cx += 6 * scale;
        }
    }

    function drawTextShadow(g, text, x, y, color, scale, shadowColor, shadowOff) {
        scale = scale || 1;
        shadowOff = shadowOff === undefined ? 1 : shadowOff;
        if (shadowOff > 0) drawText(g, text, x + shadowOff, y + shadowOff, shadowColor || '#050408', scale);
        drawText(g, text, x, y, color, scale);
    }

    function drawCentered(g, text, cx, y, color, scale, shadow) {
        var x = Math.round(cx - textWidth(text, scale || 1) / 2);
        if (shadow) drawTextShadow(g, text, x, y, color, scale, shadow, 1);
        else drawText(g, text, x, y, color, scale);
    }

    function wrapText(text, maxChars) {
        var paragraphs = String(text).toUpperCase().split(/\n/);
        var out = [];
        for (var p = 0; p < paragraphs.length; p++) {
            var words = paragraphs[p].trim().split(/\s+/);
            var line = '';
            for (var w = 0; w < words.length; w++) {
                var word = words[w];
                if (!word) continue;
                if (!line.length) {
                    while (word.length > maxChars) {
                        out.push(word.slice(0, maxChars));
                        word = word.slice(maxChars);
                    }
                    line = word;
                } else if (line.length + 1 + word.length <= maxChars) {
                    line += ' ' + word;
                } else {
                    out.push(line);
                    line = '';
                    while (word.length > maxChars) {
                        out.push(word.slice(0, maxChars));
                        word = word.slice(maxChars);
                    }
                    line = word;
                }
            }
            if (line.length || !words.length) out.push(line);
        }
        return out;
    }

    // ── Assets ─────────────────────────────────────────────────────────────
    var ASSET_NAMES = [
        'wall_stone', 'wall_moss', 'wall_crypt', 'wall_pillar', 'wall_door',
        'rat', 'thrall', 'warden', 'key', 'potion', 'sigil', 'stairs', 'crate'
    ];
    var assets = {};
    var assetsReady = false;

    function loadAssets(done) {
        var remaining = ASSET_NAMES.length;
        var failed = false;
        function step() {
            remaining--;
            if (remaining <= 0) {
                assetsReady = !failed;
                done();
            }
        }
        ASSET_NAMES.forEach(function (name) {
            var img = new Image();
            img.onload = function () { assets[name] = img; step(); };
            img.onerror = function () { failed = true; step(); };
            img.src = 'assets/' + name + '.png';
        });
    }

    // ── Canvas / DOM ───────────────────────────────────────────────────────
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var bootEl = document.getElementById('boot');
    ctx.imageSmoothingEnabled = false;
    var displayScale = 1;

    function resizeCanvas() {
        var sx = window.innerWidth / VW;
        var sy = window.innerHeight / VH;
        var scale = Math.min(sx, sy);
        if (scale >= 2) scale = Math.floor(scale);
        else scale = Math.max(0.6, scale);
        displayScale = scale;
        canvas.style.width = Math.round(VW * scale) + 'px';
        canvas.style.height = Math.round(VH * scale) + 'px';
    }

    function pointerToVirtual(e) {
        var rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) / rect.width * VW,
            y: (e.clientY - rect.top) / rect.height * VH
        };
    }

    // ── Game state driven by the .if engine ────────────────────────────────
    var game = null;
    var outputBuf = '';
    var mapGrid = [];
    var mapRows = 0;
    var state = null;
    var logMessages = [];
    var logCache = null;
    var logCacheDirty = true;
    var visited = {};
    var revealedRooms = {};
    var overlay = null;            // null | 'map' | 'help'
    var fx = {
        swing: 0, hit: 0, kill: 0, hurt: 0, pickup: 0, drink: 0, door: 0,
        endAt: 0, shakeX: 0, winAt: 0, deadAt: 0
    };
    var buttonFlash = {};
    var buttons = [];
    var hoverButton = null;
    var lastInputAt = 0;

    var view = {
        x: 3.5, y: 10.5, angle: -Math.PI / 2,
        targetX: 3.5, targetY: 10.5, targetAngle: -Math.PI / 2,
        init: false, bob: 0
    };

    var LAYER = null;              // cached HUD background
    var floorTex = null, ceilTex = null;
    var viewImage = null, viewPixels = null;
    var zBuffer = new Array(VW);
    var spriteTint = null;

    // ── Helpers ────────────────────────────────────────────────────────────
    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
    function clamp255(v) { return v < 0 ? 0 : (v > 255 ? 255 : v | 0); }
    function distCells(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); }

    function dirToAngle(d) {
        return -Math.PI / 2 + d * Math.PI / 2;
    }
    function nearestAngle(from, to) {
        var diff = to - from;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return from + diff;
    }

    function tileAt(x, y) {
        if (y < 0 || y >= mapRows || x < 0 || x >= 15) return 0;
        return mapGrid[y].charAt(x) | 0;
    }
    function isVisited(x, y) { return !!visited[x + ',' + y]; }
    function markVisited(x, y) {
        if (x < 0 || x > 14 || y < 0 || y > 12) return;
        visited[x + ',' + y] = true;
    }
    function revealRect(x1, y1, x2, y2) {
        for (var y = y1; y <= y2; y++) for (var x = x1; x <= x2; x++) {
            if (tileAt(x, y) !== 0) markVisited(x, y);
        }
    }
    function revealAround(px, py, radius) {
        for (var dy = -radius; dy <= radius; dy++) for (var dx = -radius; dx <= radius; dx++) {
            if (dx * dx + dy * dy > radius * radius + 0.5) continue;
            var x = px + dx, y = py + dy;
            if (tileAt(x, y) !== 0) {
                // Do not reveal through a solid wall.
                var steps = Math.max(Math.abs(dx), Math.abs(dy));
                var clear = true;
                for (var s = 1; s < steps; s++) {
                    var ix = Math.round(px + dx * s / steps), iy = Math.round(py + dy * s / steps);
                    var t = tileAt(ix, iy);
                    if (t === 0 || t === 4 || (t === 2 && !(state && state.door))) { clear = false; break; }
                }
                if (clear) markVisited(x, y);
            }
        }
        // Reveal the wall faces directly bordering known floor.
        for (var yy = Math.max(0, py - radius - 1); yy <= Math.min(12, py + radius + 1); yy++) {
            for (var xx = Math.max(0, px - radius - 1); xx <= Math.min(14, px + radius + 1); xx++) {
                if (tileAt(xx, yy) !== 0) continue;
                var near = false;
                for (var k = 0; k < 4; k++) {
                    var nx = xx + [1, -1, 0, 0][k], ny = yy + [0, 0, 1, -1][k];
                    if (isVisited(nx, ny)) { near = true; break; }
                }
                if (near) markVisited(xx, yy);
            }
        }
    }

    function revealFromState() {
        if (!state || !mapGrid.length) return;
        revealRect(2, 8, 5, 11);           // starting hall
        if (state.seen[0]) revealRect(2, 4, 5, 6);
        if (state.seen[1]) revealRect(9, 7, 13, 10);
        if (state.seen[2]) {
            revealRect(8, 2, 13, 4);
            revealRect(11, 1, 11, 5);
            revealRect(11, 6, 11, 6);
        }
        if (state.px <= 5 && state.py <= 7) revealRect(3, 7, 3, 7);
        if (state.px >= 6 && state.py === 10) revealRect(6, 10, 8, 10);
        revealAround(state.px, state.py, 2);
    }

    // ── Protocol parsing ───────────────────────────────────────────────────
    function queueOutput(text) {
        if (text) outputBuf += text;
    }

    function parseState(line) {
        var t = line.trim().split(/\s+/);
        if (t.length < 32) return null;
        function n(i) { return parseInt(t[i], 10) || 0; }
        return {
            px: n(0), py: n(1), dir: n(2), hp: n(3), maxhp: n(4), potions: n(5),
            has_key: n(6) === 1, has_sigil: n(7) === 1, door: n(8) === 1,
            won: n(9) === 1, dead: n(10) === 1, turns: n(11), kills: n(12),
            monsters: [
                { id: 1, name: 'Giant rat', x: n(13), y: n(14), hp: n(15) },
                { id: 2, name: 'Giant rat', x: n(16), y: n(17), hp: n(18) },
                { id: 3, name: 'Bone thrall', x: n(19), y: n(20), hp: n(21) },
                { id: 4, name: 'Hollow Warden', x: n(22), y: n(23), hp: n(24) }
            ],
            r1x: n(13), r1y: n(14), r1hp: n(15),
            r2x: n(16), r2y: n(17), r2hp: n(18),
            skx: n(19), sky: n(20), skhp: n(21),
            wdx: n(22), wdy: n(23), wdhp: n(24),
            key_taken: n(25) === 1,
            pot_taken: [n(26) === 1, n(27) === 1, n(28) === 1],
            seen: [n(29) === 1, n(30) === 1, n(31) === 1]
        };
    }

    function addLog(text) {
        text = String(text || '').replace(/\s+/g, ' ').trim();
        if (!text) return;
        logMessages.push(text);
        while (logMessages.length > 60) logMessages.shift();
        logCacheDirty = true;
    }

    function handleEvent(kind) {
        var now = performance.now();
        if (kind === 'hit') fx.hit = now + 150;
        else if (kind === 'kill') fx.kill = now + 280;
        else if (kind === 'hurt') fx.hurt = now + 300;
        else if (kind === 'pickup') fx.pickup = now + 420;
        else if (kind === 'drink') fx.drink = now + 420;
        else if (kind === 'door') fx.door = now + 350;
        else if (kind === 'miss') { /* swing is already playing */ }
        else if (kind === 'win') fx.winAt = now;
        else if (kind === 'dead') fx.deadAt = now;
    }

    function applyState(next) {
        if (!next) return;
        var first = !state;
        var prev = state;
        state = next;
        if (first || !view.init) {
            view.x = next.px + 0.5; view.y = next.py + 0.5;
            view.angle = dirToAngle(next.dir);
            view.targetX = view.x; view.targetY = view.y; view.targetAngle = view.angle;
            view.init = true;
        } else {
            view.targetX = next.px + 0.5;
            view.targetY = next.py + 0.5;
            view.targetAngle = nearestAngle(view.angle, dirToAngle(next.dir));
        }
        if (first) {
            fx.winAt = next.won ? performance.now() : 0;
            fx.deadAt = next.dead ? performance.now() : 0;
        }
        if (prev && !prev.dead && next.dead) fx.deadAt = performance.now();
        if (prev && !prev.won && next.won) fx.winAt = performance.now();
        revealFromState();
    }

    function flushOutput() {
        var text = outputBuf;
        outputBuf = '';
        if (!text) return;
        var lines = text.replace(/\r/g, '').split('\n');
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line) continue;
            if (line.indexOf('> <#') === 0) line = line.slice(2);
            if (line === '>' || line === '>') continue;
            // Machine-data tags carry their payload inside the tag (<# state ... #>).
            var proto = line.match(/^<#\s*(state|map|event)\s+(.*?)#>\s*$/i);
            if (proto) {
                var payload = proto[2].trim();
                var kind = proto[1].toLowerCase();
                if (kind === 'state') {
                    applyState(parseState(payload));
                } else if (kind === 'map') {
                    if (payload.length >= 13) {
                        mapGrid.push(payload);
                        mapRows = mapGrid.length;
                    }
                } else if (kind === 'event') {
                    handleEvent(payload);
                }
                continue;
            }
            // Tags are case-insensitive; normalize spaced/unspaced forms (<# log #>, <#LOG#>) alike.
            line = line.replace(/^<#\s*([A-Za-z_/][A-Za-z0-9_/]*)\s*#>/, function (m, g) { return '<#' + g.toUpperCase() + '#>'; });
            if (line.indexOf('<#LOG#>') === 0) {
                addLog(line.slice(7));
            }
            // Any other engine prose is intro/help text and stays hidden.
        }
    }

    function sendAction(command) {
        if (!game) return;
        outputBuf = '';
        game.sendInput(command);
        flushOutput();
    }

    // ── Asset-backed drawing helpers ───────────────────────────────────────
    function drawSpriteSmall(g, name, x, y, w, h, alpha) {
        var img = assets[name];
        if (!img) return;
        var prev = g.globalAlpha;
        g.globalAlpha = alpha === undefined ? 1 : alpha;
        g.drawImage(img, Math.round(x), Math.round(y), w, h);
        g.globalAlpha = prev;
    }

    // ── Floor and ceiling pattern tables ───────────────────────────────────
    function buildFloorTextures() {
        floorTex = new Uint8Array(64 * 64 * 3);
        ceilTex = new Uint8Array(64 * 64 * 3);
        for (var y = 0; y < 64; y++) for (var x = 0; x < 64; x++) {
            var i = (y * 64 + x) * 3;
            // Floor: two-by-two worn flagstones in each cell.
            var lx = x % 32, ly = y % 32;
            var slab = (x < 32 ? 0 : 1) + (y < 32 ? 0 : 2);
            var base = [92, 86, 80];
            var tone = Math.floor(hash2(x, y, 17) * 18) - 9;
            var slabTone = [0, -6, 5, -3][slab];
            var r = base[0] + tone + slabTone, g = base[1] + tone + slabTone, b = base[2] + tone + slabTone;
            if (lx < 2 || ly < 2 || lx > 29 || ly > 29) { r = 43; g = 39; b = 42; }
            else if (lx === 2 || ly === 2) { r += 16; g += 15; b += 12; }
            else if (lx === 29 || ly === 29) { r -= 18; g -= 17; b -= 15; }
            else if (hash2(x, y, 31) > 0.93) { r -= 26; g -= 24; b -= 22; }
            floorTex[i] = clamp255(r); floorTex[i + 1] = clamp255(g); floorTex[i + 2] = clamp255(b);

            // Ceiling: darker rough vault stone.
            var cx = x % 16, cy = y % 16;
            var ct = Math.floor(hash2(x, y, 53) * 16) - 8;
            var cr = 52 + ct, cg = 49 + ct, cb = 62 + ct;
            if (cx === 0 || cy === 0) { cr = 28; cg = 26; cb = 35; }
            else if (cx === 1 || cy === 1) { cr += 10; cg += 10; cb += 12; }
            else if (cx === 15 || cy === 15) { cr -= 12; cg -= 12; cb -= 12; }
            ceilTex[i] = clamp255(cr); ceilTex[i + 1] = clamp255(cg); ceilTex[i + 2] = clamp255(cb);
        }
    }

    function hash2(x, y, seed) {
        var n = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 127412, 2246822519) ^ Math.imul(seed, 3266489917);
        n = Math.imul(n ^ (n >>> 15), 2246822519);
        n = Math.imul(n ^ (n >>> 13), 3266489917);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    }

    function prepareBuffers() {
        viewImage = ctx.createImageData(VW, VIEW_H);
        viewPixels = new Uint32Array(viewImage.data.buffer);
        spriteTint = document.createElement('canvas');
        spriteTint.width = 64;
        spriteTint.height = 64;
        var sctx = spriteTint.getContext('2d');
        sctx.imageSmoothingEnabled = false;
        spriteTint._ctx = sctx;
        buildFloorTextures();
        buildHudLayer();
    }

    // ── 3D viewport renderer (raycasting + floor casting + sprites) ────────
    var cam = {};

    function renderViewport(now) {
        if (!state || !mapGrid.length) {
            ctx.fillStyle = '#07060a';
            ctx.fillRect(0, 0, VW, VIEW_H);
            return;
        }
        if (!viewImage) prepareBuffers();
        var g = ctx;

        var dt = cam.lastNow ? Math.min(0.05, (now - cam.lastNow) / 1000) : 0.016;
        cam.lastNow = now;
        var k = Math.min(1, dt * 13);
        var prevX = view.x, prevY = view.y;
        view.x += (view.targetX - view.x) * k;
        view.y += (view.targetY - view.y) * k;
        view.angle += (view.targetAngle - view.angle) * k;
        var moving = Math.abs(view.targetX - prevX) + Math.abs(view.targetY - prevY) > 0.015;
        view.bob += dt * (moving ? 11 : 2.2);
        var bobY = Math.round(Math.sin(view.bob) * (moving ? 1.2 : 0.25));

        var posX = view.x, posY = view.y;
        var dirX = Math.cos(view.angle), dirY = Math.sin(view.angle);
        var planeX = -dirY * FOV, planeY = dirX * FOV;
        var horizon = Math.round(VIEW_H / 2) + bobY;
        var torch = 0.92 + 0.055 * Math.sin(now * 0.011) + 0.025 * Math.sin(now * 0.029 + 1.7);
        var lowHp = state.hp <= state.maxhp * 0.3 && !state.dead && !state.won;
        if (lowHp) torch *= 0.9 + 0.05 * Math.sin(now * 0.006);

        cam.posX = posX; cam.posY = posY;
        cam.dirX = dirX; cam.dirY = dirY; cam.planeX = planeX; cam.planeY = planeY;
        cam.horizon = horizon; cam.torch = torch;

        // ---- Floor and ceiling cast ----
        var pixels = viewPixels;
        var horizonRowColor = 0xff0b0a10;
        for (var y = 0; y < VIEW_H; y++) {
            var p = y - horizon;
            var rowBase = y * VW;
            if (p === 0) {
                for (var hx = 0; hx < VW; hx++) pixels[rowBase + hx] = horizonRowColor;
                continue;
            }
            var isFloor = p > 0;
            var absP = isFloor ? p : -p;
            var rowDist = (0.5 * PROJ_DIST) / absP;
            if (rowDist > MAX_VIEW_DIST) rowDist = MAX_VIEW_DIST;
            var stepX = rowDist * (2 * planeX) / VW;
            var stepY = rowDist * (2 * planeY) / VW;
            var fx = posX + rowDist * (dirX - planeX);
            var fy = posY + rowDist * (dirY - planeY);
            var fogBase = 1.12 / (1 + rowDist * 0.16);
            if (!isFloor) fogBase *= 0.68;
            fogBase *= torch;
            if (fogBase > 1.02) fogBase = 1.02;
            if (fogBase < 0.16) fogBase = 0.16;
            var tex = isFloor ? floorTex : ceilTex;
            for (var x = 0; x < VW; x++) {
                var cellX = Math.floor(fx), cellY = Math.floor(fy);
                var tile = tileAt(cellX, cellY);
                if (isFloor && tile === 0) {
                    pixels[rowBase + x] = 0xff0b0a10;
                } else {
                    var tx = ((fx - Math.floor(fx)) * 64) | 0;
                    var ty = ((fy - Math.floor(fy)) * 64) | 0;
                    if (tx > 63) tx = 63; if (ty > 63) ty = 63;
                    var ti = (ty * 64 + tx) * 3;
                    var r = clamp255(tex[ti] * fogBase);
                    var gg = clamp255(tex[ti + 1] * fogBase);
                    var bb = clamp255(tex[ti + 2] * fogBase);
                    pixels[rowBase + x] = 0xff000000 | (bb << 16) | (gg << 8) | r;
                }
                fx += stepX; fy += stepY;
            }
        }
        g.putImageData(viewImage, 0, 0);

        // ---- Wall slices ----
        for (var wx = 0; wx < VW; wx++) {
            var cameraX = 2 * wx / VW - 1;
            var rayDirX = dirX + planeX * cameraX;
            var rayDirY = dirY + planeY * cameraX;
            var mapX = Math.floor(posX), mapY = Math.floor(posY);
            var deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
            var deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);
            var stepXw, stepYw, sideDistX, sideDistY;
            if (rayDirX < 0) { stepXw = -1; sideDistX = (posX - mapX) * deltaDistX; }
            else { stepXw = 1; sideDistX = (mapX + 1 - posX) * deltaDistX; }
            if (rayDirY < 0) { stepYw = -1; sideDistY = (posY - mapY) * deltaDistY; }
            else { stepYw = 1; sideDistY = (mapY + 1 - posY) * deltaDistY; }
            var hitTile = 0, side = 0, steps = 0, hitX = mapX, hitY = mapY;
            while (steps++ < 40) {
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX; hitX += stepXw; side = 0;
                } else {
                    sideDistY += deltaDistY; hitY += stepYw; side = 1;
                }
                var t = tileAt(hitX, hitY);
                if (t === 2 && state.door) continue;     // open iron gate
                if (t === 0 || t === 2 || t === 4) { hitTile = t; break; }
            }
            var perpDist;
            if (side === 0) perpDist = (hitX - posX + (1 - stepXw) / 2) / rayDirX;
            else perpDist = (hitY - posY + (1 - stepYw) / 2) / rayDirY;
            if (perpDist < 0.05) perpDist = 0.05;
            zBuffer[wx] = perpDist;

            var lineHeight = Math.floor(PROJ_DIST / perpDist);
            if (lineHeight > 760) lineHeight = 760;
            if (lineHeight < 1) lineHeight = 1;
            var drawStart = Math.floor(horizon - lineHeight / 2);

            var wallX = side === 0 ? posY + perpDist * rayDirY : posX + perpDist * rayDirX;
            wallX -= Math.floor(wallX);
            var texX = Math.floor(wallX * TEX_SIZE);
            if (texX < 0) texX = 0; if (texX > 63) texX = 63;
            if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) texX = 63 - texX;

            var texImg;
            if (hitTile === 4) texImg = assets.wall_pillar || assets.wall_stone;
            else if (hitTile === 2) texImg = assets.wall_door || assets.wall_stone;
            else if (hitY <= 6 && hitX >= 7) texImg = assets.wall_crypt || assets.wall_stone;
            else if (hitX <= 6 && hitY <= 7) texImg = assets.wall_moss || assets.wall_stone;
            else texImg = assets.wall_stone;
            if (texImg) {
                g.drawImage(texImg, texX, 0, 1, TEX_SIZE, wx, drawStart, 1, lineHeight);
            } else {
                g.fillStyle = '#4a4444'; g.fillRect(wx, drawStart, 1, lineHeight);
            }
            var light = (1 / (1 + perpDist * 0.21)) * torch;
            if (side === 1) light *= 0.78;
            if (hitTile === 2) light += 0.06;
            var alpha = clamp(1 - light, 0, 0.86);
            if (alpha > 0.01) {
                g.fillStyle = 'rgba(7,6,12,' + alpha.toFixed(3) + ')';
                g.fillRect(wx, drawStart, 1, lineHeight);
            }
        }

        // ---- Sprites (sorted back to front) ----
        var sprites = buildSprites(now);
        sprites.sort(function (a, b) {
            var da = (a.x - posX) * (a.x - posX) + (a.y - posY) * (a.y - posY);
            var db = (b.x - posX) * (b.x - posX) + (b.y - posY) * (b.y - posY);
            return db - da;
        });
        var invDet = 1 / (planeX * dirY - dirX * planeY);
        for (var si = 0; si < sprites.length; si++) {
            var sp = sprites[si];
            var img = assets[sp.img];
            if (!img) continue;
            var relX = sp.x - posX, relY = sp.y - posY;
            var transformX = invDet * (dirY * relX - dirX * relY);
            var transformY = invDet * (-planeY * relX + planeX * relY);
            if (transformY <= 0.22) continue;
            if (sp.skipDist && (relX * relX + relY * relY) < sp.skipDist * sp.skipDist) continue;

            var screenX = Math.floor((VW / 2) * (1 + transformX / transformY));
            var spriteH = Math.floor(sp.h * PROJ_DIST / transformY);
            if (spriteH < 2) continue;
            if (spriteH > 640) spriteH = 640;
            var fullW = Math.floor(spriteH * (img.width / img.height));
            var left = Math.floor(screenX - fullW / 2);
            var z0 = sp.z0 || 0;
            var bottom = Math.floor(horizon + (0.5 - z0) * PROJ_DIST / transformY + (sp.bob || 0) * PROJ_DIST / transformY);
            var top = bottom - spriteH;

            var bright = clamp((1 / (1 + transformY * 0.2)) * torch, 0.24, 1);
            var tinted = tintSprite(spriteTint, img, bright, now < fx.hit ? 0.38 : 0, now < fx.kill && sp.kind === 'enemy' ? 0.2 : 0);
            if (!tinted) continue;

            var c0 = Math.max(0, left), c1 = Math.min(VW - 1, left + fullW - 1);
            for (var c = c0; c <= c1; c++) {
                if (sp.depthBias) {
                    if (transformY - sp.depthBias > zBuffer[c]) continue;
                } else if (transformY > zBuffer[c]) continue;
                var srcX = Math.floor((c - left) * img.width / fullW);
                if (srcX < 0) srcX = 0; if (srcX >= img.width) srcX = img.width - 1;
                g.drawImage(spriteTint, srcX, 0, 1, img.height, c, top, 1, spriteH);
            }
        }

        // ---- Viewport overlays and HUD ----
        drawViewportFx(g, now);
        drawLogBand(g);
        drawHud(g, now);
        if (state.dead) drawDeadOverlay(g, now);
        else if (state.won) drawWinOverlay(g, now);
        else if (overlay === 'map') drawMapOverlay(g);
        else if (overlay === 'help') drawHelpOverlay(g);
    }

    function tintSprite(tcanvas, img, brightness, whiteFlash, redFlash) {
        var sctx = tcanvas._ctx;
        if (tcanvas.width !== img.width || tcanvas.height !== img.height) {
            tcanvas.width = img.width;
            tcanvas.height = img.height;
            sctx = tcanvas.getContext('2d');
            sctx.imageSmoothingEnabled = false;
            tcanvas._ctx = sctx;
        }
        sctx.clearRect(0, 0, img.width, img.height);
        sctx.globalCompositeOperation = 'source-over';
        sctx.globalAlpha = 1;
        sctx.drawImage(img, 0, 0);
        var dark = clamp(1 - brightness, 0, 0.82);
        if (dark > 0.01) {
            sctx.globalCompositeOperation = 'source-atop';
            sctx.fillStyle = 'rgba(7,6,13,' + dark.toFixed(3) + ')';
            sctx.fillRect(0, 0, img.width, img.height);
        }
        if (whiteFlash > 0) {
            sctx.globalCompositeOperation = 'source-atop';
            sctx.fillStyle = 'rgba(255,246,224,' + whiteFlash.toFixed(2) + ')';
            sctx.fillRect(0, 0, img.width, img.height);
        }
        if (redFlash > 0) {
            sctx.globalCompositeOperation = 'source-atop';
            sctx.fillStyle = 'rgba(255,90,54,' + redFlash.toFixed(2) + ')';
            sctx.fillRect(0, 0, img.width, img.height);
        }
        sctx.globalCompositeOperation = 'source-over';
        return true;
    }

    function buildSprites(now) {
        var list = [];
        if (!state) return list;
        // Monsters
        if (state.r1hp > 0) list.push({ img: 'rat', x: state.r1x + 0.5, y: state.r1y + 0.5, h: 0.44, kind: 'enemy' });
        if (state.r2hp > 0) list.push({ img: 'rat', x: state.r2x + 0.5, y: state.r2y + 0.5, h: 0.44, kind: 'enemy' });
        if (state.skhp > 0) list.push({ img: 'thrall', x: state.skx + 0.5, y: state.sky + 0.5, h: 0.88, kind: 'enemy' });
        if (state.wdhp > 0) list.push({ img: 'warden', x: state.wdx + 0.5, y: state.wdy + 0.5, h: 1.2, kind: 'enemy' });
        // Exit stair
        if (!(state.px === 2 && state.py === 11)) {
            list.push({ img: 'stairs', x: 2.5, y: 11.5, h: 0.72, skipDist: 0.55 });
        }
        // Broken crate and key in the Great Hall
        if (!(state.px === 13 && state.py === 10)) {
            list.push({ img: 'crate', x: 13.5, y: 10.5, h: 0.34, skipDist: 0.5 });
        }
        if (!state.key_taken) list.push({ img: 'key', x: 13.5, y: 10.5, h: 0.3, z0: 0.3, bob: Math.sin(now * 0.004) * 0.02, skipDist: 0.5 });
        // Draughts
        if (!state.pot_taken[0] && !(state.px === 2 && state.py === 4)) list.push({ img: 'potion', x: 2.5, y: 4.5, h: 0.34, skipDist: 0.45 });
        if (!state.pot_taken[1] && !(state.px === 13 && state.py === 7)) list.push({ img: 'potion', x: 13.5, y: 7.5, h: 0.34, skipDist: 0.45 });
        if (!state.pot_taken[2] && !(state.px === 8 && state.py === 4)) list.push({ img: 'potion', x: 8.5, y: 4.5, h: 0.34, skipDist: 0.45 });
        // Ember Sigil floating over the alcove
        if (!state.has_sigil) list.push({ img: 'sigil', x: 11.5, y: 1.5, h: 0.42, z0: 0.42, bob: Math.sin(now * 0.0045) * 0.035, skipDist: 0.45 });
        return list;
    }

    // ── Viewport visual effects ────────────────────────────────────────────
    function drawViewportFx(g, now) {
        // Low-health crimson pulse around the edges.
        if (state && state.hp <= state.maxhp * 0.3 && !state.dead && !state.won) {
            var pulse = 0.22 + 0.1 * Math.sin(now * 0.007);
            g.fillStyle = 'rgba(150,30,26,' + pulse.toFixed(3) + ')';
            g.fillRect(0, 0, VW, 3); g.fillRect(0, VIEW_H - 3, VW, 3);
            g.fillRect(0, 0, 3, VIEW_H); g.fillRect(VW - 3, 0, 3, VIEW_H);
            g.fillStyle = 'rgba(150,30,26,' + (pulse * 0.45).toFixed(3) + ')';
            g.fillRect(0, 3, VW, 2); g.fillRect(0, VIEW_H - 5, VW, 2);
        }
        // Hurt flash.
        if (now < fx.hurt) {
            var a = (fx.hurt - now) / 300 * 0.45;
            g.fillStyle = 'rgba(180,32,24,' + a.toFixed(3) + ')';
            g.fillRect(0, 0, VW, 5); g.fillRect(0, VIEW_H - 5, VW, 5);
            g.fillRect(0, 0, 5, VIEW_H); g.fillRect(VW - 5, 0, 5, VIEW_H);
        }
        if (now < fx.pickup) {
            g.fillStyle = 'rgba(255,214,120,0.22)'; g.fillRect(0, 0, VW, 2);
        }
        if (now < fx.drink) {
            g.fillStyle = 'rgba(126,210,140,0.2)'; g.fillRect(0, 0, VW, 2);
        }
        // Sword swing overlay in the lower right of the viewport.
        if (now < fx.swing) {
            var t = 1 - (fx.swing - now) / 230;
            t = clamp(t, 0, 1);
            var ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            g.save();
            g.beginPath(); g.rect(0, 0, VW, VIEW_H); g.clip();
            g.translate(236, 132);
            g.rotate(-1.7 + ease * 2.5);
            // blade
            g.fillStyle = '#34383f'; g.fillRect(-3, -55, 8, 55);
            g.fillStyle = '#c8d0d4'; g.fillRect(-1, -53, 4, 53);
            g.fillStyle = '#f4f6f2'; g.fillRect(-1, -53, 1, 49);
            g.fillStyle = '#8b979f'; g.fillRect(3, -48, 2, 48);
            g.fillStyle = '#a73a2b'; g.fillRect(3, -32, 2, 3); // rust/blood nick
            // guard and hilt
            g.fillStyle = '#5a3a1c'; g.fillRect(-3, 0, 10, 6);
            g.fillStyle = '#d8a84e'; g.fillRect(-10, -4, 22, 4);
            g.fillStyle = '#ffe29a'; g.fillRect(-8, -4, 16, 1);
            g.fillStyle = '#3a2414'; g.fillRect(0, 6, 4, 12);
            g.fillStyle = '#d8a84e'; g.fillRect(-2, 18, 8, 4);
            // arc swipe
            g.strokeStyle = 'rgba(255,244,214,' + (0.4 * (1 - ease)).toFixed(2) + ')';
            g.lineWidth = 2;
            g.beginPath(); g.arc(0, 0, 56, Math.PI * 0.95, Math.PI * 1.45); g.stroke();
            g.restore();
        }
    }

    // ── Log band and HUD ───────────────────────────────────────────────────
    var LOG_BAND_H = 29;

    function drawLogBand(g) {
        if (!logCache) {
            logCache = document.createElement('canvas');
            logCache.width = VW; logCache.height = LOG_BAND_H;
            var lc = logCache.getContext('2d');
            lc.imageSmoothingEnabled = false;
            logCache._ctx = lc;
        }
        if (logCacheDirty) {
            logCacheDirty = false;
            var lc = logCache._ctx;
            lc.clearRect(0, 0, VW, LOG_BAND_H);
            lc.fillStyle = 'rgba(8,7,12,0.76)';
            lc.fillRect(0, 0, VW, LOG_BAND_H);
            lc.fillStyle = 'rgba(90,70,48,0.5)';
            lc.fillRect(0, LOG_BAND_H - 2, VW, 1);
            lc.fillStyle = 'rgba(0,0,0,0.4)';
            lc.fillRect(0, LOG_BAND_H - 1, VW, 1);
            var wrapped = [];
            for (var i = 0; i < logMessages.length; i++) {
                var lines = wrapText(logMessages[i], 48);
                for (var j = 0; j < lines.length; j++) wrapped.push(lines[j]);
            }
            while (wrapped.length > 3) wrapped.shift();
            for (var k = 0; k < wrapped.length; k++) {
                var yy = 3 + k * 9 + (3 - wrapped.length) * 4;
                var isLatest = k === wrapped.length - 1;
                drawText(lc, wrapped[k], 7, yy + 1, 'rgba(0,0,0,0.85)', 1);
                drawText(lc, wrapped[k], 6, yy, isLatest ? COL.ink : COL.inkDim, 1);
            }
        }
        g.drawImage(logCache, 0, 0);
    }

    function buildHudLayer() {
        LAYER = document.createElement('canvas');
        LAYER.width = VW; LAYER.height = VH - HUD_Y;
        var h = LAYER.getContext('2d');
        h.imageSmoothingEnabled = false;
        h.fillStyle = '#141017'; h.fillRect(0, 0, VW, VH - HUD_Y);
        // stone block seams
        for (var y = 0; y < 68; y += 17) {
            h.fillStyle = 'rgba(0,0,0,0.2)'; h.fillRect(0, y, VW, 1);
            h.fillStyle = 'rgba(255,220,170,0.035)'; h.fillRect(0, y + 1, VW, 1);
        }
        for (var x = 0; x < VW; x += 40) {
            h.fillStyle = 'rgba(0,0,0,0.14)';
            for (var yy = 0; yy < 68; yy++) if ((x + (Math.floor(yy / 17) % 2) * 20) % 80 === 0) h.fillRect(x, yy, 1, 1);
        }
        // top trim
        h.fillStyle = '#07060a'; h.fillRect(0, 0, VW, 2);
        h.fillStyle = '#5c4832'; h.fillRect(0, 2, VW, 1);
        h.fillStyle = '#2a2028'; h.fillRect(0, 3, VW, 1);
        // three recessed panels
        function inset(px, py, pw, ph) {
            h.fillStyle = '#0e0b12'; h.fillRect(px, py, pw, ph);
            h.fillStyle = '#1d1821'; h.fillRect(px + 1, py + 1, pw - 2, ph - 2);
            h.fillStyle = '#0b080e'; h.fillRect(px + 1, py + 1, pw - 2, 1);
            h.fillRect(px + 1, py + 1, 1, ph - 2);
            h.fillStyle = 'rgba(120,98,76,0.25)'; h.fillRect(px + 2, py + ph - 2, pw - 4, 1);
            h.fillRect(px + pw - 2, py + 2, 1, ph - 4);
            // brass corner studs
            h.fillStyle = COL.goldDim;
            h.fillRect(px + 2, py + 2, 1, 1); h.fillRect(px + pw - 3, py + 2, 1, 1);
            h.fillRect(px + 2, py + ph - 3, 1, 1); h.fillRect(px + pw - 3, py + ph - 3, 1, 1);
        }
        inset(2, 4, 90, 61);
        inset(95, 4, 125, 61);
        inset(223, 4, 94, 61);
    }

    function pushButton(list, id, x, y, w, h) {
        list.push({ id: id, x: x, y: y, w: w, h: h });
    }

    function drawButtonBase(g, x, y, w, h, style, pressed) {
        var pal;
        if (style === 'attack') pal = pressed ? ['#e7b65a', '#ffe29a', '#8a642e'] : ['#8d3026', '#cf5a43', '#4f1712'];
        else if (style === 'move') pal = pressed ? ['#a97c4e', '#e7c780', '#5e4125'] : ['#3c302c', '#705b48', '#1b1514'];
        else pal = pressed ? ['#a97c4e', '#e7c780', '#5e4125'] : ['#4a392c', '#81664b', '#231a14'];
        var dy = pressed ? 1 : 0;
        // hard drop shadow
        g.fillStyle = '#07060a'; g.fillRect(x + 1, y + 2, w, h);
        // body
        g.fillStyle = pal[0]; g.fillRect(x, y + dy, w, h);
        // top highlight and left highlight
        g.fillStyle = pal[1]; g.fillRect(x + 1, y + 1 + dy, w - 2, 2);
        g.fillRect(x + 1, y + 2 + dy, 1, h - 4);
        // bottom/right shade
        g.fillStyle = pal[2]; g.fillRect(x + 1, y + h - 2 + (pressed ? 1 : 0), w - 2, 2);
        g.fillRect(x + w - 2, y + 2 + dy, 1, h - 3);
        // dark border
        g.fillStyle = '#09070a'; g.fillRect(x, y + dy, w, 1); g.fillRect(x, y + h - 1 + dy, w, 1);
        g.fillRect(x, y + dy, 1, h); g.fillRect(x + w - 1, y + dy, 1, h);
        // rivets
        g.fillStyle = pressed ? '#fff0c0' : '#8e6e3c';
        g.fillRect(x + 2, y + 2 + dy, 1, 1); g.fillRect(x + w - 3, y + 2 + dy, 1, 1);
        g.fillRect(x + 2, y + h - 3 + dy, 1, 1); g.fillRect(x + w - 3, y + h - 3 + dy, 1, 1);
    }

    function drawTriangle(g, cx, cy, dir, color) {
        g.fillStyle = color;
        if (dir === 'up') {
            g.fillRect(cx - 1, cy - 6, 3, 2); g.fillRect(cx - 2, cy - 4, 5, 2);
            g.fillRect(cx - 3, cy - 2, 7, 2); g.fillRect(cx - 4, cy, 9, 2);
            g.fillRect(cx - 5, cy + 2, 11, 2);
        } else if (dir === 'down') {
            g.fillRect(cx - 5, cy - 4, 11, 2); g.fillRect(cx - 4, cy - 2, 9, 2);
            g.fillRect(cx - 3, cy, 7, 2); g.fillRect(cx - 2, cy + 2, 5, 2);
            g.fillRect(cx - 1, cy + 4, 3, 2);
        } else if (dir === 'left') {
            g.fillRect(cx - 6, cy - 1, 2, 3); g.fillRect(cx - 4, cy - 2, 2, 5);
            g.fillRect(cx - 2, cy - 3, 2, 7); g.fillRect(cx, cy - 4, 2, 9);
            g.fillRect(cx + 2, cy - 5, 2, 11);
        } else {
            g.fillRect(cx + 4, cy - 1, 2, 3); g.fillRect(cx + 2, cy - 2, 2, 5);
            g.fillRect(cx, cy - 3, 2, 7); g.fillRect(cx - 2, cy - 4, 2, 9);
            g.fillRect(cx - 4, cy - 5, 2, 11);
        }
    }

    function drawHud(g, now) {
        g.drawImage(LAYER, 0, HUD_Y);
        buttons = [];
        var active = state && !state.dead && !state.won;
        var flash = function (id) { return now < (buttonFlash[id] || 0); };
        var pressable = !state || (!state.dead && !state.won);

        // ── Movement pad ────────────────────────────────────────────────────
        var mx = [5, 35, 65], my = [HUD_Y + 7, HUD_Y + 37];
        var moveDefs = [
            { id: 'turnleft', x: mx[0], y: my[0], label: 'TL' },
            { id: 'forward', x: mx[1], y: my[0], tri: 'up' },
            { id: 'turnright', x: mx[2], y: my[0], label: 'TR' },
            { id: 'strafeleft', x: mx[0], y: my[1], tri: 'left' },
            { id: 'back', x: mx[1], y: my[1], tri: 'down' },
            { id: 'straferight', x: mx[2], y: my[1], tri: 'right' }
        ];
        for (var i = 0; i < moveDefs.length; i++) {
            var d = moveDefs[i];
            var pressed = flash(d.id);
            drawButtonBase(g, d.x, d.y, 27, 26, 'move', pressed);
            if (pressable) pushButton(buttons, d.id, d.x, d.y, 27, 26);
            var cx = d.x + 13, cy = d.y + 13 + (pressed ? 1 : 0);
            if (d.tri) drawTriangle(g, cx, cy, d.tri, pressable ? (pressed ? '#2a180e' : COL.goldHi) : '#5a4e40');
            else {
                drawText(g, d.label, cx - 6, cy - 3, pressable ? (pressed ? '#2a180e' : COL.goldHi) : '#5a4e40', 1);
                // tiny curved hint above the letters
                g.fillStyle = pressable ? (pressed ? '#2a180e' : COL.gold) : '#5a4e40';
                if (d.id === 'turnleft') { g.fillRect(cx - 8, cy - 8, 7, 1); g.fillRect(cx - 9, cy - 7, 1, 3); g.fillRect(cx - 8, cy - 4, 2, 1); }
                else { g.fillRect(cx + 2, cy - 8, 7, 1); g.fillRect(cx + 9, cy - 7, 1, 3); g.fillRect(cx + 7, cy - 4, 2, 1); }
            }
        }

        // ── Centre status panel ─────────────────────────────────────────────
        var cx0 = 100;
        var hp = state ? state.hp : 20, maxHp = state ? state.maxhp : 20;
        drawText(g, 'VIGOUR', cx0, HUD_Y + 8, COL.inkDim, 1);
        var hpTxt = hp + '/' + maxHp;
        drawText(g, hpTxt, 218 - textWidth(hpTxt, 1), HUD_Y + 8, hp <= maxHp * 0.3 ? COL.bloodHi : COL.ink, 1);
        // HP bar
        g.fillStyle = '#09070b'; g.fillRect(cx0, HUD_Y + 18, 118, 8);
        g.fillStyle = '#2a1e20'; g.fillRect(cx0 + 1, HUD_Y + 19, 116, 6);
        var frac = maxHp > 0 ? clamp(hp / maxHp, 0, 1) : 0;
        var fillW = Math.round(116 * frac);
        g.fillStyle = hp <= maxHp * 0.3 ? '#8f2a24' : '#7e2d26'; g.fillRect(cx0 + 1, HUD_Y + 19, fillW, 6);
        g.fillStyle = hp <= maxHp * 0.3 ? '#d4553d' : '#cf5a43'; g.fillRect(cx0 + 1, HUD_Y + 20, fillW, 3);
        g.fillStyle = hp <= maxHp * 0.3 ? '#ff9a74' : '#f08a68'; g.fillRect(cx0 + 1, HUD_Y + 20, fillW, 1);
        for (var tick = 1; tick < 10; tick++) {
            g.fillStyle = 'rgba(8,7,12,0.6)';
            g.fillRect(cx0 + 1 + Math.floor(116 * tick / 10), HUD_Y + 19, 1, 6);
        }
        g.fillStyle = COL.goldDim; g.fillRect(cx0 + 1, HUD_Y + 25, fillW, 1);

        // Potion / key / sigil row
        var ry = HUD_Y + 31;
        if (state) {
            drawSpriteSmall(g, 'potion', cx0, ry - 1, 8, 10, state.potions > 0 ? 1 : 0.28);
            drawText(g, 'x' + state.potions, cx0 + 11, ry + 1, state.potions > 0 ? COL.ink : COL.inkFaint, 1);
            drawSpriteSmall(g, 'key', cx0 + 32, ry - 1, 10, 10, state.has_key ? 1 : 0.26);
            drawText(g, 'KEY', cx0 + 45, ry + 1, state.has_key ? COL.greenHi : COL.inkFaint, 1);
            drawSpriteSmall(g, 'sigil', cx0 + 70, ry - 3, 13, 13, state.has_sigil ? 1 : 0.26);
            drawText(g, 'SIGIL', cx0 + 86, ry + 1, state.has_sigil ? COL.goldHi : COL.inkFaint, 1);
        }

        var turnLine = state ? ('TURN ' + state.turns + '  KILLS ' + state.kills) : 'TURN 0  KILLS 0';
        drawText(g, turnLine, cx0, HUD_Y + 45, COL.inkFaint, 1);
        var objective;
        if (state && state.won) objective = 'DUSKHOLLOW IS BEHIND YOU';
        else if (state && state.dead) objective = 'THE BARROW CLAIMS YOU';
        else if (state && state.has_sigil) objective = 'RETURN TO THE STAIR';
        else objective = 'FIND THE EMBER SIGIL';
        if (objective.length > 20) objective = objective.slice(0, 20);
        drawText(g, objective, cx0, HUD_Y + 55, state && state.has_sigil ? COL.goldHi : COL.gold, 1);

        // ── Right action buttons ────────────────────────────────────────────
        drawButtonBase(g, 226, HUD_Y + 7, 88, 21, 'attack', flash('attack'));
        if (active) pushButton(buttons, 'attack', 226, HUD_Y + 7, 88, 21);
        drawCentered(g, 'ATTACK', 270, HUD_Y + 14 + (flash('attack') ? 1 : 0), active ? (flash('attack') ? '#2a180e' : '#ffe9b8') : '#7a5a4a', 1, true);

        var bx = [226, 273], bw = 42;
        var row2y = HUD_Y + 31, row3y = HUD_Y + 49;
        drawButtonBase(g, bx[0], row2y, bw, 16, 'normal', flash('use'));
        if (active) pushButton(buttons, 'use', bx[0], row2y, bw, 16);
        drawCentered(g, 'USE', bx[0] + bw / 2, row2y + 4 + (flash('use') ? 1 : 0), active ? (flash('use') ? '#2a180e' : COL.ink) : COL.inkFaint, 1);

        drawButtonBase(g, bx[1], row2y, bw, 16, 'normal', flash('drink'));
        if (active) pushButton(buttons, 'drink', bx[1], row2y, bw, 16);
        drawCentered(g, 'DRINK', bx[1] + bw / 2, row2y + 4 + (flash('drink') ? 1 : 0), active ? (flash('drink') ? '#2a180e' : COL.ink) : COL.inkFaint, 1);

        drawButtonBase(g, bx[0], row3y, bw, 14, 'normal', flash('map'));
        if (pressable) pushButton(buttons, 'map', bx[0], row3y, bw, 14);
        drawCentered(g, 'MAP', bx[0] + bw / 2, row3y + 3 + (flash('map') ? 1 : 0), pressable ? (flash('map') ? '#2a180e' : COL.ink) : COL.inkFaint, 1);

        drawButtonBase(g, bx[1], row3y, bw, 14, 'normal', flash('help'));
        if (pressable) pushButton(buttons, 'help', bx[1], row3y, bw, 14);
        drawCentered(g, 'HELP', bx[1] + bw / 2, row3y + 3 + (flash('help') ? 1 : 0), pressable ? (flash('help') ? '#2a180e' : COL.ink) : COL.inkFaint, 1);

        // Keep HUD buttons only when no overlay is open.
        if (overlay) buttons = [];
    }

    // ── Overlays ───────────────────────────────────────────────────────────
    function drawOverlayFrame(g, title, sub) {
        g.fillStyle = 'rgba(5,4,8,0.93)';
        g.fillRect(0, 0, VW, VH);
        // outer frame
        g.fillStyle = '#09070b'; g.fillRect(9, 7, 302, 186);
        g.fillStyle = COL.border; g.fillRect(10, 8, 300, 184);
        g.fillStyle = '#17131b'; g.fillRect(12, 10, 296, 180);
        g.fillStyle = '#0d0b11'; g.fillRect(16, 14, 288, 172);
        g.fillStyle = '#5b4632'; g.fillRect(18, 16, 284, 1);
        g.fillRect(18, 184, 284, 1); g.fillRect(18, 16, 1, 169); g.fillRect(301, 16, 1, 169);
        // corner studs
        g.fillStyle = COL.gold;
        [[13, 11], [304, 11], [13, 186], [304, 186]].forEach(function (p) {
            g.fillRect(p[0], p[1], 3, 3); g.fillStyle = COL.goldDim; g.fillRect(p[0], p[1], 1, 1); g.fillStyle = COL.gold;
        });
        if (title) drawCentered(g, title, VW / 2, 24, COL.goldHi, 2, '#07060a');
        if (sub) drawCentered(g, sub, VW / 2, 43, COL.inkDim, 1);
        g.fillStyle = COL.goldDim; g.fillRect(118, 52, 84, 1);
        g.fillStyle = '#4b3a28'; g.fillRect(142, 53, 36, 1);
    }

    function drawHelpOverlay(g) {
        drawOverlayFrame(g, 'HOW TO SURVIVE', 'A HANDBOOK FOR THE BARROW');
        // [color, text, extra gap after]
        var lines = [
            [COL.gold, 'YOUR TASK', 0],
            ['#cdbf9f', 'FIND THE EMBER SIGIL IN THE WARDEN\'S CRYPT,', 0],
            ['#cdbf9f', 'THEN RETURN TO THE STAIR IN THE ENTRY HALL.', 5],
            [COL.gold, 'MOVEMENT', 0],
            ['#cdbf9f', 'ARROWS / WASD   TURN AND STEP', 0],
            ['#cdbf9f', 'Q / E           STRAFE LEFT / RIGHT', 0],
            ['#cdbf9f', 'ON-SCREEN PAD   TAP THE ARROWS', 5],
            [COL.gold, 'ACTIONS', 0],
            ['#cdbf9f', 'SPACE  ATTACK   F  USE / UNLOCK', 0],
            ['#cdbf9f', 'R      DRINK    M  MAP    H  HELP', 5],
            ['#9d8d76', 'STRIKE FIRST. EACH STEP LETS FOES ACT.', 0]
        ];
        var y = 61;
        for (var i = 0; i < lines.length; i++) {
            if (lines[i][1].length) drawText(g, lines[i][1], 30, y, lines[i][0], 1);
            y += 8 + lines[i][2];
        }
        g.fillStyle = '#3c2f23'; g.fillRect(118, 163, 84, 1);
        drawCentered(g, '[ CLICK OR PRESS ENTER TO RETURN ]', VW / 2, 175, COL.gold, 1);
    }

    function mapCellStyle(tile, known) {
        if (tile === 0) return known ? '#2d2833' : '#121017';
        if (tile === 4) return known ? '#b88a45' : '#2a2220';
        if (tile === 2) return known ? (state.door ? '#7fb37a' : '#d8a84e') : '#2f2820';
        if (tile === 3) return known ? '#9fe3e3' : '#243434';
        if (!known) return '#25212a';
        return '#9d917b';
    }

    function drawMapOverlay(g) {
        drawOverlayFrame(g, 'MAP OF DUSKHOLLOW', 'THE BARROW BELOW');
        var ox = 22, oy = 58, cs = 7;
        var mw = 15 * cs, mh = 13 * cs;
        // map backing
        g.fillStyle = '#09080c'; g.fillRect(ox - 3, oy - 3, mw + 6, mh + 6);
        g.fillStyle = '#3d3024'; g.fillRect(ox - 2, oy - 2, mw + 4, 1); g.fillRect(ox - 2, oy + mh + 1, mw + 4, 1);
        g.fillRect(ox - 2, oy - 2, 1, mh + 4); g.fillRect(ox + mw + 1, oy - 2, 1, mh + 4);
        for (var y = 0; y < 13; y++) {
            for (var x = 0; x < 15; x++) {
                var tile = tileAt(x, y);
                var known = isVisited(x, y);
                if (tile === 0 && !known) continue;
                var col = mapCellStyle(tile, known);
                var dx = ox + x * cs, dy = oy + y * cs;
                if (tile === 0) {
                    g.fillStyle = col; g.fillRect(dx, dy, cs, cs);
                } else if (tile === 4) {
                    g.fillStyle = '#151117'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    g.fillStyle = '#5d431f'; g.fillRect(dx + 2, dy + 2, 1, 1);
                } else if (tile === 2) {
                    g.fillStyle = '#151117'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    g.fillStyle = '#151117'; g.fillRect(dx + 2, dy + 3, 1, 2);
                } else if (tile === 3) {
                    g.fillStyle = '#151117'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    g.fillStyle = '#273b3b'; g.fillRect(dx + 2, dy + 2, cs - 4, 1); g.fillRect(dx + 2, dy + 4, cs - 4, 1);
                } else {
                    g.fillStyle = '#0e0c12'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    if (known && hash2(x, y, 12) > 0.6) { g.fillStyle = 'rgba(60,46,34,0.45)'; g.fillRect(dx + 2, dy + 2, 1, 1); }
                }
            }
        }
        // items and monsters on known tiles
        if (state) {
            function mark(sx, sy, col, th) {
                if (!isVisited(sx, sy)) return;
                var dx = ox + sx * cs + Math.floor(cs / 2), dy = oy + sy * cs + Math.floor(cs / 2);
                g.fillStyle = col; g.fillRect(dx - 1, dy - 1, 3, 3);
                if (th) { g.fillStyle = '#09080c'; g.fillRect(dx, dy, 1, 1); }
            }
            if (!state.key_taken) mark(13, 10, COL.goldHi, false);
            if (!state.pot_taken[0]) mark(2, 4, COL.bloodHi, false);
            if (!state.pot_taken[1]) mark(13, 7, COL.bloodHi, false);
            if (!state.pot_taken[2]) mark(8, 4, COL.bloodHi, false);
            if (!state.has_sigil) mark(11, 1, '#ffb14a', false);
            for (var mi = 0; mi < state.monsters.length; mi++) {
                var m = state.monsters[mi];
                if (m.hp > 0) mark(m.x, m.y, m.id === 4 ? '#ff6a3d' : '#c84232', false);
            }
            // player marker
            var px = ox + state.px * cs, py = oy + state.py * cs;
            g.fillStyle = '#fff4d2'; g.fillRect(px + 2, py + 2, 3, 3);
            g.fillStyle = '#b5392b'; g.fillRect(px + 3, py + 3, 1, 1);
            var d = state.dir;
            g.fillStyle = '#fff4d2';
            if (d === 0) g.fillRect(px + 2, py, 3, 2);
            else if (d === 1) g.fillRect(px + cs - 2, py + 2, 2, 3);
            else if (d === 2) g.fillRect(px + 2, py + cs - 2, 3, 2);
            else g.fillRect(px, py + 2, 2, 3);
        }
        // Legend and inventory on the right
        var tx = 154, ty = 58;
        drawText(g, 'LEGEND', tx, ty, COL.gold, 1);
        var legend = [
            ['#9d917b', 'EXPLORED FLOOR'],
            ['#25212a', 'UNSEEN FLOOR'],
            ['#b88a45', 'STONE PILLAR'],
            ['#d8a84e', 'IRON GATE / LOOT'],
            ['#c84232', 'LIVING FOE']
        ];
        ty += 10;
        for (var li = 0; li < legend.length; li++) {
            g.fillStyle = '#09080c'; g.fillRect(tx, ty, 7, 7);
            g.fillStyle = legend[li][0]; g.fillRect(tx + 1, ty + 1, 5, 5);
            drawText(g, legend[li][1], tx + 12, ty, COL.inkDim, 1);
            ty += 8;
        }
        ty += 3;
        drawText(g, 'CARRIED', tx, ty, COL.gold, 1); ty += 8;
        drawSpriteSmall(g, 'potion', tx, ty - 1, 8, 10, 1);
        drawText(g, 'DRAUGHTS', tx + 11, ty + 1, COL.ink, 1);
        drawText(g, 'x' + (state ? state.potions : 0), 296 - textWidth('x' + (state ? state.potions : 0), 1), ty + 1, COL.goldHi, 1);
        ty += 11;
        drawSpriteSmall(g, 'key', tx, ty - 1, 9, 9, state && state.has_key ? 1 : 0.28);
        drawText(g, 'RUSTY KEY', tx + 12, ty + 1, state && state.has_key ? COL.greenHi : COL.inkFaint, 1);
        ty += 11;
        drawSpriteSmall(g, 'sigil', tx - 1, ty - 3, 12, 12, state && state.has_sigil ? 1 : 0.28);
        drawText(g, 'EMBER SIGIL', tx + 13, ty + 1, state && state.has_sigil ? COL.goldHi : COL.inkFaint, 1);
        ty += 12;
        drawText(g, 'SLAIN ' + (state ? state.kills : 0) + '   TURNS ' + (state ? state.turns : 0), tx, ty, COL.inkDim, 1);
        ty += 9;
        drawText(g, state && state.has_sigil ? 'NEXT: STAIR' : 'NEXT: SIGIL', tx, ty, COL.gold, 1);
        drawCentered(g, '[ CLICK OR PRESS M TO CLOSE ]', VW / 2, 176, COL.gold, 1);
    }

    function drawDeadOverlay(g, now) {
        var t = clamp((now - fx.deadAt) / 500, 0, 1);
        g.fillStyle = 'rgba(16,4,5,' + (0.87 * t).toFixed(3) + ')';
        g.fillRect(0, 0, VW, VH);
        // red edge vignette
        g.fillStyle = 'rgba(118,22,19,0.45)';
        g.fillRect(0, 0, VW, 10); g.fillRect(0, VH - 10, VW, 10);
        g.fillRect(0, 10, 10, VH - 20); g.fillRect(VW - 10, 10, 10, VH - 20);
        drawCentered(g, 'YOU HAVE FALLEN', VW / 2, 38, '#e25c45', 2, '#120405');
        drawCentered(g, 'THE BARROW CLAIMS ANOTHER SOUL', VW / 2, 64, COL.inkDim, 1);
        g.fillStyle = '#71362d'; g.fillRect(96, 78, 128, 1);
        var s = state || { turns: 0, kills: 0, hp: 0, maxhp: 20, potions: 0 };
        drawCentered(g, 'TURNS SURVIVED  ' + s.turns, VW / 2, 92, COL.ink, 1);
        drawCentered(g, 'FOES SLAIN  ' + s.kills, VW / 2, 104, COL.ink, 1);
        drawCentered(g, 'EMBER SIGIL  ' + (s.has_sigil ? 'RECOVERED' : 'LOST TO THE DARK'), VW / 2, 116, COL.goldDim, 1);
        if (now - fx.deadAt > 500) {
            var blink = Math.sin(now * 0.006) > -0.2;
            if (blink) drawCentered(g, '[ CLICK OR PRESS ENTER TO RISE AGAIN ]', VW / 2, 150, COL.goldHi, 1);
        }
        drawCentered(g, 'THE DARK REMEMBERS EVERY STEP.', VW / 2, 176, '#8d5b50', 1);
    }

    function drawWinOverlay(g, now) {
        var t = clamp((now - fx.winAt) / 600, 0, 1);
        g.fillStyle = 'rgba(10,7,4,' + (0.86 * t).toFixed(3) + ')';
        g.fillRect(0, 0, VW, VH);
        // golden edge glow
        g.fillStyle = 'rgba(214,160,68,0.34)';
        g.fillRect(0, 0, VW, 4); g.fillRect(0, VH - 4, VW, 4);
        g.fillRect(0, 4, 4, VH - 8); g.fillRect(VW - 4, 4, 4, VH - 8);
        // decorative ember diamond
        var dx = VW / 2, dy = 28;
        g.fillStyle = '#d8a84e'; g.fillRect(dx - 2, dy - 8, 4, 16); g.fillRect(dx - 8, dy - 2, 16, 4);
        g.fillStyle = '#ffe29a'; g.fillRect(dx - 2, dy - 2, 4, 4); g.fillStyle = '#ff9a3e'; g.fillRect(dx - 1, dy - 1, 2, 2);

        drawCentered(g, 'YOU ESCAPED DUSKHOLLOW', VW / 2, 46, COL.goldHi, 2, '#080604');
        drawCentered(g, 'THE EMBER SIGIL IS YOURS', VW / 2, 70, '#e7b65a', 1);
        g.fillStyle = '#7f5a2e'; g.fillRect(84, 84, 152, 1);
        var s = state || { turns: 0, kills: 0, hp: 20, maxhp: 20, potions: 0 };
        var rank = s.kills >= 4 ? 'BARROW-BREAKER' : (s.kills >= 2 ? 'SEASONED DELVER' : 'LUCKY SOUL');
        drawCentered(g, 'TURNS  ' + s.turns + '     FOES SLAIN  ' + s.kills, VW / 2, 98, COL.ink, 1);
        drawCentered(g, 'VIGOUR REMAINING  ' + s.hp + '/' + s.maxhp + '     DRAUGHTS  ' + s.potions, VW / 2, 110, COL.ink, 1);
        drawCentered(g, 'TITLE  ' + rank, VW / 2, 126, COL.gold, 1);
        if (now - fx.winAt > 600) {
            var blink = Math.sin(now * 0.006) > -0.2;
            if (blink) drawCentered(g, '[ CLICK OR PRESS ENTER TO PLAY AGAIN ]', VW / 2, 152, COL.goldHi, 1);
        }
        drawCentered(g, 'MOONLIGHT. COLD AIR. THE STAIR IS BEHIND YOU.', VW / 2, 176, COL.inkDim, 1);
    }

    // ── Input ──────────────────────────────────────────────────────────────
    function flashButton(id) {
        buttonFlash[id] = performance.now() + 120;
    }

    function triggerAction(id) {
        var now = performance.now();
        if (now - lastInputAt < 55) return;
        lastInputAt = now;
        if (state && (state.dead || state.won)) {
            window.location.reload();
            return;
        }
        if (overlay) {
            overlay = null;
            return;
        }
        if (id === 'map') { overlay = 'map'; flashButton('map'); return; }
        if (id === 'help') { overlay = 'help'; flashButton('help'); return; }
        if (!state) return;
        var cmd = id;
        if (id === 'attack') { fx.swing = now + 230; }
        flashButton(id);
        sendAction(cmd);
    }

    function handleKey(e) {
        var key = e.key;
        var now = performance.now();
        if (state && (state.dead || state.won)) {
            if (key === 'Enter' || key === ' ') { e.preventDefault(); window.location.reload(); }
            return;
        }
        if (overlay) {
            if (key === 'Escape' || key === 'Enter' || key === 'm' || key === 'M' || key === 'h' || key === 'H' || key === ' ') {
                e.preventDefault(); overlay = null;
            }
            return;
        }
        var action = null;
        if (key === 'ArrowUp' || key === 'w' || key === 'W') action = 'forward';
        else if (key === 'ArrowDown' || key === 's' || key === 'S') action = 'back';
        else if (key === 'ArrowLeft' || key === 'a' || key === 'A') action = 'turnleft';
        else if (key === 'ArrowRight' || key === 'd' || key === 'D') action = 'turnright';
        else if (key === 'q' || key === 'Q') action = 'strafeleft';
        else if (key === 'e' || key === 'E') action = 'straferight';
        else if (key === ' ') action = 'attack';
        else if (key === 'f' || key === 'F') action = 'use';
        else if (key === 'r' || key === 'R') action = 'drink';
        else if (key === 'm' || key === 'M' || key === 'Tab') action = 'map';
        else if (key === 'h' || key === 'H') action = 'help';
        if (action) {
            e.preventDefault();
            triggerAction(action);
        }
    }

    function handlePointerDown(e) {
        e.preventDefault();
        canvas.focus();
        if (state && (state.dead || state.won)) {
            window.location.reload();
            return;
        }
        if (overlay) {
            overlay = null;
            return;
        }
        var p = pointerToVirtual(e);
        for (var i = buttons.length - 1; i >= 0; i--) {
            var b = buttons[i];
            if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
                triggerAction(b.id);
                return;
            }
        }
    }

    function handlePointerMove(e) {
        var p = pointerToVirtual(e);
        var hit = null;
        if (overlay || (state && (state.dead || state.won))) hit = 'overlay';
        else {
            for (var i = buttons.length - 1; i >= 0; i--) {
                var b = buttons[i];
                if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { hit = b.id; break; }
            }
        }
        hoverButton = hit;
        canvas.style.cursor = hit ? 'pointer' : 'default';
    }

    // ── Engine host ────────────────────────────────────────────────────────
    function createStorageAdapter() {
        var gameId = (window.IFGame && window.IFGame.meta && window.IFGame.meta.id) ? window.IFGame.meta.id : 'duskhollow';
        var prefix = 'if:' + gameId + ':js:';
        var mem = {};
        return {
            save: function (slot, data) {
                try {
                    if (window.localStorage) {
                        window.localStorage.setItem(prefix + slot, data);
                        return true;
                    }
                } catch (e) { }
                mem[slot] = data;
                return true;
            },
            load: function (slot) {
                try {
                    if (window.localStorage) {
                        var v = window.localStorage.getItem(prefix + slot);
                        if (v !== null) return v;
                    }
                } catch (e) { }
                return Object.prototype.hasOwnProperty.call(mem, slot) ? mem[slot] : null;
            }
        };
    }

    function clearSessionFor(id) {
        if (!id || typeof sessionStorage === 'undefined') return;
        var prefix = 'if:' + id + ':';
        try {
            for (var i = sessionStorage.length - 1; i >= 0; i--) {
                var k = sessionStorage.key(i);
                if (k && k.indexOf(prefix) === 0) sessionStorage.removeItem(k);
            }
        } catch (e) { }
    }

    function showBootError(message) {
        if (!bootEl) return;
        bootEl.textContent = message;
        bootEl.style.display = 'block';
    }

    function initGame() {
        if (typeof window.IFGame !== 'object' || !window.IFGame || typeof window.IFGame.create !== 'function') {
            showBootError('The engine failed to wake.');
            return;
        }
        var id = (window.IFGame.meta && window.IFGame.meta.id) ? window.IFGame.meta.id : 'duskhollow';
        window.IF_GAME_ID = id;
        clearSessionFor(id);
        window.IF_CLEAR_SESSION_STORAGE = clearSessionFor;

        prepareBuffers();
        resizeCanvas();
        canvas.focus();
        window.addEventListener('resize', resizeCanvas);
        canvas.addEventListener('keydown', handleKey);
        window.addEventListener('keydown', function (e) {
            if (document.activeElement !== canvas) handleKey(e);
        });
        canvas.addEventListener('pointerdown', handlePointerDown, { passive: false });
        canvas.addEventListener('pointermove', handlePointerMove);
        canvas.addEventListener('pointerleave', function () { canvas.style.cursor = 'default'; });
        canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

        game = window.IFGame.create({
            onOutput: queueOutput,
            onChoices: function () { },
            onClearChoices: function () { },
            storage: createStorageAdapter(),
            stripProtocol: false
        });
        outputBuf = '';
        game.start();
        flushOutput();
        if (!state || !mapRows) {
            showBootError('The barrow stays dark. Engine output missing.');
            return;
        }
        if (bootEl) bootEl.style.display = 'none';
        cam.lastNow = 0;
        requestAnimationFrame(frame);
    }

    function frame(now) {
        renderViewport(now);
        requestAnimationFrame(frame);
    }

    loadAssets(function () {
        if (!assetsReady) {
            showBootError('Assets missing from web/assets/.');
            return;
        }
        initGame();
    });
})();
