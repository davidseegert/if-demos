(function () {
    'use strict';

    // ─────────────────────────────────────────────────────────────────────
    //  HELLGATE — 320x200 retro first-person shooter frontend
    //  The .if engine owns health, ammo, demons, doors and projectiles;
    //  this file is only the raycaster, procedural art, HUD and input.
    // ─────────────────────────────────────────────────────────────────────

    var VW = 320, VH = 200, VIEW_H = 132, HUD_Y = 132;
    var FOV = 0.76;
    var PROJ_DIST = (VW / 2) / FOV;
    var TEX_SIZE = 64;
    var MAX_VIEW_DIST = 42;
    var TICK_MS = 150;

    var COL = {
        bone: '#efe2c4', boneDim: '#b7a589', boneFaint: '#72695f',
        gold: '#d8a84e', goldHi: '#ffe29a', goldDim: '#8a642e',
        blood: '#a43228', bloodHi: '#f05a3d', bloodDark: '#5f1c17',
        steel: '#aeb8c0', steelHi: '#e3edf2', steelDim: '#5e6a74',
        green: '#7fb37a', greenHi: '#b9ee9f', toxic: '#7fe05b',
        panel: '#17121a', panelHi: '#261d25', panelLow: '#0b080d', border: '#4f3b28',
        shadow: '#050409', black: '#08070b', red: '#b33a2a', redHi: '#eb6a48'
    };

    // ── 5x7 bitmap font ───────────────────────────────────────────────────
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
            var words = paragraphs[p].replace(/^\s+|\s+$/g, '').split(/\s+/);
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

    // ── Math / time helpers ───────────────────────────────────────────────
    function nowMs() {
        return (window.performance && typeof window.performance.now === 'function') ? window.performance.now() : Date.now();
    }

    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
    function clamp255(v) { return v < 0 ? 0 : (v > 255 ? 255 : v | 0); }

    function hash2(x, y, seed) {
        var n = Math.imul(x + 374761, 668265263) ^ Math.imul(y + 127412, 2246822519) ^ Math.imul(seed, 3266489917);
        n = Math.imul(n ^ (n >>> 15), 2246822519);
        n = Math.imul(n ^ (n >>> 13), 3266489917);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    }

    function dirToAngle(d) {
        return -Math.PI / 2 + d * Math.PI / 2;
    }

    function nearestAngle(from, to) {
        var diff = to - from;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return from + diff;
    }

    function formatTime(ticks) {
        var total = Math.floor((ticks || 0) * TICK_MS / 1000);
        var mm = Math.floor(total / 60);
        var ss = total % 60;
        return (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
    }

    // ── Procedural audio (created lazily after a user gesture) ─────────────
    var AC = null;

    function ensureAudio() {
        if (AC === null) {
            try {
                var Ctor = window.AudioContext || window.webkitAudioContext;
                AC = Ctor ? new Ctor() : false;
            } catch (e) {
                AC = false;
            }
        }
        if (AC && AC.state === 'suspended' && typeof AC.resume === 'function') {
            try { AC.resume(); } catch (e2) { }
        }
    }

    function tone(freq1, freq2, dur, type, vol) {
        if (!AC) return;
        try {
            var t = AC.currentTime;
            var osc = AC.createOscillator();
            var gain = AC.createGain();
            osc.type = type || 'square';
            osc.frequency.setValueAtTime(Math.max(20, freq1), t);
            if (freq2 && freq2 !== freq1) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t + dur);
            }
            gain.gain.setValueAtTime(vol || 0.05, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            osc.connect(gain);
            gain.connect(AC.destination);
            osc.start(t);
            osc.stop(t + dur + 0.02);
        } catch (e) { }
    }

    function noiseBurst(dur, vol, cutoff) {
        if (!AC) return;
        try {
            var t = AC.currentTime;
            var len = Math.max(1, Math.floor(AC.sampleRate * dur));
            var buf = AC.createBuffer(1, len, AC.sampleRate);
            var data = buf.getChannelData(0);
            for (var i = 0; i < len; i++) {
                var env = 1 - i / len;
                data[i] = (Math.random() * 2 - 1) * env * env;
            }
            var src = AC.createBufferSource();
            src.buffer = buf;
            var gain = AC.createGain();
            gain.gain.setValueAtTime(vol || 0.1, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            if (AC.createBiquadFilter && cutoff) {
                var flt = AC.createBiquadFilter();
                flt.type = 'lowpass';
                flt.frequency.setValueAtTime(cutoff, t);
                src.connect(flt);
                flt.connect(gain);
            } else {
                src.connect(gain);
            }
            gain.connect(AC.destination);
            src.start(t);
        } catch (e) { }
    }

    function playSound(kind) {
        if (!AC) return;
        if (kind === 'fire_p') {
            noiseBurst(0.09, 0.14, 1900);
            tone(190, 55, 0.08, 'square', 0.055);
        } else if (kind === 'fire_sg') {
            noiseBurst(0.2, 0.2, 1200);
            tone(115, 38, 0.19, 'sawtooth', 0.07);
        } else if (kind === 'dry') {
            tone(900, 500, 0.04, 'square', 0.03);
        } else if (kind === 'hit') {
            tone(310, 150, 0.06, 'square', 0.035);
        } else if (kind === 'kill') {
            noiseBurst(0.32, 0.18, 700);
            tone(150, 35, 0.3, 'sawtooth', 0.06);
        } else if (kind === 'hurt') {
            tone(170, 75, 0.22, 'sawtooth', 0.065);
            noiseBurst(0.12, 0.08, 500);
        } else if (kind === 'pickup') {
            tone(660, 990, 0.08, 'square', 0.04);
            tone(990, 1320, 0.09, 'square', 0.03);
        } else if (kind === 'door') {
            noiseBurst(0.28, 0.08, 420);
            tone(95, 145, 0.25, 'sawtooth', 0.045);
        } else if (kind === 'fireball') {
            tone(520, 190, 0.22, 'sawtooth', 0.04);
        } else if (kind === 'fizzle') {
            noiseBurst(0.08, 0.05, 1600);
        } else if (kind === 'burn') {
            noiseBurst(0.2, 0.09, 900);
        } else if (kind === 'dead') {
            tone(220, 30, 0.85, 'sawtooth', 0.1);
            noiseBurst(0.7, 0.12, 320);
        } else if (kind === 'win') {
            tone(392, 392, 0.14, 'square', 0.05);
            window.setTimeout(function () { tone(523, 523, 0.14, 'square', 0.05); }, 130);
            window.setTimeout(function () { tone(659, 659, 0.22, 'square', 0.055); }, 260);
            window.setTimeout(function () { tone(784, 784, 0.4, 'square', 0.055); }, 420);
        }
    }

    // ── Procedural wall textures (64x64 canvases) ─────────────────────────
    function buildWallTexture(style) {
        var c = document.createElement('canvas');
        c.width = TEX_SIZE;
        c.height = TEX_SIZE;
        var g = c.getContext('2d');
        var img = g.createImageData(TEX_SIZE, TEX_SIZE);
        var d = img.data;
        for (var y = 0; y < TEX_SIZE; y++) {
            for (var x = 0; x < TEX_SIZE; x++) {
                var r = 50, gr = 54, b = 60;
                var h = hash2(x, y, style.length * 37 + 11);
                if (style === 'tech') {
                    var px = x % 32, py = y % 32;
                    var panelTone = ((x < 32 ? 0 : 1) + (y < 32 ? 0 : 2)) * 3;
                    r = 48 + panelTone + (h * 10 - 5);
                    gr = 58 + panelTone + (h * 10 - 5);
                    b = 68 + panelTone + (h * 10 - 5);
                    if (px < 2 || py < 2) { r = 18; gr = 21; b = 26; }
                    else if (px === 2 || py === 2) { r += 24; gr += 24; b += 24; }
                    else if (px === 31 || py === 31) { r -= 20; gr -= 20; b -= 20; }
                    // rivets at panel corners
                    var rx = px < 16 ? px : px - 16, ry = py < 16 ? py : py - 16;
                    if (rx >= 4 && rx <= 5 && ry >= 4 && ry <= 5) { r = 132; gr = 142; b = 150; }
                    if (rx >= 4 && rx <= 5 && ry >= 11 && ry <= 12) { r = 20; gr = 24; b = 29; }
                    if (px >= 10 && px <= 21 && py >= 22 && py <= 24) {
                        r = 28; gr = 34; b = 40;
                    }
                    if (px >= 14 && px <= 17 && py >= 13 && py <= 14) {
                        r = 154; gr = 48; b = 34; // dim warning light
                    }
                } else if (style === 'hell') {
                    var bx = x % 16, by = y % 16;
                    var row = Math.floor(y / 16);
                    var bx2 = (x + (row % 2) * 8) % 16;
                    r = 78 + (h * 24 - 12);
                    gr = 34 + (h * 14 - 7);
                    b = 28 + (h * 10 - 5);
                    if (bx2 < 2 || by < 2) { r = 23; gr = 12; b = 12; }
                    else if (by === 2) { r += 19; gr += 10; b += 8; }
                    else if (bx2 === 15 || by === 15) { r -= 17; gr -= 9; b -= 8; }
                    var crack = hash2(Math.floor(x / 3), Math.floor(y / 3), 91);
                    if (crack > 0.84) { r = 26; gr = 14; b = 14; }
                    if (h > 0.975) { r = 170; gr = 128; b = 98; } // bone fleck
                    if (x > 28 && x < 34 && y > 12 && y < 52 && hash2(x, y, 7) > 0.45) {
                        r = 125; gr = 47; b = 35; // blood smear
                    }
                } else if (style === 'reactor') {
                    var vx = x % 16, vy = y % 16;
                    r = 38 + (h * 10 - 5);
                    gr = 54 + (h * 12 - 6);
                    b = 48 + (h * 10 - 5);
                    if (vx < 2 || vy < 2) { r = 14; gr = 22; b = 19; }
                    if (vx >= 4 && vx <= 11 && vy >= 4 && vy <= 11) {
                        var core = 1 - Math.abs(vx - 7.5) / 6;
                        if (core > 0.35) { r = 46; gr = 126; b = 78; }
                        else { r = 24; gr = 64; b = 44; }
                    }
                    if (vy === 7) { r = 120; gr = 255; b = 150; }
                } else if (style === 'pillar') {
                    var rib = (x + 3) % 8;
                    r = 62 + rib * 5 + (h * 10 - 5);
                    gr = 64 + rib * 5 + (h * 10 - 5);
                    b = 72 + rib * 5 + (h * 10 - 5);
                    if (rib < 2) { r = 21; gr = 22; b = 28; }
                    if (y > 6 && y < 10 || y > 53 && y < 57) { r = 104; gr = 78; b = 40; }
                    if (x < 4 || x > 59) { r -= 22; gr -= 22; b -= 22; }
                } else if (style === 'door') {
                    var dx = x % 32, dy = y % 32;
                    r = 76 + (h * 12 - 6);
                    gr = 80 + (h * 12 - 6);
                    b = 86 + (h * 12 - 6);
                    if (dx < 2 || dy < 2) { r = 17; gr = 19; b = 23; }
                    if (x > 30 && x < 34) { r = 20; gr = 23; b = 27; }
                    if (x > 20 && x < 28 && y > 10 && y < 17) { r = 176; gr = 186; b = 194; }
                    if (x > 21 && x < 27 && y > 11 && y < 16) { r = 62; gr = 106; b = 128; }
                    if (y > 44 && y < 51 && ((x + y) % 8 < 4)) { r = 166; gr = 122; b = 42; }
                } else if (style === 'reddoor') {
                    var ex = x % 16, ey = y % 16;
                    r = 92 + (h * 14 - 7);
                    gr = 28 + (h * 8 - 4);
                    b = 25 + (h * 8 - 4);
                    if (ex < 2 || ey < 2) { r = 28; gr = 12; b = 12; }
                    if (x > 30 && x < 34) { r = 24; gr = 12; b = 12; }
                    if (x > 18 && x < 30 && y > 24 && y < 40) {
                        r = 206; gr = 48; b = 38;
                        if (y > 29 && y < 35) { r = 255; gr = 212; b = 118; }
                    }
                    if (y > 6 && y < 10 && x > 12 && x < 52) { r = 215; gr = 72; b = 48; }
                    if (y > 54 && y < 58 && x > 12 && x < 52) { r = 215; gr = 72; b = 48; }
                } else if (style === 'pad') {
                    r = 24 + (h * 8 - 4);
                    gr = 72 + (h * 12 - 6);
                    b = 64 + (h * 10 - 5);
                    if (x > 4 && x < 60 && y > 4 && y < 60) { r = 34; gr = 112; b = 92; }
                    if (x > 10 && x < 54 && y > 10 && y < 54) { r = 62; gr = 184; b = 138; }
                    if (x > 18 && x < 46 && y > 18 && y < 46) { r = 112; gr = 232; b = 174; }
                    if (x > 26 && x < 38 && y > 26 && y < 38) { r = 222; gr = 255; b = 226; }
                }
                // subtle vertical grime
                if (y > 54 && (style === 'tech' || style === 'door')) {
                    gr -= 8; b -= 8;
                }
                var idx = (y * TEX_SIZE + x) * 4;
                d[idx] = clamp255(r);
                d[idx + 1] = clamp255(gr);
                d[idx + 2] = clamp255(b);
                d[idx + 3] = 255;
            }
        }
        g.putImageData(img, 0, 0);
        return c;
    }

    // ── Floor / ceiling typed-array textures ──────────────────────────────
    var floorTexTech = null, ceilTexTech = null, floorTexHell = null, ceilTexHell = null;
    var slimeTex = null, padTex = null;

    function buildSurfaceTextures() {
        var size = 64 * 64 * 3;
        floorTexTech = new Uint8Array(size);
        ceilTexTech = new Uint8Array(size);
        floorTexHell = new Uint8Array(size);
        ceilTexHell = new Uint8Array(size);
        slimeTex = new Uint8Array(size);
        padTex = new Uint8Array(size);
        for (var y = 0; y < 64; y++) {
            for (var x = 0; x < 64; x++) {
                var i = (y * 64 + x) * 3;
                var h = hash2(x, y, 17);
                var r, g, b;

                // Tech floor: 2x2 steel plates
                var lx = x % 32, ly = y % 32;
                var slab = (x < 32 ? 0 : 1) + (y < 32 ? 0 : 2);
                var tone = Math.floor(h * 16) - 8;
                var diff = [0, -5, 4, -3][slab];
                r = 62 + tone + diff; g = 70 + tone + diff; b = 78 + tone + diff;
                if (lx < 2 || ly < 2 || lx > 29 || ly > 29) { r = 24; g = 27; b = 32; }
                else if (lx === 2 || ly === 2) { r += 18; g += 18; b += 18; }
                else if (lx === 29 || ly === 29) { r -= 16; g -= 16; b -= 16; }
                else if (h > 0.94) { r -= 20; g -= 20; b -= 18; }
                floorTexTech[i] = clamp255(r); floorTexTech[i + 1] = clamp255(g); floorTexTech[i + 2] = clamp255(b);

                // Tech ceiling: dark vented panels
                var cx = x % 16, cy = y % 16;
                var ct = Math.floor(hash2(x, y, 53) * 12) - 6;
                r = 30 + ct; g = 35 + ct; b = 43 + ct;
                if (cx < 1 || cy < 1) { r = 12; g = 14; b = 18; }
                else if (cx === 1 || cy === 1) { r += 10; g += 11; b += 13; }
                else if (cx >= 4 && cx <= 11 && cy >= 4 && cy <= 11 && (cy % 3 === 0)) { r = 18; g = 21; b = 26; }
                ceilTexTech[i] = clamp255(r); ceilTexTech[i + 1] = clamp255(g); ceilTexTech[i + 2] = clamp255(b);

                // Hell floor: blood-rust flagstones
                var hx = x % 32, hy = y % 32;
                var ht = Math.floor(hash2(x, y, 71) * 20) - 10;
                r = 74 + ht; g = 36 + Math.floor(ht * 0.6); b = 31 + Math.floor(ht * 0.5);
                if (hx < 2 || hy < 2 || hx > 29 || hy > 29) { r = 22; g = 12; b = 12; }
                else if (hx === 2 || hy === 2) { r += 18; g += 9; b += 7; }
                else if (hx === 29 || hy === 29) { r -= 16; g -= 8; b -= 7; }
                else if (hash2(x, y, 113) > 0.93) { r = 28; g = 15; b = 15; }
                else if (hash2(x, y, 127) > 0.962) { r = 168; g = 126; b = 102; }
                floorTexHell[i] = clamp255(r); floorTexHell[i + 1] = clamp255(g); floorTexHell[i + 2] = clamp255(b);

                // Hell ceiling: black-red rock
                var hct = Math.floor(hash2(x, y, 149) * 14) - 7;
                r = 38 + hct; g = 18 + Math.floor(hct * 0.5); b = 20 + Math.floor(hct * 0.5);
                if (hash2(x, y, 173) > 0.95) { r += 22; g += 8; b += 8; }
                ceilTexHell[i] = clamp255(r); ceilTexHell[i + 1] = clamp255(g); ceilTexHell[i + 2] = clamp255(b);

                // Toxic sludge
                var sh = hash2(x, y, 199);
                r = 28 + Math.floor(sh * 22); g = 82 + Math.floor(sh * 78); b = 34 + Math.floor(sh * 20);
                var swirl = Math.sin((x + y * 0.6) * 0.32) + Math.cos((y - x * 0.4) * 0.28);
                if (swirl > 1.25) { r = 70; g = 188; b = 72; }
                if (sh > 0.972) { r = 174; g = 255; b = 112; }
                slimeTex[i] = clamp255(r); slimeTex[i + 1] = clamp255(g); slimeTex[i + 2] = clamp255(b);

                // Extraction pad
                var pd = Math.max(Math.abs(x - 31.5), Math.abs(y - 31.5));
                r = 18; g = 48; b = 42;
                if (pd < 30) { r = 26; g = 92; b = 78; }
                if (pd < 24) { r = 40; g = 150; b = 118; }
                if (pd < 18) { r = 72; g = 206; b = 154; }
                if (pd < 11) { r = 136; g = 244; b = 186; }
                if (pd < 5) { r = 238; g = 255; b = 236; }
                var pn = Math.floor(hash2(x, y, 227) * 14) - 7;
                padTex[i] = clamp255(r + pn); padTex[i + 1] = clamp255(g + pn); padTex[i + 2] = clamp255(b + pn);
            }
        }
    }

    // ── Pixel-art sprites (built into tiny canvases) ───────────────────────
    function makeSprite(rows, palette) {
        var w = 0;
        for (var i = 0; i < rows.length; i++) if (rows[i].length > w) w = rows[i].length;
        var h = rows.length;
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var g = c.getContext('2d');
        for (var y = 0; y < h; y++) {
            var row = rows[y];
            for (var x = 0; x < row.length; x++) {
                var col = palette[row.charAt(x)];
                if (col) {
                    g.fillStyle = col;
                    g.fillRect(x, y, 1, 1);
                }
            }
        }
        return c;
    }

    var assets = {};

    function buildSpriteAssets() {
        var imp = [
            '................',
            '...Y........Y...',
            '..KYK......KYK..',
            '..KYYK....KYYK..',
            '...KRRKKKKRRK...',
            '..KRRrrrrrrRRK..',
            '..RrrWrrrrWrrR..',
            '..RrrWrrrrWrrR..',
            '.KRrrrrrrrrrrRK.',
            '.KRrRRrrrrRRrRK.',
            '..RrKKKKKKKKrR..',
            '..KRrRrrrrRrRK..',
            '...RRrRrrRrRR...',
            '..KKRRrRRrRRKK..',
            '..KRRKKRRKKRRK..',
            '...KK..KK..KK...'
        ];
        var impPal = { K: '#190909', R: '#7d1f17', r: '#c93d2b', Y: '#ffcf5a', W: '#fff4c8' };
        assets.imp = makeSprite(imp, impPal);

        var brute = [
            '...YY......YY...',
            '..KYYK....KYYK..',
            '..KYYK....KYYK..',
            '...KKRRRRRRKK...',
            '..KRRRRRRRRRRK..',
            '.KRRrrRRRRrrRRK.',
            '.KRrrGGGGGGrrRK.',
            '.KRrGGWGGWGGrRK.',
            '.KRrGGGGGGGGrRK.',
            '..RrrGGGGGGrrR..',
            '..KRRrrrrrrRRK..',
            '..KKRRrRRrRRKK..',
            '.KRRRrrRRrrRRRK.',
            '.KRRKKRRRRKKRRK.',
            '.KKK..KRRK..KKK.',
            '.......KK.......'
        ];
        var brutePal = { K: '#110b0b', R: '#5c1714', r: '#9e2b21', Y: '#e8a94a', G: '#39463a', W: '#d8ff9e' };
        assets.brute = makeSprite(brute, brutePal);

        var medkit = [
            '............',
            '.KKKKKKKKKK.',
            '.KWWWWWWWWK.',
            '.KWWWKKWWWK.',
            '.KWWKKKKWWK.',
            '.KWKKRKKKWK.',
            '.KWKKRKKKWK.',
            '.KWWKKKKWWK.',
            '.KWWWKKWWWK.',
            '.KWWWWWWWWK.',
            '..KKKKKKKK..',
            '............'
        ];
        assets.medkit = makeSprite(medkit, { K: '#1c1a1d', W: '#f1ead8', R: '#d84335' });

        var armor = [
            '...KKKKKK...',
            '..KGGGGGGK..',
            '.KGGYGGYGGK.',
            '.KGGGGGGGGK.',
            '.KGGGGGGGGK.',
            '..KGGGGGGK..',
            '..KGGGGGGK..',
            '..KGGGGGGK..',
            '...KGGGGK...',
            '...KGGGGK...',
            '...KGGGGK...',
            '....KKKK....'
        ];
        assets.armor = makeSprite(armor, { K: '#101a12', G: '#3f8f4a', Y: '#b5e07f' });

        var ammo = [
            '..........',
            '.KKKKKKKK.',
            '.KBBYBBYK.',
            '.KBBYBBYK.',
            '.KBBYBBYK.',
            '.KBBYBBYK.',
            '.KKKKKKKK.',
            '.KYYYYYYK.',
            '.KBBBBBK..',
            '..KKKKK...'
        ];
        assets.ammo = makeSprite(ammo, { K: '#17191c', B: '#8d7c56', Y: '#e2b75c' });

        var shells = [
            '..........',
            '.KKKKKKKK.',
            '.KRRYRRYK.',
            '.KRRYRRYK.',
            '.KRRYRRYK.',
            '.KKKKKKKK.',
            '.KBBBBBBK.',
            '.KRRRRRRK.',
            '.KBBBBBBK.',
            '..KKKKKK..'
        ];
        assets.shells = makeSprite(shells, { K: '#1a1010', R: '#b63327', Y: '#f0cc6a', B: '#5a3d2a' });

        var shotgun = [
            '................',
            '..KKKKKKKKKKKK..',
            '.KBBBBBBBBBBBBK.',
            '.KBBBBBBBBBBBBK.',
            '.KSSSSSSSSSSSSK.',
            '..KSSSSSSSSSSK..',
            '...KKSSSSSSKK...',
            '....KBBWBBK.....',
            '....KBBWBBK.....',
            '....KKKKKKK.....'
        ];
        assets.shotgun = makeSprite(shotgun, { K: '#16191d', B: '#6c4a2c', S: '#9aa7b1', W: '#e8c56d' });

        var keycard = [
            'KKKKKKKKKKKK',
            'KRRRRRRRRRRK',
            'KRWWWWWWWWRK',
            'KRRRRRRRRRRK',
            'KYYYYYYYYYYK',
            'KRRRRRRRRRRK',
            'KRWWWWWWRRRK',
            'KRRRRRRRRRRK',
            'KKKKKKKKKKKK',
            '............'
        ];
        assets.keycard = makeSprite(keycard, { K: '#1a0b0b', R: '#c53a2b', W: '#f2e2c8', Y: '#ffd66e' });

        var fireball = [
            '...OOO....',
            '..OYYYO...',
            '.OYYWYYO..',
            '.OYWWWYO..',
            'OYYWWWYYO.',
            'OYYWWWYYO.',
            '.OYWWWYO..',
            '.OYYWYYO..',
            '..OYYYO...',
            '...OOO....'
        ];
        assets.fireball = makeSprite(fireball, { O: '#c94a1d', Y: '#ffb33e', W: '#fff7c8' });
    }

    // ── Canvas and DOM ────────────────────────────────────────────────────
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
    var explored = {};
    var overlay = null;                 // null | 'map' | 'help'
    var started = false;
    var fx = {
        recoil: 0, flashUntil: 0, hitUntil: 0, killUntil: 0, hurtUntil: 0,
        pickupUntil: 0, doorUntil: 0, burnUntil: 0, deadAt: 0, winAt: 0,
        shakeUntil: 0
    };
    var buttonFlash = {};
    var buttons = [];
    var hoverButton = null;
    var lastSendAt = 0;

    var view = {
        x: 2.5, y: 9.5, angle: 0,
        targetX: 2.5, targetY: 9.5, targetAngle: 0,
        init: false, bob: 0
    };

    var viewImage = null, viewPixels = null;
    var zBuffer = new Array(VW);
    var spriteTint = null;
    var LOG_BAND_H = 25;
    var HUD_LAYER = null;

    function tileAt(x, y) {
        if (y < 0 || y >= mapRows || x < 0 || x >= 16) return 0;
        return mapGrid[y].charAt(x) | 0;
    }

    function tileSolid(tile) {
        if (tile === 0 || tile === 5) return true;
        if (tile === 2) return !(state && state.door);
        if (tile === 3) return !(state && state.red_open);
        return false;
    }

    function isHellZone(x, y) {
        return x >= 8 && x <= 14 && y >= 7 && y <= 10;
    }

    function markExplored(px, py) {
        var radius = 3;
        for (var dy = -radius; dy <= radius; dy++) {
            for (var dx = -radius; dx <= radius; dx++) {
                if (dx * dx + dy * dy > radius * radius + 1) continue;
                var x = px + dx, y = py + dy;
                if (x < 0 || x >= 16 || y < 0 || y >= mapRows) continue;
                explored[x + ',' + y] = true;
            }
        }
    }

    function parseState(line) {
        var t = line.trim().split(/\s+/);
        if (t.length < 55) return null;
        function n(i) { return parseInt(t[i], 10) || 0; }
        function b(i) { return n(i) === 1; }
        return {
            px: n(0), py: n(1), dir: n(2), hp: n(3), maxhp: n(4), armor: n(5),
            ammo: n(6), shells: n(7), weapon: n(8), has_shotgun: b(9),
            has_key: b(10), door: b(11), red_open: b(12), won: b(13), dead: b(14),
            ticks: n(15), kills: n(16), shots: n(17), hits: n(18),
            monsters: [
                { id: 1, x: n(19), y: n(20), hp: n(21), kind: 'imp' },
                { id: 2, x: n(22), y: n(23), hp: n(24), kind: 'imp' },
                { id: 3, x: n(25), y: n(26), hp: n(27), kind: 'brute' },
                { id: 4, x: n(28), y: n(29), hp: n(30), kind: 'imp' },
                { id: 5, x: n(31), y: n(32), hp: n(33), kind: 'imp' }
            ],
            pickups: {
                med1: b(34), med2: b(35), ammo1: b(36), ammo2: b(37),
                shells1: b(38), shells2: b(39), armor1: b(40), shotgun: b(41), key: b(42)
            },
            projectiles: [
                { active: b(43), x: n(44), y: n(45), dir: n(46) },
                { active: b(47), x: n(48), y: n(49), dir: n(50) },
                { active: b(51), x: n(52), y: n(53), dir: n(54) }
            ]
        };
    }

    function addLog(text) {
        text = String(text || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        if (!text) return;
        logMessages.push(text);
        while (logMessages.length > 50) logMessages.shift();
        logCacheDirty = true;
    }

    function handleEvent(kind, now) {
        if (kind === 'fire_p') {
            fx.flashUntil = now + 80; fx.recoil = 1; playSound(kind);
        } else if (kind === 'fire_sg') {
            fx.flashUntil = now + 110; fx.recoil = 1.45; playSound(kind);
        } else if (kind === 'dry') {
            playSound(kind);
        } else if (kind === 'hit') {
            fx.hitUntil = now + 120; playSound(kind);
        } else if (kind === 'kill') {
            fx.killUntil = now + 300; playSound(kind);
        } else if (kind === 'hurt') {
            fx.hurtUntil = now + 280; fx.shakeUntil = now + 150; playSound(kind);
        } else if (kind === 'dead') {
            fx.deadAt = now; playSound(kind);
        } else if (kind === 'pickup') {
            fx.pickupUntil = now + 320; playSound(kind);
        } else if (kind === 'door') {
            fx.doorUntil = now + 300; playSound(kind);
        } else if (kind === 'win') {
            fx.winAt = now; playSound(kind);
        } else if (kind === 'fireball') {
            playSound(kind);
        } else if (kind === 'fizzle') {
            playSound(kind);
        } else if (kind === 'burn') {
            fx.hurtUntil = now + 220; fx.burnUntil = now + 240; playSound(kind);
        }
    }

    function applyState(next) {
        if (!next) return;
        var now = nowMs();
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
            fx.winAt = next.won ? now : 0;
            fx.deadAt = next.dead ? now : 0;
        }
        if (prev && !prev.dead && next.dead) fx.deadAt = now;
        if (prev && !prev.won && next.won) fx.winAt = now;
        if (next.dead || next.won) clearAllHeld();
        markExplored(next.px, next.py);
    }

    function flushOutput() {
        var text = outputBuf;
        outputBuf = '';
        if (!text) return;
        var now = nowMs();
        var lines = text.replace(/\r/g, '').split('\n');
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].replace(/^\s+|\s+$/g, '');
            if (!line) continue;
            if (line.indexOf('> <#') === 0) line = line.slice(2);
            // Machine-data tags carry their payload inside the tag (<# state ... #>).
            var proto = line.match(/^<#\s*(state|map|event)\s+(.*?)#>\s*$/i);
            if (proto) {
                var payload = proto[2].replace(/^\s+|\s+$/g, '');
                var kind = proto[1].toLowerCase();
                if (kind === 'state') {
                    applyState(parseState(payload));
                } else if (kind === 'map') {
                    if (payload.length >= 16) {
                        mapGrid.push(payload);
                        mapRows = mapGrid.length;
                    }
                } else if (kind === 'event') {
                    handleEvent(payload, now);
                }
                continue;
            }
            // Tags are case-insensitive; normalize spaced/unspaced forms (<# log #>, <#LOG#>) alike.
            line = line.replace(/^<#\s*([A-Za-z_/][A-Za-z0-9_/]*)\s*#>/, function (m, g) { return '<#' + g.toUpperCase() + '#>'; });
            if (line.indexOf('<#LOG#>') === 0) {
                addLog(line.slice(7));
            }
        }
    }

    function sendAction(command) {
        if (!game || !started || overlay) return;
        if (!state || state.dead || state.won) return;
        outputBuf = '';
        game.sendInput(command);
        flushOutput();
    }

    // ── Rendering buffers and HUD layer ────────────────────────────────────
    function prepareBuffers() {
        viewImage = ctx.createImageData(VW, VIEW_H);
        viewPixels = new Uint32Array(viewImage.data.buffer);
        zBuffer = new Array(VW);
        spriteTint = document.createElement('canvas');
        spriteTint.width = 64;
        spriteTint.height = 64;
        spriteTint._ctx = spriteTint.getContext('2d');
        spriteTint._ctx.imageSmoothingEnabled = false;
        buildSurfaceTextures();
        buildHudLayer();
    }

    function buildHudLayer() {
        HUD_LAYER = document.createElement('canvas');
        HUD_LAYER.width = VW;
        HUD_LAYER.height = VH - HUD_Y;
        var h = HUD_LAYER.getContext('2d');
        h.imageSmoothingEnabled = false;
        h.fillStyle = '#141016'; h.fillRect(0, 0, VW, VH - HUD_Y);
        // steel wrinkles
        for (var y = 4; y < 68; y += 15) {
            h.fillStyle = 'rgba(0,0,0,0.22)'; h.fillRect(0, y, VW, 1);
            h.fillStyle = 'rgba(255,220,180,0.035)'; h.fillRect(0, y + 1, VW, 1);
        }
        h.fillStyle = '#07060a'; h.fillRect(0, 0, VW, 2);
        h.fillStyle = '#6b3424'; h.fillRect(0, 2, VW, 1);
        h.fillStyle = '#2b1715'; h.fillRect(0, 3, VW, 1);

        // recessed center status panel
        h.fillStyle = '#0d0a10'; h.fillRect(89, 4, 138, 60);
        h.fillStyle = '#21161b'; h.fillRect(90, 5, 136, 58);
        h.fillStyle = '#0a070c'; h.fillRect(91, 6, 134, 1);
        h.fillRect(91, 6, 1, 56);
        h.fillStyle = '#4b2b23'; h.fillRect(91, 61, 134, 1);
        h.fillStyle = '#2e1a1a'; h.fillRect(224, 7, 1, 54);
        // center split
        h.fillStyle = '#2a191b'; h.fillRect(155, 10, 1, 48);
        h.fillStyle = '#3f2422'; h.fillRect(156, 10, 1, 48);

        // decorative red corner rivets on right panel area
        h.fillStyle = '#8f3226';
        h.fillRect(229, 4, 2, 2); h.fillRect(315, 4, 2, 2);
        h.fillRect(229, 61, 2, 2); h.fillRect(315, 61, 2, 2);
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
            sctx.fillStyle = 'rgba(255,244,220,' + whiteFlash.toFixed(2) + ')';
            sctx.fillRect(0, 0, img.width, img.height);
        }
        if (redFlash > 0) {
            sctx.globalCompositeOperation = 'source-atop';
            sctx.fillStyle = 'rgba(255,80,48,' + redFlash.toFixed(2) + ')';
            sctx.fillRect(0, 0, img.width, img.height);
        }
        sctx.globalCompositeOperation = 'source-over';
        return true;
    }

    // ── Viewport renderer ──────────────────────────────────────────────────
    var cam = { lastNow: 0 };

    function renderViewport(now) {
        var g = ctx;
        if (!state || !mapGrid.length) {
            g.fillStyle = '#07060a';
            g.fillRect(0, 0, VW, VIEW_H);
            return;
        }
        if (!viewImage) prepareBuffers();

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
        fx.recoil = Math.max(0, fx.recoil - dt * 8);

        var shakeX = 0, shakeY = 0;
        if (now < fx.shakeUntil) {
            var st = (fx.shakeUntil - now) / 150;
            shakeX = Math.round(Math.sin(now * 0.09) * 1.5 * st);
            shakeY = Math.round(Math.cos(now * 0.12) * 1.5 * st);
        }

        var posX = view.x, posY = view.y;
        var dirX = Math.cos(view.angle), dirY = Math.sin(view.angle);
        var planeX = -dirY * FOV, planeY = dirX * FOV;
        var horizon = Math.round(VIEW_H / 2) + bobY;
        var torch = 1.0 + 0.035 * Math.sin(now * 0.011) + 0.02 * Math.sin(now * 0.027 + 1.3);
        if (state.hp <= state.maxhp * 0.3 && !state.dead && !state.won) {
            torch *= 0.92 + 0.04 * Math.sin(now * 0.006);
        }

        cam.posX = posX; cam.posY = posY;
        cam.dirX = dirX; cam.dirY = dirY; cam.planeX = planeX; cam.planeY = planeY;
        cam.horizon = horizon; cam.torch = torch; cam.shakeX = shakeX; cam.shakeY = shakeY;

        // ---- Floor and ceiling cast ----
        var pixels = viewPixels;
        var horizonRowColor = 0xff0b080d;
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
            var fxPos = posX + rowDist * (dirX - planeX);
            var fyPos = posY + rowDist * (dirY - planeY);
            var fogBase = 1.15 / (1 + rowDist * 0.17);
            if (!isFloor) fogBase *= 0.64;
            fogBase *= torch;
            if (fogBase > 1.02) fogBase = 1.02;
            if (fogBase < 0.14) fogBase = 0.14;
            for (var x = 0; x < VW; x++) {
                var cellX = Math.floor(fxPos), cellY = Math.floor(fyPos);
                var tile = tileAt(cellX, cellY);
                var tex = null;
                if (isFloor) {
                    if (tile === 0 || tile === 5 || (tile === 2 && !state.door) || (tile === 3 && !state.red_open)) {
                        pixels[rowBase + x] = 0xff0a070b;
                        fxPos += stepX; fyPos += stepY;
                        continue;
                    } else if (tile === 6) {
                        tex = slimeTex;
                    } else if (tile === 4) {
                        tex = padTex;
                    } else if (isHellZone(cellX, cellY)) {
                        tex = floorTexHell;
                    } else {
                        tex = floorTexTech;
                    }
                } else {
                    tex = isHellZone(cellX, cellY) ? ceilTexHell : ceilTexTech;
                }
                var tx = ((fxPos - Math.floor(fxPos)) * 64) | 0;
                var ty = ((fyPos - Math.floor(fyPos)) * 64) | 0;
                if (tx < 0) tx = 0; if (tx > 63) tx = 63;
                if (ty < 0) ty = 0; if (ty > 63) ty = 63;
                var ti = (ty * 64 + tx) * 3;
                var r = clamp255(tex[ti] * fogBase);
                var gg = clamp255(tex[ti + 1] * fogBase);
                var bb = clamp255(tex[ti + 2] * fogBase);
                pixels[rowBase + x] = 0xff000000 | (bb << 16) | (gg << 8) | r;
                fxPos += stepX; fyPos += stepY;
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
            var hitTile = 1, side = 0, steps = 0, hitX = mapX, hitY = mapY;
            while (steps++ < 48) {
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX; hitX += stepXw; side = 0;
                } else {
                    sideDistY += deltaDistY; hitY += stepYw; side = 1;
                }
                var t = tileAt(hitX, hitY);
                if (tileSolid(t)) { hitTile = t; break; }
            }
            var perpDist;
            if (side === 0) perpDist = (hitX - posX + (1 - stepXw) / 2) / rayDirX;
            else perpDist = (hitY - posY + (1 - stepYw) / 2) / rayDirY;
            if (perpDist < 0.05) perpDist = 0.05;
            zBuffer[wx] = perpDist;

            var lineHeight = Math.floor(PROJ_DIST / perpDist);
            if (lineHeight > 920) lineHeight = 920;
            if (lineHeight < 1) lineHeight = 1;
            var drawStart = Math.floor(horizon - lineHeight / 2);

            var wallX = side === 0 ? posY + perpDist * rayDirY : posX + perpDist * rayDirX;
            wallX -= Math.floor(wallX);
            var texX = Math.floor(wallX * TEX_SIZE);
            if (texX < 0) texX = 0; if (texX > 63) texX = 63;
            if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) texX = 63 - texX;

            var texCanvas;
            if (hitTile === 5) texCanvas = assets.wall_pillar;
            else if (hitTile === 2) texCanvas = assets.wall_door;
            else if (hitTile === 3) texCanvas = assets.wall_reddoor;
            else if (isHellZone(hitX, hitY)) texCanvas = assets.wall_hell;
            else texCanvas = assets.wall_tech;

            if (texCanvas) {
                g.drawImage(texCanvas, texX, 0, 1, TEX_SIZE, wx + shakeX, drawStart + shakeY, 1, lineHeight);
            } else {
                g.fillStyle = '#4a4444';
                g.fillRect(wx + shakeX, drawStart + shakeY, 1, lineHeight);
            }
            var light = (1 / (1 + perpDist * 0.2)) * torch;
            if (side === 1) light *= 0.76;
            if (hitTile === 2 || hitTile === 3) light += 0.05;
            var alpha = clamp(1 - light, 0, 0.85);
            if (alpha > 0.01) {
                g.fillStyle = 'rgba(8,5,11,' + alpha.toFixed(3) + ')';
                g.fillRect(wx + shakeX, drawStart + shakeY, 1, lineHeight);
            }
        }

        // ---- Sprites (back to front) ----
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
            if (transformY <= 0.2) continue;
            if (sp.skipDist && (relX * relX + relY * relY) < sp.skipDist * sp.skipDist) continue;

            var screenX = Math.floor((VW / 2) * (1 + transformX / transformY));
            var spriteH = Math.floor(sp.h * PROJ_DIST / transformY);
            if (spriteH < 2) continue;
            if (spriteH > 680) spriteH = 680;
            var fullW = Math.floor(spriteH * (img.width / img.height));
            var left = Math.floor(screenX - fullW / 2);
            var z0 = sp.z0 || 0;
            var bottom = Math.floor(horizon + (0.5 - z0) * PROJ_DIST / transformY + (sp.bob || 0) * PROJ_DIST / transformY);
            var top = bottom - spriteH;

            var bright = clamp((1 / (1 + transformY * 0.2)) * torch, 0.26, 1);
            var white = 0, red = 0;
            if (sp.kind === 'enemy') {
                if (now < fx.hitUntil) white = 0.42;
                if (now < fx.killUntil) red = 0.24;
            }
            if (!tintSprite(spriteTint, img, bright, white, red)) continue;
            var c0 = Math.max(0, left), c1 = Math.min(VW - 1, left + fullW - 1);
            for (var c = c0; c <= c1; c++) {
                if (transformY > zBuffer[c]) continue;
                var srcX = Math.floor((c - left) * img.width / fullW);
                if (srcX < 0) srcX = 0; if (srcX >= img.width) srcX = img.width - 1;
                g.drawImage(spriteTint, srcX, 0, 1, img.height, c + shakeX, top + shakeY, 1, spriteH);
            }
        }

        // ---- Weapon viewmodel, overlays, HUD ----
        if (!state.dead && !state.won) drawWeapon(g, now);

        // Viewport edge feedback
        if (state.hp <= state.maxhp * 0.3 && !state.dead && !state.won) {
            var pulse = 0.2 + 0.09 * Math.sin(now * 0.007);
            g.fillStyle = 'rgba(155,28,20,' + pulse.toFixed(3) + ')';
            g.fillRect(0, 0, VW, 3); g.fillRect(0, VIEW_H - 3, VW, 3);
            g.fillRect(0, 0, 3, VIEW_H); g.fillRect(VW - 3, 0, 3, VIEW_H);
        }
        if (now < fx.hurtUntil) {
            var ha = (fx.hurtUntil - now) / 280 * 0.42;
            g.fillStyle = 'rgba(190,34,22,' + ha.toFixed(3) + ')';
            g.fillRect(0, 0, VW, 6); g.fillRect(0, VIEW_H - 6, VW, 6);
            g.fillRect(0, 0, 6, VIEW_H); g.fillRect(VW - 6, 0, 6, VIEW_H);
        }
        if (now < fx.burnUntil) {
            var ba = (fx.burnUntil - now) / 240 * 0.3;
            g.fillStyle = 'rgba(92,220,72,' + ba.toFixed(3) + ')';
            g.fillRect(0, 0, VW, 5); g.fillRect(0, VIEW_H - 5, VW, 5);
        }
        if (now < fx.pickupUntil) {
            g.fillStyle = 'rgba(255,214,110,0.2)';
            g.fillRect(0, 0, VW, 2);
        }
        if (now < fx.doorUntil) {
            g.fillStyle = 'rgba(120,196,220,0.14)';
            g.fillRect(0, 0, VW, 2);
        }

        drawLogBand(g);
        drawHud(g, now);

        if (!started) drawIntroOverlay(g, now);
        else if (state.dead) drawDeadOverlay(g, now);
        else if (state.won) drawWinOverlay(g, now);
        else if (overlay === 'map') drawMapOverlay(g);
        else if (overlay === 'help') drawHelpOverlay(g);
    }

    function buildSprites(now) {
        var list = [];
        if (!state) return list;
        for (var i = 0; i < state.monsters.length; i++) {
            var m = state.monsters[i];
            if (m.hp <= 0) continue;
            list.push({
                img: m.kind === 'brute' ? 'brute' : 'imp',
                x: m.x + 0.5, y: m.y + 0.5,
                h: m.kind === 'brute' ? 1.14 : 0.82,
                kind: 'enemy', skipDist: 0.2
            });
        }
        var pk = state.pickups;
        if (!pk.med1) list.push({ img: 'medkit', x: 1.5, y: 8.5, h: 0.3, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.med2) list.push({ img: 'medkit', x: 14.5, y: 1.5, h: 0.3, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.ammo1) list.push({ img: 'ammo', x: 4.5, y: 10.5, h: 0.28, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.ammo2) list.push({ img: 'ammo', x: 8.5, y: 4.5, h: 0.28, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.shells1) list.push({ img: 'shells', x: 9.5, y: 10.5, h: 0.28, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.shells2) list.push({ img: 'shells', x: 9.5, y: 1.5, h: 0.28, z0: 0.04, kind: 'pickup', skipDist: 0.35 });
        if (!pk.armor1) list.push({ img: 'armor', x: 8.5, y: 7.5, h: 0.33, z0: 0.05, kind: 'pickup', skipDist: 0.35 });
        if (!pk.shotgun) list.push({ img: 'shotgun', x: 13.5, y: 8.5, h: 0.36, z0: 0.03, kind: 'pickup', skipDist: 0.35 });
        if (!pk.key) list.push({
            img: 'keycard', x: 13.5, y: 2.5, h: 0.34, z0: 0.4,
            bob: Math.sin(now * 0.0045) * 0.035, kind: 'pickup', skipDist: 0.35
        });
        for (var p = 0; p < state.projectiles.length; p++) {
            var pr = state.projectiles[p];
            if (!pr.active) continue;
            list.push({
                img: 'fireball', x: pr.x + 0.5, y: pr.y + 0.5, h: 0.3, z0: 0.38,
                bob: Math.sin(now * 0.012 + p) * 0.02, kind: 'projectile', skipDist: 0.15
            });
        }
        return list;
    }

    function drawWeapon(g, now) {
        var weapon = state ? state.weapon : 1;
        var bobX = Math.round(Math.sin(view.bob * 0.5) * (state && state.hp > 0 ? 2.5 : 0));
        var bobY = Math.round(Math.abs(Math.cos(view.bob * 0.5)) * 1.6);
        var recoil = Math.round(fx.recoil * 7);
        var cx = VW / 2;

        g.save();
        g.beginPath();
        g.rect(0, 0, VW, VIEW_H);
        g.clip();

        if (weapon === 2 && state && state.has_shotgun) {
            // Pump shotgun viewmodel
            var sw = 52, sh = 60;
            var sx = Math.round(cx - sw / 2 + bobX);
            var sy = Math.round(VIEW_H - sh - 1 + bobY + recoil);
            // left and right gloves
            g.fillStyle = '#2f3328'; g.fillRect(sx + 1, sy + 35, 15, 22);
            g.fillStyle = '#4f553f'; g.fillRect(sx + 2, sy + 36, 13, 3);
            g.fillStyle = '#22251d'; g.fillRect(sx + 4, sy + 45, 2, 10);
            g.fillRect(sx + 9, sy + 45, 2, 10);
            g.fillStyle = '#2f3328'; g.fillRect(sx + 36, sy + 35, 15, 22);
            g.fillStyle = '#4f553f'; g.fillRect(sx + 37, sy + 36, 13, 3);
            g.fillStyle = '#22251d'; g.fillRect(sx + 39, sy + 45, 2, 10);
            g.fillRect(sx + 44, sy + 45, 2, 10);
            // receiver
            g.fillStyle = '#1a1e22'; g.fillRect(sx + 15, sy + 31, 22, 17);
            g.fillStyle = '#3d454d'; g.fillRect(sx + 16, sy + 32, 20, 2);
            g.fillStyle = '#0d0f12'; g.fillRect(sx + 20, sy + 39, 12, 4);
            // wooden pump
            g.fillStyle = '#4d3320'; g.fillRect(sx + 14, sy + 37, 24, 8);
            g.fillStyle = '#7d5635'; g.fillRect(sx + 15, sy + 38, 22, 2);
            g.fillStyle = '#2c1c11';
            g.fillRect(sx + 18, sy + 40, 1, 5); g.fillRect(sx + 23, sy + 40, 1, 5);
            g.fillRect(sx + 28, sy + 40, 1, 5); g.fillRect(sx + 33, sy + 40, 1, 5);
            // double barrels
            g.fillStyle = '#22272d'; g.fillRect(sx + 17, sy + 5, 7, 28);
            g.fillRect(sx + 27, sy + 5, 7, 28);
            g.fillStyle = '#8d99a3'; g.fillRect(sx + 18, sy + 6, 1, 26);
            g.fillRect(sx + 28, sy + 6, 1, 26);
            g.fillStyle = '#5b666f'; g.fillRect(sx + 24, sy + 6, 2, 26);
            // muzzles
            g.fillStyle = '#0b0d0f'; g.fillRect(sx + 18, sy + 3, 5, 4);
            g.fillRect(sx + 28, sy + 3, 5, 4);
            g.fillStyle = '#c7d2d8'; g.fillRect(sx + 23, sy + 1, 2, 3);
            if (now < fx.flashUntil) drawMuzzleFlash(g, sx + 25, sy + 3, 20);
        } else {
            // Pistol viewmodel
            var px = Math.round(cx - 21 + bobX);
            var py = Math.round(VIEW_H - 52 + bobY + recoil);
            // gloves
            g.fillStyle = '#2f3328'; g.fillRect(px + 4, py + 34, 34, 19);
            g.fillStyle = '#4f553f'; g.fillRect(px + 5, py + 35, 32, 3);
            g.fillStyle = '#1d2018'; g.fillRect(px + 9, py + 42, 2, 9);
            g.fillRect(px + 17, py + 42, 2, 9);
            g.fillRect(px + 25, py + 42, 2, 9);
            g.fillRect(px + 33, py + 42, 2, 9);
            // grip and trigger guard
            g.fillStyle = '#1b1e22'; g.fillRect(px + 15, py + 24, 12, 13);
            g.fillStyle = '#3f474f'; g.fillRect(px + 16, py + 25, 2, 10);
            g.fillStyle = '#090b0d'; g.fillRect(px + 20, py + 27, 6, 4);
            g.fillStyle = '#4b525a'; g.fillRect(px + 19, py + 31, 8, 2);
            // slide
            g.fillStyle = '#232930'; g.fillRect(px + 13, py + 11, 18, 16);
            g.fillStyle = '#7c8994'; g.fillRect(px + 14, py + 12, 3, 13);
            g.fillStyle = '#4f5a64'; g.fillRect(px + 16, py + 12, 13, 2);
            g.fillStyle = '#13171b'; g.fillRect(px + 27, py + 14, 3, 10);
            g.fillStyle = '#0a0c0e'; g.fillRect(px + 21, py + 15, 5, 3);
            // barrel
            g.fillStyle = '#101418'; g.fillRect(px + 16, py + 3, 12, 10);
            g.fillStyle = '#5f6b75'; g.fillRect(px + 17, py + 4, 2, 8);
            g.fillStyle = '#080a0c'; g.fillRect(px + 18, py + 1, 8, 3);
            // sight and indicator
            g.fillStyle = '#c8d5dd'; g.fillRect(px + 21, py, 2, 2);
            g.fillStyle = '#c5402f'; g.fillRect(px + 15, py + 21, 2, 2);
            if (now < fx.flashUntil) drawMuzzleFlash(g, px + 22, py + 2, 18);
        }
        g.restore();
    }

    function drawMuzzleFlash(g, x, y, size) {
        g.save();
        g.globalAlpha = 0.95;
        g.fillStyle = '#ff9d2e';
        g.fillRect(x - 2, y - size * 0.55, 4, size * 1.1);
        g.fillRect(x - size * 0.55, y - 2, size * 1.1, 4);
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillRect(-size * 0.4, -2, size * 0.8, 4);
        g.fillRect(-2, -size * 0.4, 4, size * 0.8);
        g.restore();
        g.fillStyle = '#ffe56a';
        g.fillRect(x - 2, y - size * 0.32, 4, size * 0.64);
        g.fillRect(x - size * 0.32, y - 2, size * 0.64, 4);
        g.fillStyle = '#fffbe0';
        g.fillRect(x - 2, y - 2, 4, 4);
        g.restore();
    }

    // ── Log band ───────────────────────────────────────────────────────────
    function drawLogBand(g) {
        if (!state) return;
        if (!logCache) {
            logCache = document.createElement('canvas');
            logCache.width = VW;
            logCache.height = LOG_BAND_H;
            logCache._ctx = logCache.getContext('2d');
            logCache._ctx.imageSmoothingEnabled = false;
        }
        if (logCacheDirty) {
            logCacheDirty = false;
            var lc = logCache._ctx;
            lc.clearRect(0, 0, VW, LOG_BAND_H);
            lc.fillStyle = 'rgba(8,6,11,0.74)';
            lc.fillRect(0, 0, VW, LOG_BAND_H);
            lc.fillStyle = 'rgba(107,52,36,0.65)';
            lc.fillRect(0, LOG_BAND_H - 2, VW, 1);
            lc.fillStyle = 'rgba(0,0,0,0.45)';
            lc.fillRect(0, LOG_BAND_H - 1, VW, 1);
            var wrapped = [];
            for (var i = 0; i < logMessages.length; i++) {
                var lines = wrapText(logMessages[i], 52);
                for (var j = 0; j < lines.length; j++) wrapped.push(lines[j]);
            }
            while (wrapped.length > 2) wrapped.shift();
            for (var k = 0; k < wrapped.length; k++) {
                var yy = 3 + k * 9 + (2 - wrapped.length) * 4;
                var isLatest = k === wrapped.length - 1;
                drawText(lc, wrapped[k], 7, yy + 1, 'rgba(0,0,0,0.85)', 1);
                drawText(lc, wrapped[k], 6, yy, isLatest ? COL.bone : COL.boneDim, 1);
            }
        }
        g.drawImage(logCache, 0, 0);
    }

    // ── HUD ────────────────────────────────────────────────────────────────
    function pushButton(list, id, x, y, w, h) {
        list.push({ id: id, x: x, y: y, w: w, h: h });
    }

    function drawButtonBase(g, x, y, w, h, style, pressed) {
        var pal;
        if (style === 'attack') pal = pressed ? ['#e7b65a', '#ffe29a', '#8a642e'] : ['#8f3025', '#d05c44', '#4f1712'];
        else if (style === 'move') pal = pressed ? ['#a97c4e', '#e7c780', '#5e4125'] : ['#3c302c', '#705b48', '#1b1514'];
        else pal = pressed ? ['#a97c4e', '#e7c780', '#5e4125'] : ['#4a392c', '#81664b', '#231a14'];
        var dy = pressed ? 1 : 0;
        g.fillStyle = '#07060a'; g.fillRect(x + 1, y + 2, w, h);
        g.fillStyle = pal[0]; g.fillRect(x, y + dy, w, h);
        g.fillStyle = pal[1]; g.fillRect(x + 1, y + 1 + dy, w - 2, 2);
        g.fillRect(x + 1, y + 2 + dy, 1, h - 4);
        g.fillStyle = pal[2]; g.fillRect(x + 1, y + h - 2 + (pressed ? 1 : 0), w - 2, 2);
        g.fillRect(x + w - 2, y + 2 + dy, 1, h - 3);
        g.fillStyle = '#09070a'; g.fillRect(x, y + dy, w, 1); g.fillRect(x, y + h - 1 + dy, w, 1);
        g.fillRect(x, y + dy, 1, h); g.fillRect(x + w - 1, y + dy, 1, h);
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

    function goalText(s) {
        if (!s) return 'GOAL: CARD';
        if (s.won) return 'GOAL: DONE';
        if (s.red_open) return 'GOAL: PAD';
        if (s.has_key) return 'GOAL: GATE';
        return 'GOAL: CARD';
    }

    function drawHud(g, now) {
        g.drawImage(HUD_LAYER, 0, HUD_Y);
        buttons = [];
        var active = state && !state.dead && !state.won && started;
        var pressable = active && !overlay;
        var flash = function (id) { return now < (buttonFlash[id] || 0); };

        // ── Left movement pad ──
        var mx = [4, 32, 60], my = [HUD_Y + 5, HUD_Y + 33];
        var moveDefs = [
            { id: 'turnleft', x: mx[0], y: my[0], label: 'TL', send: 'turnleft' },
            { id: 'forward', x: mx[1], y: my[0], tri: 'up', send: 'forward' },
            { id: 'turnright', x: mx[2], y: my[0], label: 'TR', send: 'turnright' },
            { id: 'strafeleft', x: mx[0], y: my[1], tri: 'left', send: 'strafeleft' },
            { id: 'back', x: mx[1], y: my[1], tri: 'down', send: 'back' },
            { id: 'straferight', x: mx[2], y: my[1], tri: 'right', send: 'straferight' }
        ];
        for (var i = 0; i < moveDefs.length; i++) {
            var d = moveDefs[i];
            var pressed = flash(d.id);
            drawButtonBase(g, d.x, d.y, 26, 25, 'move', pressed);
            if (pressable) pushButton(buttons, d.id, d.x, d.y, 26, 25);
            var cx = d.x + 13, cy = d.y + 12 + (pressed ? 1 : 0);
            if (d.tri) drawTriangle(g, cx, cy, d.tri, pressable ? (pressed ? '#2a180e' : COL.goldHi) : '#5a4e40');
            else {
                drawText(g, d.label, cx - 6, cy - 3, pressable ? (pressed ? '#2a180e' : COL.goldHi) : '#5a4e40', 1);
            }
        }

        // ── Center status ──
        var s = state;
        var hp = s ? s.hp : 100, maxHp = s ? s.maxhp : 100;
        var armor = s ? s.armor : 0;
        var ammo = s ? (s.weapon === 2 ? s.shells : s.ammo) : 36;
        var hpCol = hp <= maxHp * 0.3 ? COL.bloodHi : COL.bone;
        drawText(g, 'HEALTH', 95, HUD_Y + 9, COL.boneFaint, 1);
        drawText(g, '' + hp, 95, HUD_Y + 18, hpCol, 2);
        drawText(g, 'ARMOR ' + (armor < 100 ? (armor < 10 ? '00' : '0') + armor : armor), 95, HUD_Y + 35, armor > 0 ? COL.steel : COL.boneFaint, 1);
        drawText(g, 'KILLS ' + (s ? s.kills : 0), 95, HUD_Y + 45, COL.boneDim, 1);
        drawText(g, 'TIME ' + formatTime(s ? s.ticks : 0), 95, HUD_Y + 55, COL.boneDim, 1);

        drawText(g, 'AMMO', 161, HUD_Y + 9, COL.boneFaint, 1);
        drawText(g, '' + ammo, 161, HUD_Y + 18, ammo <= 3 ? COL.bloodHi : COL.goldHi, 2);
        var wname = (s && s.weapon === 2 && s.has_shotgun) ? 'SHOTGUN' : 'PISTOL';
        drawText(g, wname, 161, HUD_Y + 35, (s && s.weapon === 2) ? COL.gold : COL.bone, 1);
        var second = (s && s.weapon === 2) ? ('9MM ' + s.ammo) : ('SHELLS ' + (s ? s.shells : 0));
        drawText(g, second, 161, HUD_Y + 45, COL.boneDim, 1);
        drawText(g, goalText(s), 161, HUD_Y + 55, COL.gold, 1);

        // ── Right action buttons ──
        var rx = 230;
        drawButtonBase(g, rx, HUD_Y + 5, 86, 23, 'attack', flash('attack'));
        if (pressable) pushButton(buttons, 'attack', rx, HUD_Y + 5, 86, 23);
        drawCentered(g, 'FIRE', rx + 43, HUD_Y + 11 + (flash('attack') ? 1 : 0), pressable ? (flash('attack') ? '#2a180e' : '#ffe9b8') : '#7a5a4a', 1, true);

        drawButtonBase(g, rx, HUD_Y + 32, 41, 15, 'normal', flash('use'));
        if (pressable) pushButton(buttons, 'use', rx, HUD_Y + 32, 41, 15);
        drawCentered(g, 'USE', rx + 20, HUD_Y + 36 + (flash('use') ? 1 : 0), pressable ? (flash('use') ? '#2a180e' : COL.bone) : COL.boneFaint, 1);

        drawButtonBase(g, rx + 45, HUD_Y + 32, 41, 15, 'normal', flash('swap'));
        if (pressable) pushButton(buttons, 'swap', rx + 45, HUD_Y + 32, 41, 15);
        drawCentered(g, 'SWAP', rx + 65, HUD_Y + 36 + (flash('swap') ? 1 : 0), pressable ? (flash('swap') ? '#2a180e' : COL.bone) : COL.boneFaint, 1);

        drawButtonBase(g, rx, HUD_Y + 51, 41, 13, 'normal', flash('map'));
        if (started && active) pushButton(buttons, 'map', rx, HUD_Y + 51, 41, 13);
        drawCentered(g, 'MAP', rx + 20, HUD_Y + 54 + (flash('map') ? 1 : 0), (started && active) ? (flash('map') ? '#2a180e' : COL.bone) : COL.boneFaint, 1);

        drawButtonBase(g, rx + 45, HUD_Y + 51, 41, 13, 'normal', flash('help'));
        if (started && active) pushButton(buttons, 'help', rx + 45, HUD_Y + 51, 41, 13);
        drawCentered(g, 'HELP', rx + 65, HUD_Y + 54 + (flash('help') ? 1 : 0), (started && active) ? (flash('help') ? '#2a180e' : COL.bone) : COL.boneFaint, 1);

        if (overlay) buttons = [];
    }

    // ── Overlays ───────────────────────────────────────────────────────────
    function drawOverlayFrame(g, title, sub) {
        g.fillStyle = 'rgba(5,4,8,0.93)';
        g.fillRect(0, 0, VW, VH);
        g.fillStyle = '#09070b'; g.fillRect(9, 7, 302, 186);
        g.fillStyle = COL.border; g.fillRect(10, 8, 300, 184);
        g.fillStyle = '#17131b'; g.fillRect(12, 10, 296, 180);
        g.fillStyle = '#0d0b11'; g.fillRect(16, 14, 288, 172);
        g.fillStyle = '#6b3424'; g.fillRect(18, 16, 284, 1);
        g.fillRect(18, 184, 284, 1); g.fillRect(18, 16, 1, 169); g.fillRect(301, 16, 1, 169);
        g.fillStyle = COL.gold;
        g.fillRect(13, 11, 3, 3); g.fillRect(304, 11, 3, 3);
        g.fillRect(13, 186, 3, 3); g.fillRect(304, 186, 3, 3);
        if (title) drawCentered(g, title, VW / 2, 24, COL.goldHi, 2, '#07060a');
        if (sub) drawCentered(g, sub, VW / 2, 43, COL.boneDim, 1);
        g.fillStyle = COL.goldDim; g.fillRect(118, 52, 84, 1);
        g.fillStyle = '#4b3a28'; g.fillRect(142, 53, 36, 1);
    }

    function drawIntroOverlay(g, now) {
        g.fillStyle = 'rgba(7,5,9,0.95)';
        g.fillRect(0, 0, VW, VH);
        // red emblem
        var cx = VW / 2;
        g.fillStyle = 'rgba(150,32,24,0.35)';
        g.fillRect(cx - 58, 26, 116, 3);
        g.fillRect(cx - 70, 36, 140, 2);
        g.fillStyle = '#b13828';
        g.fillRect(cx - 22, 44, 44, 3); g.fillRect(cx - 14, 47, 28, 3);
        g.fillRect(cx - 6, 50, 12, 3);
        g.fillStyle = '#ffd86e';
        g.fillRect(cx - 2, 53, 4, 4);
        drawCentered(g, 'HELLGATE', cx, 65, COL.goldHi, 3, '#050408');
        drawCentered(g, 'E1M1: THE SLUICE', cx, 94, COL.bloodHi, 1);
        g.fillStyle = '#5c2a20'; g.fillRect(78, 106, 164, 1);

        var lines = [
            ['WASD / ARROWS  MOVE AND TURN', COL.bone],
            ['Q / E  STRAFE     SPACE / CLICK  FIRE', COL.bone],
            ['F / RIGHT CLICK  USE    1 / 2  WEAPONS', COL.bone],
            ['M  MAP    H  HELP    DRAG VIEW TO TURN', COL.boneDim]
        ];
        for (var i = 0; i < lines.length; i++) {
            drawCentered(g, lines[i][0], cx, 114 + i * 11, lines[i][1], 1);
        }
        var blink = Math.sin(now * 0.006) > -0.35;
        if (blink) drawCentered(g, 'CLICK OR PRESS ENTER TO DESCEND', cx, 172, COL.goldHi, 1, '#050408');
        drawCentered(g, 'FIND THE RED KEYCARD. REACH THE PAD.', cx, 187, COL.boneFaint, 1);
    }

    function drawHelpOverlay(g) {
        drawOverlayFrame(g, 'HOW TO SURVIVE', 'SLUICE STATION FIELD MANUAL');
        var lines = [
            [COL.gold, 'YOUR TASK', 0],
            ['#d6c5a8', 'TAKE THE RED KEYCARD FROM THE REACTOR, THEN REACH', 0],
            ['#d6c5a8', 'THE GREEN EXTRACTION PAD IN THE NORTH-WEST ROOM.', 5],
            [COL.gold, 'CONTROLS', 0],
            ['#d6c5a8', 'W A S D / ARROWS   MOVE AND TURN', 0],
            ['#d6c5a8', 'Q / E              STRAFE LEFT / RIGHT', 0],
            ['#d6c5a8', 'SPACE / LEFT CLICK FIRE    1 / 2  SWAP WEAPON', 0],
            ['#d6c5a8', 'F / RIGHT CLICK    USE DOORS AND KEYCARD READER', 0],
            ['#d6c5a8', 'M OR TAB  MAP      H  HELP   DRAG VIEW TO TURN', 5],
            [COL.bloodHi, 'THE DEAD DO NOT WAIT. KEEP MOVING.', 0],
            [COL.boneDim, 'SHELLS HIT HARDER. ARMOR SOAKS HALF DAMAGE.', 0]
        ];
        var y = 62;
        for (var i = 0; i < lines.length; i++) {
            if (lines[i][1].length) drawText(g, lines[i][1], 24, y, lines[i][0], 1);
            y += 8 + lines[i][2];
        }
        g.fillStyle = '#3c2f23'; g.fillRect(118, 165, 84, 1);
        drawCentered(g, '[ CLICK OR PRESS ENTER TO RETURN ]', VW / 2, 177, COL.gold, 1);
    }

    function exploredCell(x, y) {
        return !!explored[x + ',' + y];
    }

    function mapCellStyle(tile, x, y) {
        if (tile === 0) return exploredCell(x, y) ? '#3e2d2e' : '#120f16';
        if (tile === 5) return exploredCell(x, y) ? '#b88a45' : '#221c20';
        if (tile === 2) return exploredCell(x, y) ? (state && state.door ? '#6fd6b2' : '#d8a84e') : '#2b2424';
        if (tile === 3) return exploredCell(x, y) ? (state && state.red_open ? '#6fd6b2' : '#e05a45') : '#2b2022';
        if (tile === 4) return exploredCell(x, y) ? '#7fe9b8' : '#18312e';
        if (tile === 6) return exploredCell(x, y) ? '#7fd05a' : '#1b2c1b';
        if (!exploredCell(x, y)) return '#211c25';
        return isHellZone(x, y) ? '#8d5548' : '#83786d';
    }

    function drawMapOverlay(g) {
        drawOverlayFrame(g, 'SLUICE STATION', 'E1M1 - THE SLUICE');
        var ox = 18, oy = 62, cs = 6;
        var mw = 16 * cs, mh = 12 * cs;
        g.fillStyle = '#09080c'; g.fillRect(ox - 3, oy - 3, mw + 6, mh + 6);
        g.fillStyle = '#4e3b2c'; g.fillRect(ox - 2, oy - 2, mw + 4, 1); g.fillRect(ox - 2, oy + mh + 1, mw + 4, 1);
        g.fillRect(ox - 2, oy - 2, 1, mh + 4); g.fillRect(ox + mw + 1, oy - 2, 1, mh + 4);
        for (var y = 0; y < mapRows; y++) {
            for (var x = 0; x < 16; x++) {
                var tile = tileAt(x, y);
                var known = exploredCell(x, y);
                if (!known) continue;
                var dx = ox + x * cs, dy = oy + y * cs;
                var col = mapCellStyle(tile, x, y);
                if (tile === 0) {
                    g.fillStyle = col; g.fillRect(dx, dy, cs, cs);
                } else if (tile === 5) {
                    g.fillStyle = '#161116'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                } else if (tile === 2 || tile === 3) {
                    g.fillStyle = '#161116'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    g.fillStyle = '#161116'; g.fillRect(dx + 2, dy + 2, cs - 4, 1);
                } else if (tile === 4) {
                    g.fillStyle = '#0e1d1a'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    g.fillStyle = '#f2fff4'; g.fillRect(dx + 2, dy + 2, 2, 2);
                } else if (tile === 6) {
                    g.fillStyle = '#142014'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                } else {
                    g.fillStyle = '#120f15'; g.fillRect(dx, dy, cs, cs);
                    g.fillStyle = col; g.fillRect(dx + 1, dy + 1, cs - 2, cs - 2);
                    if (hash2(x, y, 12) > 0.62) { g.fillStyle = 'rgba(25,18,18,0.45)'; g.fillRect(dx + 2, dy + 2, 1, 1); }
                }
            }
        }
        if (state) {
            function mark(sx, sy, col) {
                if (!exploredCell(sx, sy)) return;
                var dx = ox + sx * cs + Math.floor(cs / 2), dy = oy + sy * cs + Math.floor(cs / 2);
                g.fillStyle = col; g.fillRect(dx - 1, dy - 1, 3, 3);
            }
            var pk = state.pickups;
            if (!pk.med1) mark(1, 8, COL.greenHi);
            if (!pk.med2) mark(14, 1, COL.greenHi);
            if (!pk.ammo1) mark(4, 10, COL.goldHi);
            if (!pk.ammo2) mark(8, 4, COL.goldHi);
            if (!pk.shells1) mark(9, 10, '#f08a5a');
            if (!pk.shells2) mark(9, 1, '#f08a5a');
            if (!pk.armor1) mark(8, 7, COL.green);
            if (!pk.shotgun) mark(13, 8, COL.steelHi);
            if (!pk.key) mark(13, 2, '#ff5a44');
            for (var mi = 0; mi < state.monsters.length; mi++) {
                var m = state.monsters[mi];
                if (m.hp > 0) mark(m.x, m.y, m.kind === 'brute' ? '#ff8a4d' : '#d84632');
            }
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
        // right column: legend in two columns, then objective snapshot
        var tx = 126, ty = 58;
        drawText(g, 'LEGEND', tx, ty, COL.gold, 1);
        ty += 9;
        var legend = [
            ['#83786d', 'EXPLORED FLOOR'],
            ['#3e2d2e', 'WALL'],
            ['#b88a45', 'SUPPORT COLUMN'],
            ['#d8a84e', 'HATCH / LOOT'],
            ['#e05a45', 'RED GATE'],
            ['#7fd05a', 'TOXIC SLUDGE'],
            ['#7fe9b8', 'EXIT PAD']
        ];
        for (var li = 0; li < legend.length; li++) {
            var col = li < 4 ? 0 : 1;
            var row = li < 4 ? li : li - 4;
            var lx = tx + col * 96;
            var ly = ty + row * 8;
            g.fillStyle = '#09080c'; g.fillRect(lx, ly, 7, 7);
            g.fillStyle = legend[li][0]; g.fillRect(lx + 1, ly + 1, 5, 5);
            drawText(g, legend[li][1], lx + 11, ly, COL.boneDim, 1);
        }
        ty += 4 * 8 + 4;
        drawText(g, 'OBJECTIVE', tx, ty, COL.gold, 1); ty += 8;
        drawText(g, goalText(state), tx, ty, COL.goldHi, 1); ty += 8;
        drawText(g, state && state.has_key ? 'KEYCARD: ACQUIRED' : 'KEYCARD: MISSING', tx, ty, state && state.has_key ? COL.greenHi : COL.boneDim, 1); ty += 8;
        drawText(g, 'MONSTERS: ' + (state ? state.monsters.filter(function (m) { return m.hp > 0; }).length : 0), tx, ty, COL.bloodHi, 1); ty += 8;
        drawText(g, 'WPN: ' + (state && state.weapon === 2 ? 'SHOTGUN' : 'PISTOL'), tx, ty, COL.bone, 1); ty += 8;
        drawText(g, '9MM ' + (state ? state.ammo : 0) + '   SHELLS ' + (state ? state.shells : 0), tx, ty, COL.boneDim, 1); ty += 8;
        drawText(g, 'ARMOR ' + (state ? state.armor : 0) + '   KILLS ' + (state ? state.kills : 0), tx, ty, COL.boneDim, 1);
        drawCentered(g, '[ CLICK OR PRESS M TO CLOSE ]', VW / 2, 178, COL.gold, 1);
    }

    function accuracyText(s) {
        if (!s || !s.shots) return '0%';
        return Math.round(s.hits / s.shots * 100) + '%';
    }

    function drawDeadOverlay(g, now) {
        var t = clamp((now - fx.deadAt) / 450, 0, 1);
        g.fillStyle = 'rgba(18,4,5,' + (0.89 * t).toFixed(3) + ')';
        g.fillRect(0, 0, VW, VH);
        g.fillStyle = 'rgba(128,22,18,0.45)';
        g.fillRect(0, 0, VW, 10); g.fillRect(0, VH - 10, VW, 10);
        g.fillRect(0, 10, 10, VH - 20); g.fillRect(VW - 10, 10, 10, VH - 20);
        drawCentered(g, 'YOU DIED', VW / 2, 36, '#e85c43', 3, '#120405');
        drawCentered(g, 'SLUICE STATION CLAIMS ANOTHER MARINE', VW / 2, 70, COL.boneDim, 1);
        g.fillStyle = '#71362d'; g.fillRect(82, 84, 156, 1);
        var s = state || { ticks: 0, kills: 0, shots: 0, hits: 0, kills2: 0 };
        drawCentered(g, 'TIME  ' + formatTime(s.ticks), VW / 2, 98, COL.bone, 1);
        drawCentered(g, 'DEMONS SLAIN  ' + s.kills, VW / 2, 112, COL.bone, 1);
        drawCentered(g, 'ACCURACY  ' + accuracyText(s), VW / 2, 126, COL.goldDim, 1);
        if (now - fx.deadAt > 450) {
            if (Math.sin(now * 0.006) > -0.25) {
                drawCentered(g, '[ CLICK OR PRESS ENTER TO RISE AGAIN ]', VW / 2, 152, COL.goldHi, 1);
            }
        }
        drawCentered(g, 'THE RED DARK REMEMBERS EVERY STEP.', VW / 2, 180, '#8d5b50', 1);
    }

    function drawWinOverlay(g, now) {
        var t = clamp((now - fx.winAt) / 550, 0, 1);
        g.fillStyle = 'rgba(8,10,8,' + (0.88 * t).toFixed(3) + ')';
        g.fillRect(0, 0, VW, VH);
        g.fillStyle = 'rgba(112,228,170,0.32)';
        g.fillRect(0, 0, VW, 4); g.fillRect(0, VH - 4, VW, 4);
        g.fillRect(0, 4, 4, VH - 8); g.fillRect(VW - 4, 4, 4, VH - 8);
        var cx = VW / 2;
        g.fillStyle = '#7fe9b8';
        g.fillRect(cx - 2, 20, 4, 16); g.fillRect(cx - 8, 26, 16, 4);
        g.fillStyle = '#f2fff4'; g.fillRect(cx - 2, 26, 4, 4);
        drawCentered(g, 'EXTRACTION COMPLETE', cx, 46, COL.goldHi, 2, '#050408');
        drawCentered(g, 'SLUICE STATION IS BEHIND YOU', cx, 68, '#93d9b8', 1);
        g.fillStyle = '#416b58'; g.fillRect(76, 82, 168, 1);
        var s = state || { ticks: 0, kills: 0, shots: 0, hits: 0, hp: 0, maxhp: 100 };
        var rank = s.kills >= 5 ? 'HELLWALKER' : (s.kills >= 3 ? 'SLUICE BREAKER' : 'LUCKY MARINE');
        drawCentered(g, 'TIME  ' + formatTime(s.ticks) + '     DEMONS  ' + s.kills, cx, 96, COL.bone, 1);
        drawCentered(g, 'ACCURACY  ' + accuracyText(s) + '     VITALS  ' + s.hp + '/' + s.maxhp, cx, 110, COL.bone, 1);
        drawCentered(g, 'RATING  ' + rank, cx, 124, COL.gold, 1);
        if (now - fx.winAt > 550) {
            if (Math.sin(now * 0.006) > -0.25) {
                drawCentered(g, '[ CLICK OR PRESS ENTER TO PLAY AGAIN ]', cx, 150, COL.goldHi, 1);
            }
        }
        drawCentered(g, 'THE RED KEYCARD IS YOURS. THE PAD GOES COLD.', cx, 180, COL.boneDim, 1);
    }

    // ── Input ──────────────────────────────────────────────────────────────
    var heldSources = {};   // action -> { source: true }
    var heldTimers = {};    // action -> last fired ms
    var dragState = null;   // { x, y, moved }

    function clearAllHeld() {
        heldSources = {};
        heldTimers = {};
        dragState = null;
    }

    function flashButton(id) {
        buttonFlash[id] = nowMs() + 120;
    }

    function actionCommand(action) {
        if (action === 'attack') return 'fire';
        if (action === 'swap') return 'swapweapon';
        return action;
    }

    function isRepeatable(action) {
        return action === 'forward' || action === 'back' || action === 'strafeleft' || action === 'straferight' ||
            action === 'turnleft' || action === 'turnright' || action === 'attack';
    }

    function triggerAction(action, now) {
        if (!started) return;
        if (overlay) return;
        if (!state || state.dead || state.won) return;
        if (action === 'map') {
            overlay = 'map';
            clearAllHeld();
            flashButton('map');
            return;
        }
        if (action === 'help') {
            overlay = 'help';
            clearAllHeld();
            flashButton('help');
            return;
        }
        if (action === 'use') flashButton('use');
        else if (action === 'swap') flashButton('swap');
        else if (action === 'attack') flashButton('attack');
        else if (action === 'forward' || action === 'back' || action === 'strafeleft' || action === 'straferight' || action === 'turnleft' || action === 'turnright') flashButton(action);
        if (now - lastSendAt < 30) return;
        lastSendAt = now;
        sendAction(actionCommand(action));
    }

    function setHeld(action, source, down) {
        if (!isRepeatable(action)) {
            if (down) triggerAction(action, nowMs());
            return;
        }
        if (!heldSources[action]) heldSources[action] = {};
        if (down) {
            if (heldSources[action][source]) return;
            heldSources[action][source] = true;
            heldTimers[action] = nowMs();
            triggerAction(action, nowMs());
        } else {
            delete heldSources[action][source];
            if (!Object.keys(heldSources[action]).length) {
                delete heldSources[action];
                delete heldTimers[action];
            }
        }
    }

    function repeatIntervalFor(action) {
        if (action === 'attack') {
            return (state && state.weapon === 2 && state.has_shotgun) ? 420 : 170;
        }
        if (action === 'forward' || action === 'back' || action === 'strafeleft' || action === 'straferight') return 145;
        if (action === 'turnleft' || action === 'turnright') return 120;
        return 150;
    }

    function processHeld(now) {
        if (!started || overlay || !state || state.dead || state.won) return;
        for (var action in heldTimers) {
            if (!Object.prototype.hasOwnProperty.call(heldTimers, action)) continue;
            if (!heldSources[action] || !Object.keys(heldSources[action]).length) continue;
            var interval = repeatIntervalFor(action);
            if (now - heldTimers[action] >= interval) {
                heldTimers[action] = now;
                triggerAction(action, now);
                if (!started || overlay || !state || state.dead || state.won) break;
            }
        }
    }

    function restartRun() {
        try {
            if (window.IF_CLEAR_SESSION_STORAGE) window.IF_CLEAR_SESSION_STORAGE(window.IF_GAME_ID);
        } catch (e) { }
        window.location.reload();
    }

    function keyToAction(key) {
        if (key === 'ArrowUp' || key === 'w' || key === 'W') return 'forward';
        if (key === 'ArrowDown' || key === 's' || key === 'S') return 'back';
        if (key === 'ArrowLeft' || key === 'a' || key === 'A') return 'turnleft';
        if (key === 'ArrowRight' || key === 'd' || key === 'D') return 'turnright';
        if (key === 'q' || key === 'Q') return 'strafeleft';
        if (key === 'e' || key === 'E') return 'straferight';
        if (key === ' ') return 'attack';
        if (key === 'f' || key === 'F') return 'use';
        if (key === '1') return 'weapon1';
        if (key === '2') return 'weapon2';
        if (key === 'x' || key === 'X') return 'swap';
        return null;
    }

    function handleKeyDown(e) {
        var key = e.key;
        var now = nowMs();
        if (!started) {
            if (key === 'Enter' || key === ' ' || key === 'Escape') {
                e.preventDefault();
                ensureAudio();
                started = true;
                lastTickSend = now;
            }
            return;
        }
        if (state && (state.dead || state.won)) {
            if (key === 'Enter' || key === ' ') {
                e.preventDefault();
                restartRun();
            }
            return;
        }
        if (overlay) {
            if (key === 'Escape' || key === 'Enter' || key === ' ' || key === 'm' || key === 'M' || key === 'h' || key === 'H' || key === 'Tab') {
                e.preventDefault();
                overlay = null;
            }
            return;
        }
        if (key === 'm' || key === 'M' || key === 'Tab') {
            e.preventDefault();
            triggerAction('map', now);
            return;
        }
        if (key === 'h' || key === 'H') {
            e.preventDefault();
            triggerAction('help', now);
            return;
        }
        if (key === 'Escape') {
            clearAllHeld();
            return;
        }
        var action = keyToAction(key);
        if (!action) return;
        e.preventDefault();
        ensureAudio();
        if (e.repeat) return;
        setHeld(action, 'key:' + key.toLowerCase(), true);
    }

    function handleKeyUp(e) {
        var action = keyToAction(e.key);
        if (action) setHeld(action, 'key:' + e.key.toLowerCase(), false);
        if (e.key === 'Escape') clearAllHeld();
    }

    function buttonAt(p) {
        for (var i = buttons.length - 1; i >= 0; i--) {
            var b = buttons[i];
            if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) return b;
        }
        return null;
    }

    function clearPointerSource() {
        for (var action in heldSources) {
            if (!Object.prototype.hasOwnProperty.call(heldSources, action)) continue;
            for (var src in heldSources[action]) {
                if (src.indexOf('ptr:') === 0) delete heldSources[action][src];
            }
            if (!Object.keys(heldSources[action]).length) {
                delete heldSources[action];
                delete heldTimers[action];
            }
        }
        dragState = null;
    }

    function handlePointerDown(e) {
        e.preventDefault();
        ensureAudio();
        var now = nowMs();
        if (!started) {
            started = true;
            lastTickSend = now;
            return;
        }
        if (state && (state.dead || state.won)) {
            restartRun();
            return;
        }
        if (overlay) {
            overlay = null;
            return;
        }
        var p = pointerToVirtual(e);
        if (p.y >= HUD_Y) {
            var b = buttonAt(p);
            if (b) {
                var source = 'ptr:' + b.id;
                clearPointerSource();
                if (isRepeatable(b.id)) setHeld(b.id, source, true);
                else triggerAction(b.id, now);
            }
            return;
        }
        // In viewport: right click uses, left click fires and can drag to turn.
        if (e.button === 2) {
            triggerAction('use', now);
            return;
        }
        triggerAction('attack', now);
        dragState = { x: p.x, y: p.y, lastX: p.x, moved: 0 };
        if (canvas.setPointerCapture && e.pointerId !== undefined) {
            try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
        }
    }

    function handlePointerMove(e) {
        var p = pointerToVirtual(e);
        if (dragState) {
            var dx = p.x - dragState.x;
            dragState.moved += Math.abs(p.x - dragState.lastX);
            dragState.lastX = p.x;
            dragState.y = p.y;
            while (Math.abs(dx) > 26) {
                var step = dx > 0 ? 26 : -26;
                var dir = dx > 0 ? 'turnright' : 'turnleft';
                triggerAction(dir, nowMs());
                dragState.x += step;
                dx -= step;
            }
            return;
        }
        var hit = null;
        if (!started || overlay || (state && (state.dead || state.won))) hit = null;
        else if (p.y >= HUD_Y) {
            var b = buttonAt(p);
            if (b) hit = b.id;
        } else hit = 'view';
        hoverButton = hit;
        canvas.style.cursor = hit ? 'pointer' : 'default';
    }

    function handlePointerUp(e) {
        clearPointerSource();
        if (dragState) dragState = null;
    }

    function handleWheel(e) {
        if (!started || overlay || !state || state.dead || state.won) return;
        e.preventDefault();
        triggerAction('swap', nowMs());
    }

    // ── Engine host ────────────────────────────────────────────────────────
    function createMemoryStorage() {
        return {
            save: function () { return true; },
            load: function () { return null; }
        };
    }

    function showBootError(message) {
        if (!bootEl) return;
        bootEl.textContent = message;
        bootEl.style.display = 'block';
    }

    var lastTickSend = 0;

    function frame(now) {
        if (started && !overlay && state && !state.dead && !state.won) {
            if (now - lastTickSend >= TICK_MS) {
                lastTickSend = now;
                outputBuf = '';
                game.sendInput('tick');
                flushOutput();
            }
            processHeld(now);
        }
        renderViewport(now);
        window.requestAnimationFrame(frame);
    }

    function initGame() {
        if (typeof window.IFGame !== 'object' || !window.IFGame || typeof window.IFGame.create !== 'function') {
            showBootError('The engine failed to wake.');
            return;
        }
        assets.wall_tech = buildWallTexture('tech');
        assets.wall_hell = buildWallTexture('hell');
        assets.wall_reactor = buildWallTexture('reactor');
        assets.wall_pillar = buildWallTexture('pillar');
        assets.wall_door = buildWallTexture('door');
        assets.wall_reddoor = buildWallTexture('reddoor');
        buildSpriteAssets();

        prepareBuffers();
        resizeCanvas();
        canvas.focus();
        window.addEventListener('resize', resizeCanvas);
        canvas.addEventListener('keydown', function (e) { handleKeyDown(e); });
        window.addEventListener('keydown', function (e) {
            if (document.activeElement !== canvas) handleKeyDown(e);
        });
        window.addEventListener('keyup', handleKeyUp);
        window.addEventListener('blur', clearAllHeld);
        canvas.addEventListener('pointerdown', handlePointerDown, { passive: false });
        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);
        window.addEventListener('pointercancel', handlePointerUp);
        canvas.addEventListener('pointerleave', function () {
            if (!dragState) { hoverButton = null; canvas.style.cursor = 'default'; }
        });
        canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        canvas.addEventListener('wheel', handleWheel, { passive: false });

        game = window.IFGame.create({
            onOutput: function (text) { if (text) outputBuf += text; },
            onChoices: function () { },
            onClearChoices: function () { },
            storage: createMemoryStorage(),
            stripProtocol: false
        });
        outputBuf = '';
        game.start();
        flushOutput();
        if (!state || !mapRows) {
            showBootError('Sluice Station stays dark. Engine output missing.');
            return;
        }
        if (bootEl) bootEl.style.display = 'none';
        cam.lastNow = 0;
        window.requestAnimationFrame(frame);
    }

    initGame();
})();
