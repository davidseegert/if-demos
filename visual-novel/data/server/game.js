// Tokyo 2000 Visual Novel - Resilient Fullscreen & Session Controller
(function () {
    const IS_DIRECT_JS = !!(window.IFGame && typeof window.IFGame.create === 'function');
    const IS_WASM = !IS_DIRECT_JS && (typeof Go === 'function' || location.protocol === 'file:' || location.pathname.indexOf('/wasm-dist/') !== -1 || window.IF_WASM_BUILD === true);
    const GAME_ID = window.IF_GAME_ID || 'visual-novel';
    const GAME_PREFIX = 'if:' + GAME_ID + ':';
    const GN_STATE_KEY = GAME_PREFIX + 'session:gn_state';
    const GN_TEXT_KEY = GAME_PREFIX + 'session:gn_text';
    const bgPrev = document.getElementById('bg-prev');
    const bgCurr = document.getElementById('bg-curr');
    const charSprite = document.getElementById('char-sprite');
    const fxCanvas = document.getElementById('fx-canvas');
    const ctxFx = fxCanvas.getContext('2d');

    const dialogueText = document.getElementById('dialogue-text');
    const speakerBadge = document.getElementById('speaker-badge');
    const hudDay = document.getElementById('hud-day');
    const choicesOverlay = document.getElementById('choices-overlay');
    const flashOverlay = document.getElementById('flash-overlay');
    const btnRestart = document.getElementById('btn-restart');

    let state = {
        background: 'park',
        day: 'Monday',
        character: 'Rei',
        expression: 'surprise',
        speaker: 'Girl'
    };

    let lastRenderedBg = '';
    let lastRenderedDay = '';
    let lastRenderedExpr = '';

    let typewriterTimer = null;
    let currentChoicesJson = '';
    let isSubmitting = false;

    // Restore cached state from this game's sessionStorage namespace on reload
    try {
        const savedState = sessionStorage.getItem(GN_STATE_KEY);
        if (savedState) {
            state = Object.assign(state, JSON.parse(savedState));
        }
        const savedText = sessionStorage.getItem(GN_TEXT_KEY);
        if (savedText && savedText.trim().length > 0) {
            dialogueText.textContent = savedText;
        }
    } catch (e) { }

    function saveSession(text) {
        try {
            sessionStorage.setItem(GN_STATE_KEY, JSON.stringify(state));
            if (text) sessionStorage.setItem(GN_TEXT_KEY, text);
        } catch (e) { }
    }

    // ==========================================
    // FX CANVAS RESIZE & AMBIENT PARTICLES
    // ==========================================
    function resizeFx() {
        fxCanvas.width = window.innerWidth;
        fxCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeFx);
    resizeFx();

    const particles = [];
    const MAX_PARTICLES = 25;
    for (let i = 0; i < MAX_PARTICLES; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 8 + 5,
            speedX: Math.random() * 1.6 - 0.5,
            speedY: Math.random() * 1.4 + 0.6,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: Math.random() * 0.04 - 0.02,
            type: Math.random() > 0.4 ? 'petal' : 'sparkle'
        });
    }

    function animateParticles() {
        ctxFx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let p of particles) {
            p.x += p.speedX;
            p.y += p.speedY;
            p.rot += p.rotSpeed;

            if (p.y > fxCanvas.height + 20) {
                p.y = -20;
                p.x = Math.random() * fxCanvas.width;
            }
            if (p.x > fxCanvas.width + 20) p.x = -20;
            if (p.x < -20) p.x = fxCanvas.width + 20;

            ctxFx.save();
            ctxFx.translate(p.x, p.y);
            ctxFx.rotate(p.rot);

            if (p.type === 'petal') {
                ctxFx.fillStyle = 'rgba(251, 182, 206, 0.65)';
                ctxFx.beginPath();
                ctxFx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
                ctxFx.fill();
            } else {
                ctxFx.fillStyle = 'rgba(255, 255, 255, 0.75)';
                drawTinyStar(ctxFx, 0, 0, p.size * 0.7);
            }
            ctxFx.restore();
        }
        requestAnimationFrame(animateParticles);
    }
    requestAnimationFrame(animateParticles);

    function drawTinyStar(c, cx, cy, r) {
        c.beginPath();
        for (let i = 0; i < 4; i++) {
            c.lineTo(Math.cos(i * Math.PI / 2) * r + cx, Math.sin(i * Math.PI / 2) * r + cy);
            c.lineTo(Math.cos((i * Math.PI / 2) + Math.PI / 4) * (r * 0.3) + cx, Math.sin((i * Math.PI / 2) + Math.PI / 4) * (r * 0.3) + cy);
        }
        c.closePath();
        c.fill();
    }

    // ==========================================
    // PNG IMAGE & TRANSITION CONTROLLER
    // ==========================================
    function getBackgroundPath(bgType, day) {
        if (bgType === 'park' && day === 'sunset') {
            return 'images/bg_park_sunset.jxl';
        }
        const valid = ['park', 'shibuya', 'arcade', 'purikura', 'akiba', 'cafe', 'music'];
        const name = valid.includes(bgType) ? bgType : 'park';
        return `images/bg_${name}.jxl`;
    }

    function getSpritePath(expr) {
        const valid = ['surprise', 'smile', 'wink', 'serious'];
        const name = valid.includes(expr) ? expr : 'surprise';
        return `images/rei_${name}.jxl`;
    }

    function updateVisuals(newBg, newDay, newExpr) {
        const bgPath = getBackgroundPath(newBg, newDay);
        const spritePath = getSpritePath(newExpr);

        const bgChanged = (newBg !== lastRenderedBg || newDay !== lastRenderedDay);
        const exprChanged = (newExpr !== lastRenderedExpr);

        if (bgChanged) {
            flashOverlay.style.opacity = '0.35';
            setTimeout(() => { flashOverlay.style.opacity = '0'; }, 180);

            bgPrev.src = bgCurr.src;
            bgPrev.style.opacity = '1';

            bgCurr.src = bgPath;
            bgCurr.style.opacity = '0';

            setTimeout(() => {
                bgCurr.style.opacity = '1';
                bgPrev.style.opacity = '0';
            }, 50);

            lastRenderedBg = newBg;
            lastRenderedDay = newDay;
        }

        if (exprChanged) {
            charSprite.style.opacity = '0.6';
            charSprite.style.transform = 'translateX(-50%) scale(0.97)';
            setTimeout(() => {
                charSprite.src = spritePath;
                charSprite.style.opacity = '1';
                charSprite.style.transform = 'translateX(-50%) scale(1)';
            }, 100);
            lastRenderedExpr = newExpr;
        }

        hudDay.textContent = newDay === 'sunset' ? 'Sunset' : newDay;
    }

    // Parse metadata tags like <# scene park Monday Airi smile #> (tags are case-insensitive)
    function parseMetaTags(rawText) {
        let clean = rawText;
        const sceneMatch = rawText.match(/<#\s*SCENE\s+(\w+)\s+(\w+)\s+(\w+)\s+(\w+)\s*#>/i);
        if (sceneMatch) {
            state.background = sceneMatch[1];
            state.day = sceneMatch[2];
            state.character = sceneMatch[3];
            state.expression = sceneMatch[4];
            clean = clean.replace(sceneMatch[0], '').trim();
        }

        const speakerMatch = clean.match(/^\[(.*?)\]\s*(.*)$/m);
        if (speakerMatch) {
            state.speaker = speakerMatch[1];
            speakerBadge.textContent = state.speaker;
            clean = clean.replace(/^\[[^\]]+\]\s*/gm, '').trim();
        } else {
            speakerBadge.textContent = state.speaker || 'Girl';
        }

        // Clean out choice lines so they don't print in dialogue text
        const lines = clean.split('\n');
        const dialogueLines = [];
        for (let line of lines) {
            const trimmed = line.trim();
            if (/^\d+\s+["'].*["']$/.test(trimmed) || /^\d+\s+\S+/.test(trimmed)) {
                continue;
            }
            if (/^(What|Where|How|Choose|Which|Strike|Select|Your|Next|Continue)\b.*(\?|:)$/i.test(trimmed)) {
                continue;
            }
            if (trimmed.length > 0 && trimmed !== '>') {
                dialogueLines.push(trimmed);
            }
        }

        return dialogueLines.join('\n\n');
    }

    let pendingChoices = null;
    let isTyping = false;
    let currentFullText = '';

    let directGame = null;

    function sendPlayerInput(val) {
        if (IS_DIRECT_JS) {
            if (directGame) {
                directGame.sendInput(val);
            }
            return;
        }
        if (IS_WASM) {
            if (typeof wasmSendInput === 'function') {
                wasmSendInput(val);
            }
            return;
        }
    }

    let wasmOutputBuffer = '';
    let wasmFlushTimer = null;

    function flushWasmOutput() {
        wasmFlushTimer = null;
        const raw = wasmOutputBuffer;
        wasmOutputBuffer = '';
        if (!raw) return;
        const processed = parseMetaTags(raw);
        if (processed.trim().length > 0) {
            setDialogue(processed.trim());
        }
        updateVisuals(state.background, state.day, state.expression);
    }

    function handleOutputChunk(text) {
        if (!text) return;
        wasmOutputBuffer += text;
        if (wasmFlushTimer) clearTimeout(wasmFlushTimer);
        wasmFlushTimer = setTimeout(flushWasmOutput, 30);
    }

    function handleChoicesUpdate(choices) {
        const list = choices || [];
        const choicesStr = JSON.stringify(list);
        if (choicesStr !== currentChoicesJson) {
            currentChoicesJson = choicesStr;
            pendingChoices = list;
            if (!isTyping) {
                renderChoices(list);
            }
        }
    }

    function handleClearChoices() {
        currentChoicesJson = '';
        pendingChoices = null;
        if (!isTyping) {
            renderChoices([]);
        }
    }

    function setDialogue(text) {
        if (typewriterTimer) clearInterval(typewriterTimer);
        dialogueText.textContent = '';
        choicesOverlay.classList.add('hidden');
        isTyping = true;
        currentFullText = text;

        let i = 0;
        const speed = 16;
        typewriterTimer = setInterval(() => {
            if (i < text.length) {
                dialogueText.textContent += text.charAt(i);
                i++;
                dialogueText.scrollTop = dialogueText.scrollHeight;
            } else {
                clearInterval(typewriterTimer);
                typewriterTimer = null;
                isTyping = false;
                // Reveal buttons once the dialogue has finished typing
                if (pendingChoices && pendingChoices.length > 0) {
                    renderChoices(pendingChoices);
                }
            }
        }, speed);
        saveSession(text);
    }

    // Allow user to click dialogue box to instantly complete typewriter text and show buttons
    dialogueText.parentElement.addEventListener('click', (e) => {
        // Ignore clicks on the Restart button
        if (e.target.closest('#hud-controls')) return;
        if (isTyping && typewriterTimer) {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
            isTyping = false;
            let savedText = currentFullText;
            try {
                const stored = sessionStorage.getItem(GN_TEXT_KEY);
                if (stored) savedText = stored;
            } catch (err) { }
            if (savedText) {
                dialogueText.textContent = savedText;
            }
            if (pendingChoices && pendingChoices.length > 0) {
                renderChoices(pendingChoices);
            }
        }
    });

    function renderChoices(options) {
        choicesOverlay.innerHTML = '';
        if (!options || options.length === 0) {
            choicesOverlay.classList.add('hidden');
            return;
        }

        // If dialogue text is still being typed, queue choices until typing completes
        if (isTyping) {
            choicesOverlay.classList.add('hidden');
            return;
        }

        options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'choice-btn';
            btn.style.animationDelay = `${idx * 0.05}s`;
            btn.textContent = opt.description || opt.text || opt.label;

            btn.onclick = async () => {
                if (isSubmitting) return;
                isSubmitting = true;
                choicesOverlay.classList.add('hidden');
                pendingChoices = null;

                try {
                    sendPlayerInput(opt.key || opt.text);
                    if (!IS_WASM && !IS_DIRECT_JS) {
                        await fetch('/api/input', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ input: opt.key || opt.text })
                        });
                    }
                } finally {
                    setTimeout(() => { isSubmitting = false; }, 300);
                }
            };

            choicesOverlay.appendChild(btn);
        });

        choicesOverlay.classList.remove('hidden');
    }

    let isInitial = true;

    async function poll() {
        try {
            const urlOut = isInitial ? '/api/output?initial=1' : '/api/output';
            const urlChoices = isInitial ? '/api/choices?initial=1' : '/api/choices';

            isInitial = false;
            const [resOut, resChoices] = await Promise.all([
                fetch(urlOut),
                fetch(urlChoices)
            ]);

            if (resOut.ok) {
                const data = await resOut.json();
                if (data && data.length > 0) {
                    const raw = data.join('');
                    const processed = parseMetaTags(raw);
                    if (processed.trim().length > 0) {
                        setDialogue(processed.trim());
                    }
                    updateVisuals(state.background, state.day, state.expression);
                }
            }

            if (resChoices.ok) {
                const choices = await resChoices.json();
                const choicesStr = JSON.stringify(choices || []);
                if (choicesStr !== currentChoicesJson) {
                    currentChoicesJson = choicesStr;
                    renderChoices(choices);
                    pendingChoices = choices;
                    if (!isTyping) {
                        renderChoices(choices);
                    }
                }
            }
        } catch (e) {
            // Silently retry on next tick
        }
        setTimeout(poll, 200);
    }

    function clearGameStorage(storage) {
        if (!storage) return;
        for (let i = storage.length - 1; i >= 0; i--) {
            const key = storage.key(i);
            if (key && key.indexOf(GAME_PREFIX) === 0) {
                storage.removeItem(key);
            }
        }
    }

    function clearSavedState() {
        // Clear only this game's id-scoped keys, never other demos' data.
        try { clearGameStorage(sessionStorage); } catch (e) { }
        try { clearGameStorage(localStorage); } catch (e) { }
    }

    function resetUiState() {
        if (typewriterTimer) {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
        }
        if (wasmFlushTimer) {
            clearTimeout(wasmFlushTimer);
            wasmFlushTimer = null;
        }
        wasmOutputBuffer = '';
        pendingChoices = null;
        currentChoicesJson = '';
        isTyping = false;
        isSubmitting = false;
        state = {
            background: 'park',
            day: 'Monday',
            character: 'Rei',
            expression: 'surprise',
            speaker: 'Girl'
        };
        lastRenderedBg = '';
        lastRenderedDay = '';
        lastRenderedExpr = '';
        speakerBadge.textContent = 'Girl';
        hudDay.textContent = 'Monday';
        dialogueText.textContent = 'Connecting to game engine...';
        choicesOverlay.innerHTML = '';
        choicesOverlay.classList.add('hidden');
        bgPrev.src = 'images/bg_park.jxl';
        bgCurr.src = 'images/bg_park.jxl';
        charSprite.src = 'images/rei_surprise.jxl';
        updateVisuals(state.background, state.day, state.expression);
    }

    // Restart button clears saved state and restarts the engine
    btnRestart.onclick = async () => {
        if (IS_DIRECT_JS) {
            clearSavedState();
            resetUiState();
            try { window.location.reload(); } catch (e) { }
            return;
        }
        if (IS_WASM) {
            clearSavedState();
            resetUiState();
            try {
                if (typeof wasmInit === 'function') {
                    wasmInit(handleOutputChunk, handleChoicesUpdate, handleClearChoices);
                    return;
                }
            } catch (e) { }
            try { window.location.reload(); } catch (e) { }
            return;
        }
        try {
            clearSavedState();
            await fetch('/api/restart');
            window.location.reload();
        } catch (e) {
            window.location.reload();
        }
    };

    updateVisuals(state.background, state.day, state.expression);

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = () => reject(new Error('Failed to load ' + src));
            document.head.appendChild(s);
        });
    }

    async function ensureGoLoaded() {
        if (typeof Go === 'function') return;
        await loadScript('wasm_exec.js');
        if (typeof Go !== 'function') {
            throw new Error('wasm_exec.js did not define Go (open wasm-dist/index.html)');
        }
    }

    function decodeBase64(b64) {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
            bytes[i] = bin.charCodeAt(i);
        }
        return bytes;
    }

    async function startWasmFromBase64() {
        await ensureGoLoaded();
        await loadScript('if-wasm.b64.js');
        if (typeof window.IF_WASM_B64 !== 'string') {
            throw new Error('if-wasm.b64.js did not provide embedded WASM data');
        }
        const bytes = decodeBase64(window.IF_WASM_B64);
        window.IF_WASM_B64 = null;
        const go = new Go();
        const result = await WebAssembly.instantiate(bytes, go.importObject);
        go.run(result.instance);
        if (typeof wasmInit === 'function') {
            wasmInit(handleOutputChunk, handleChoicesUpdate, handleClearChoices);
        }
    }

    async function startWasm() {
        if (location.protocol === 'file:') {
            try {
                await startWasmFromBase64();
            } catch (err) {
                setDialogue('Error loading WebAssembly: ' + err);
            }
            return;
        }
        try {
            await ensureGoLoaded();
            const go = new Go();
            let result;
            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    result = await WebAssembly.instantiateStreaming(fetch('if-wasm.wasm'), go.importObject);
                } catch (streamErr) {
                    const buf = await (await fetch('if-wasm.wasm')).arrayBuffer();
                    result = await WebAssembly.instantiate(buf, go.importObject);
                }
            } else {
                const buf = await (await fetch('if-wasm.wasm')).arrayBuffer();
                result = await WebAssembly.instantiate(buf, go.importObject);
            }
            go.run(result.instance);
            if (typeof wasmInit === 'function') {
                wasmInit(handleOutputChunk, handleChoicesUpdate, handleClearChoices);
            }
        } catch (err) {
            try {
                await startWasmFromBase64();
            } catch (err2) {
                setDialogue('Error loading WebAssembly: ' + err2);
            }
        }
    }

    function startDirectJs() {
        try {
            directGame = window.IFGame.create({
                onOutput: handleOutputChunk,
                onChoices: handleChoicesUpdate,
                onClearChoices: handleClearChoices,
                storage: {
                    save: function () { return true; },
                    load: function () { return null; }
                }
            });
            directGame.start();
        } catch (err) {
            setDialogue('Error starting game: ' + err);
        }
    }

    if (IS_DIRECT_JS) {
        startDirectJs();
    } else if (IS_WASM) {
        startWasm();
    } else {
        poll();
    }
})();
