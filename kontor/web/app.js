(function () {
    'use strict';

    var GOODS = ['grain', 'salt', 'herring', 'timber', 'wool', 'amber'];
    var GOOD_LABELS = {
        grain: 'Grain',
        salt: 'Salt',
        herring: 'Herring',
        timber: 'Timber',
        wool: 'Wool',
        amber: 'Amber'
    };
    var GOOD_ICONS = {
        grain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21 V5"/><path d="M12 5 C9.5 7.5 7.5 8 5.5 7.2 C7 9.8 9.2 10.8 12 10.2"/><path d="M12 8 C14.5 10.5 16.5 11 18.5 10.2 C17 12.8 14.8 13.8 12 13.2"/><path d="M12 11.5 C9.5 14 7.5 14.5 5.5 13.7 C7 16.3 9.2 17.3 12 16.7"/><path d="M12 14.5 C14.5 17 16.5 17.5 18.5 16.7 C17 19.3 14.8 20.3 12 19.7"/></svg>',
        salt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 L20 9 L12 21 L4 9 Z"/><path d="M4 9 H20"/><path d="M12 3 V21"/><path d="M8 9 L12 14 L16 9"/></svg>',
        herring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12 C6.8 6.8 11.8 4.8 15.8 6.7 L21 3.8 L19.4 12 L21 20.2 L15.8 17.3 C11.8 19.2 6.8 17.2 3 12 Z"/><circle cx="8.2" cy="10.8" r="1.05" fill="currentColor" stroke="none"/><path d="M12 7.8 C10.8 10.8 10.8 13.2 12 16.2"/></svg>',
        timber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="8" cy="12" r="2.4"/><path d="M13.2 10.2 H18"/><path d="M13.2 13.8 H18"/></svg>',
        wool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.2 18.2 C4.4 18 2.9 15.1 4.8 13 C3.3 10.6 5.2 7.6 8.1 8 C9.2 5.8 12.5 5.2 14.7 7 C17.6 7.2 19.4 10 18.2 12.8 C20 15 18.7 18.1 16.1 18.2 Z"/><path d="M8.5 12.5 C10 10.8 12.2 10.6 13.8 12"/><path d="M16.8 9.2 C15.4 11 15.3 13 16.6 14.8"/></svg>',
        amber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 H16 L20 10 L12 20 L4 10 Z"/><path d="M4 10 H20"/><path d="M8 4 L10 10 L12 20"/><path d="M16 4 L14 10 L12 20"/></svg>'
    };
    var CITY_ORDER = ['aldenmark', 'ravensholm', 'vinterholm', 'veldemark'];
    var CITY_SPECIALTY = {
        aldenmark: 'Fine wool and Baltic amber fetch a good price here.',
        ravensholm: 'Timber is plentiful and cheap along the Duskwater.',
        vinterholm: 'Herring barrels crowd the old wharf quays.',
        veldemark: 'The cloth halls pay well for timber, grain and amber.'
    };
    var CITIES = {
        aldenmark: {
            id: 'aldenmark', name: 'Aldenmark', subtitle: 'Free City of the Hanse',
            x: -0.2, z: 1.0, radius: 1.45, seed: 1.7, aspect: 1.14, rot: 0.35,
            grass: 0x5d8645, roof: 0xa1412d, wall: 0xdec594,
            description: 'Salt-crusted gables and counting houses crowd around the River Alden. The guild bells ring across the harbour, and the factors prize fine wool and northern amber.'
        },
        ravensholm: {
            id: 'ravensholm', name: 'Ravensholm', subtitle: 'Timber Port of the Duskwater',
            x: 3.6, z: -2.4, radius: 1.35, seed: 3.4, aspect: 1.24, rot: -0.5,
            grass: 0x6c8343, roof: 0x8e522b, wall: 0xd7bb8e,
            description: 'Timber yards and tar-smoked quays stand beneath the grey Baltic sky. Barges unload salt and grain while timber is plentiful and cheap along the Duskwater.'
        },
        vinterholm: {
            id: 'vinterholm', name: 'Vinterholm', subtitle: 'Herring Wharves of the Skerries',
            x: -3.3, z: -3.4, radius: 1.42, seed: 5.1, aspect: 1.18, rot: 0.55,
            grass: 0x457258, roof: 0x974731, wall: 0xcbb994,
            description: 'Wooden wharves climb the wet hillside, reeking of salt fish and tar. Herring barrels are stacked high beneath the old wharf warehouses.'
        },
        veldemark: {
            id: 'veldemark', name: 'Veldemark', subtitle: 'Cloth Hall of the Lowlands',
            x: -3.7, z: 2.9, radius: 1.5, seed: 7.3, aspect: 1.16, rot: -0.28,
            grass: 0x738847, roof: 0x99502f, wall: 0xe2cc9e,
            description: 'Canals, cloth halls and wealthy Lowland merchants fill the streets. Wool, grain and curious amber fetch handsome prices in the bustling cloth market.'
        }
    };
    var TRAVEL_DAYS = {
        aldenmark: { veldemark: 1, ravensholm: 2, vinterholm: 2 },
        veldemark: { aldenmark: 1, ravensholm: 3, vinterholm: 2 },
        ravensholm: { veldemark: 3, aldenmark: 2, vinterholm: 2 },
        vinterholm: { aldenmark: 2, veldemark: 2, ravensholm: 2 }
    };
    var CONTRACT_OFFERS = [
        { good: 'timber', qty: 8, city: 'veldemark', reward: 180, days: 8 },
        { good: 'herring', qty: 10, city: 'aldenmark', reward: 160, days: 8 },
        { good: 'amber', qty: 6, city: 'veldemark', reward: 220, days: 10 },
        { good: 'grain', qty: 12, city: 'vinterholm', reward: 170, days: 8 }
    ];

    var state = null;
    var previousState = null;
    var lastCityForShip = null;
    var tradeLot = 1;
    var pendingKind = null;
    var pendingSailNights = 0;
    var flushEvents = [];
    var journalStarted = false;
    var modalMode = 'result';

    // ---------- DOM ----------
    var loadingEl = document.getElementById('loading');
    var appEl = document.getElementById('app');
    var stageEl = document.getElementById('stage');
    var journalEl = document.getElementById('journal');
    var marketListEl = document.getElementById('market-list');
    var marketCityEl = document.getElementById('market-city');
    var harborListEl = document.getElementById('harbor-list');
    var portNoteEl = document.getElementById('port-note');
    var portSpecialtyEl = document.getElementById('port-specialty');
    var lotBarEl = document.getElementById('lot-bar');
    var cargoLoadEl = document.getElementById('cargo-load');
    var cargoFillEl = document.getElementById('cargo-fill');
    var cargoChipsEl = document.getElementById('cargo-chips');
    var statDayEl = document.getElementById('stat-day');
    var statWeatherEl = document.getElementById('stat-weather');
    var statCashEl = document.getElementById('stat-cash');
    var statGoalEl = document.getElementById('stat-goal');
    var goalFillEl = document.getElementById('goal-fill');
    var portCaptionEl = document.getElementById('port-caption');
    var portSubtitleEl = document.getElementById('port-subtitle');
    var contractCardEl = document.getElementById('contract-card');
    var contractStatusEl = document.getElementById('contract-status');
    var contractBodyEl = document.getElementById('contract-body');
    var contractButtonEl = document.getElementById('contract-button');
    var actionWaitEl = document.getElementById('action-wait');
    var actionRumorEl = document.getElementById('action-rumor');
    var actionClaimEl = document.getElementById('action-claim');
    var rulesButtonEl = document.getElementById('rules-button');
    var toastLayerEl = document.getElementById('toast-layer');
    var modalEl = document.getElementById('modal');
    var modalTitleEl = document.getElementById('modal-title');
    var modalContentEl = document.getElementById('modal-content');
    var modalStatsEl = document.getElementById('modal-stats');
    var modalButtonEl = document.getElementById('modal-button');

    function cityName(id) {
        return CITIES[id] ? CITIES[id].name : String(id);
    }

    // ---------- Journal & toasts ----------
    function appendJournal(title, body, tone) {
        if (!body && !title) return;
        var div = document.createElement('div');
        div.className = 'journal-entry' + (tone ? ' ' + tone : '');
        if (title) {
            var strong = document.createElement('strong');
            strong.textContent = title;
            div.appendChild(strong);
        }
        if (body) {
            div.appendChild(document.createTextNode(body));
        }
        journalEl.appendChild(div);
        while (journalEl.children.length > 40) {
            journalEl.removeChild(journalEl.firstChild);
        }
        journalEl.scrollTop = journalEl.scrollHeight;
    }

    function showToast(text, kind) {
        if (!text) return;
        var node = document.createElement('div');
        node.className = 'toast' + (kind ? ' ' + kind : '');
        node.textContent = text;
        toastLayerEl.appendChild(node);
        setTimeout(function () {
            node.classList.add('fade-out');
            setTimeout(function () {
                if (node.parentNode) node.parentNode.removeChild(node);
            }, 320);
        }, 2600);
    }

    function pulseEl(el) {
        if (!el) return;
        el.style.transition = 'none';
        el.style.transform = 'scale(1.06)';
        setTimeout(function () {
            el.style.transition = 'transform 0.25s ease';
            el.style.transform = 'scale(1)';
        }, 40);
    }

    // ---------- Market & harbor UI ----------
    var marketRows = {};

    function buildMarket() {
        GOODS.forEach(function (good) {
            var row = document.createElement('div');
            row.className = 'market-row';

            var nameWrap = document.createElement('div');
            nameWrap.className = 'good-name';
            var icon = document.createElement('span');
            icon.className = 'good-icon';
            icon.dataset.good = good;
            icon.setAttribute('aria-hidden', 'true');
            icon.innerHTML = GOOD_ICONS[good] || '';
            nameWrap.appendChild(icon);
            nameWrap.appendChild(document.createTextNode(GOOD_LABELS[good]));

            var price = document.createElement('div');
            price.className = 'good-price';
            var priceText = document.createElement('span');
            price.appendChild(priceText);
            var trend = document.createElement('span');
            trend.className = 'price-trend';
            price.appendChild(trend);

            var owned = document.createElement('div');
            owned.className = 'good-owned';

            var buttons = document.createElement('div');
            buttons.className = 'row-buttons';
            var sellBtn = document.createElement('button');
            sellBtn.type = 'button';
            sellBtn.className = 'row-btn';
            sellBtn.dataset.action = 'sell';
            sellBtn.dataset.good = good;
            sellBtn.textContent = 'Sell';
            sellBtn.title = 'Sell ' + good;
            var buyBtn = document.createElement('button');
            buyBtn.type = 'button';
            buyBtn.className = 'row-btn';
            buyBtn.dataset.action = 'buy';
            buyBtn.dataset.good = good;
            buyBtn.textContent = 'Buy';
            buyBtn.title = 'Buy ' + good;
            buttons.appendChild(sellBtn);
            buttons.appendChild(buyBtn);

            row.appendChild(nameWrap);
            row.appendChild(price);
            row.appendChild(owned);
            row.appendChild(buttons);
            marketListEl.appendChild(row);
            marketRows[good] = { price: priceText, trend: trend, owned: owned, sell: sellBtn, buy: buyBtn };
        });
    }

    marketListEl.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.row-btn') : null;
        if (!btn) return;
        var action = btn.dataset.action;
        var good = btn.dataset.good;
        if (action && good) {
            sendAction(action + ' ' + tradeLot + ' ' + good, action);
        }
    });

    lotBarEl.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.lot-btn') : null;
        if (!btn) return;
        tradeLot = parseInt(btn.dataset.lot, 10) || 1;
        var all = lotBarEl.querySelectorAll('.lot-btn');
        for (var i = 0; i < all.length; i++) {
            all[i].classList.toggle('active', all[i] === btn);
        }
    });

    var harborButtons = {};
    function buildHarbor() {
        CITY_ORDER.forEach(function (cid) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'harbor-btn';
            btn.dataset.city = cid;
            btn.innerHTML = '<span>' + cityName(cid) + '</span><small></small>';
            btn.addEventListener('click', function () {
                if (!state || state.city === cid) return;
                if (shipAnim.active) {
                    showToast('The Silver Gull is still at sea');
                    return;
                }
                sendAction('sail ' + cid, 'sail');
            });
            harborListEl.appendChild(btn);
            harborButtons[cid] = btn;
        });
    }

    // ---------- Contract panel ----------
    function renderContract(s) {
        contractCardEl.classList.toggle('active', !!s.contract.active);
        contractCardEl.classList.toggle('is-active', !!s.contract.active);
        contractCardEl.classList.toggle('is-ended', !!s.ended && !s.won);
        contractCardEl.classList.toggle('is-won', !!s.won);
        if (s.won) {
            contractStatusEl.textContent = 'Closed';
            contractBodyEl.innerHTML = 'Your name is entered among the free merchants of the Hanse.';
            contractButtonEl.textContent = 'Complete';
            contractButtonEl.disabled = true;
            contractButtonEl.dataset.action = '';
            return;
        }
        if (s.ended) {
            contractStatusEl.textContent = 'Season Closed';
            contractBodyEl.innerHTML = 'The autumn fairs have ended. Tally the final ledger and read the guild\'s verdict.';
            contractButtonEl.textContent = 'Tally Ledger';
            contractButtonEl.disabled = false;
            contractButtonEl.dataset.action = 'retire';
            return;
        }
        if (s.contract.active) {
            var daysLeft = Math.max(0, s.contract.deadline - s.day);
            contractStatusEl.textContent = 'Active';
            contractBodyEl.innerHTML =
                'Deliver <strong>' + s.contract.qty + ' ' + s.contract.good + '</strong> to <strong>' +
                cityName(s.contract.city) + '</strong> by day <strong>' + s.contract.deadline + '</strong>.' +
                '<div class="contract-meta"><span>Reward ' + s.contract.reward + ' marks</span><span>' +
                daysLeft + ' days left</span></div>';
            if (s.city === s.contract.city) {
                contractButtonEl.textContent = 'Deliver Cargo';
                contractButtonEl.dataset.action = 'deliver';
            } else {
                contractButtonEl.textContent = 'Set Sail for ' + cityName(s.contract.city);
                contractButtonEl.dataset.action = 'sail:' + s.contract.city;
            }
            contractButtonEl.disabled = false;
            return;
        }
        var offer = CONTRACT_OFFERS[s.contractStage % CONTRACT_OFFERS.length];
        contractStatusEl.textContent = 'Open';
        contractBodyEl.innerHTML =
            'Deliver <strong>' + offer.qty + ' ' + offer.good + '</strong> to <strong>' +
            cityName(offer.city) + '</strong>. Reward: <span class="contract-reward">' + offer.reward + ' marks</span>.' +
            '<div class="contract-meta"><span>Deadline ' + offer.days + ' days</span><span>Guild notice</span></div>';
        contractButtonEl.textContent = 'Sign Contract';
        contractButtonEl.disabled = false;
        contractButtonEl.dataset.action = 'accept';
    }

    contractButtonEl.addEventListener('click', function () {
        var action = contractButtonEl.dataset.action;
        if (!action) return;
        if (action.indexOf('sail:') === 0) {
            if (shipAnim.active) {
                showToast('The Silver Gull is still at sea');
                return;
            }
            sendAction('sail ' + action.slice(5), 'sail');
        } else {
            sendAction(action, action);
        }
    });

    actionWaitEl.addEventListener('click', function () { sendAction('wait', 'wait'); });
    actionRumorEl.addEventListener('click', function () { sendAction('rumor', 'rumor'); });
    actionClaimEl.addEventListener('click', function () { sendAction('retire', 'retire'); });
    rulesButtonEl.addEventListener('click', function () { showRulesModal(); });
    modalButtonEl.addEventListener('click', function () {
        if (modalMode === 'rules') {
            modalEl.classList.add('hidden');
        } else {
            window.location.reload();
        }
    });

    // ---------- 3D World ----------
    var scene, camera, renderer, oceanMesh, oceanGeometry, oceanUniforms, shipGroup, rainPoints, sunLight, ambientLight, hemiLight;
    var perfState = { frames: 0, acc: 0, warmup: 0, ratio: 1, baseRatio: 1 };
    var islandGroups = {};
    var cityLabels = {};
    var currentHighlight = null;
    var clockStart = performance.now();
    var weatherState = 'fair';
    var shipAnim = { active: false, from: null, to: null, ctrl: null, start: 0, duration: 2400, toId: null };
    var cam = {
        theta: -0.34, phi: 1.22, radius: 24,
        targetTheta: -0.34, targetPhi: 1.22, targetRadius: 24,
        dragging: false, lastX: 0, lastY: 0, userInteracted: false
    };
    var OCEAN_PALETTES = {
        fair: { deep: 0x0b4e60, shallow: 0x2e8e90, haze: 0xe9ba84, density: 0.014 },
        overcast: { deep: 0x1f4a58, shallow: 0x5a8588, haze: 0xb9c6bb, density: 0.017 },
        rain: { deep: 0x183c49, shallow: 0x487077, haze: 0x8fa3a2, density: 0.021 },
        storm: { deep: 0x102f3c, shallow: 0x335761, haze: 0x50656e, density: 0.026 }
    };
    var OCEAN_GLSL = {
        vertex: [
            'varying vec3 vWorldPos;',
            'void main() {',
            '  vec4 wp = modelMatrix * vec4(position, 1.0);',
            '  vWorldPos = wp.xyz;',
            '  gl_Position = projectionMatrix * viewMatrix * wp;',
            '}'
        ].join('\n'),
        fragment: [
            'uniform float uDensity;',
            'uniform vec3 uDeep;',
            'uniform vec3 uShallow;',
            'uniform vec3 uHaze;',
            'varying vec3 vWorldPos;',
            'void main() {',
            '  vec3 viewVec = cameraPosition - vWorldPos;',
            '  float dist = length(viewVec);',
            '  vec3 viewDir = viewVec / max(dist, 0.001);',
            '  float graze = 1.0 - clamp(viewDir.y, 0.0, 1.0);',
            '  float depthMix = clamp(0.24 + graze * 0.56 + smoothstep(10.0, 42.0, dist) * 0.12, 0.0, 1.0);',
            '  vec3 col = mix(uDeep, uShallow, depthMix);',
            '  float f = clamp(dist * uDensity * 0.8, 0.0, 1.0);',
            '  col = mix(col, uHaze, f * f);',
            '  gl_FragColor = vec4(col, 1.0);',
            '}'
        ].join('\n')
    };

    function makeSailTexture() {
        var canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        var ctx = canvas.getContext('2d');
        var grad = ctx.createLinearGradient(0, 0, 128, 128);
        grad.addColorStop(0, '#fff6e0');
        grad.addColorStop(1, '#dcc9a2');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        ctx.strokeStyle = '#a5422e';
        ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(128, 64); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.stroke();
        ctx.strokeStyle = 'rgba(70, 46, 22, 0.35)';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, 124, 124);
        return canvas;
    }

    function irregularPoint(a, radius, seed, aspect, rot) {
        var wob = 1 + 0.135 * Math.sin(a * 2 + seed) + 0.08 * Math.cos(a * 3 + seed * 1.7) +
            0.045 * Math.sin(a * 5 + seed * 0.6) + 0.022 * Math.cos(a * 7 + seed * 2.1);
        var r = radius * wob;
        var x = Math.cos(a) * r * aspect;
        var y = Math.sin(a) * r / Math.sqrt(aspect);
        var c = Math.cos(rot || 0), s = Math.sin(rot || 0);
        return { x: x * c - y * s, y: x * s + y * c };
    }

    function traceIrregular(path, radius, seed, aspect, rot, pts) {
        for (var i = 0; i < pts; i++) {
            var a = i / pts * Math.PI * 2;
            var p = irregularPoint(a, radius, seed, aspect || 1, rot || 0);
            if (i === 0) path.moveTo(p.x, p.y); else path.lineTo(p.x, p.y);
        }
        path.closePath();
    }

    function irregularShape(radius, seed, aspect, rot, pts) {
        var shape = new THREE.Shape();
        traceIrregular(shape, radius, seed, aspect, rot, pts || 30);
        return shape;
    }

    function irregularRingShape(innerRadius, outerRadius, seed, aspect, rot, pts) {
        var shape = irregularShape(outerRadius, seed, aspect, rot, pts || 30);
        var hole = new THREE.Path();
        // Holes run opposite to the outer contour.
        for (var i = pts - 1; i >= 0; i--) {
            var a = i / pts * Math.PI * 2;
            var p = irregularPoint(a, innerRadius, seed, aspect || 1, rot || 0);
            if (i === pts - 1) hole.moveTo(p.x, p.y); else hole.lineTo(p.x, p.y);
        }
        hole.closePath();
        shape.holes.push(hole);
        return shape;
    }

    function addHouse(parent, x, z, w, h, d, wallColor, roofColor) {
        var body = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 })
        );
        body.position.set(x, 0.47 + h / 2, z);
        body.castShadow = true;
        body.receiveShadow = true;
        parent.add(body);

        var roof = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(w, d) * 0.82, h * 0.72, 4),
            new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.8 })
        );
        roof.position.set(x, 0.47 + h + h * 0.3, z);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        parent.add(roof);
    }

    function addTree(parent, x, z, scale, autumn) {
        var trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035 * scale, 0.05 * scale, 0.32 * scale, 5),
            new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.92 })
        );
        trunk.position.set(x, 0.5 + 0.16 * scale, z);
        trunk.castShadow = true;
        parent.add(trunk);
        var crownMat = new THREE.MeshStandardMaterial({
            color: autumn ? 0xb77938 : 0x356d46,
            roughness: 0.88
        });
        var crown = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.48 * scale, 6), crownMat);
        crown.position.set(x, 0.5 + 0.48 * scale, z);
        crown.castShadow = true;
        parent.add(crown);
        if (scale > 0.85) {
            var crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.12 * scale, 0.36 * scale, 6), crownMat);
            crown2.position.set(x, 0.5 + 0.72 * scale, z);
            crown2.castShadow = true;
            parent.add(crown2);
        }
    }

    function createIsland(def) {
        var group = new THREE.Group();
        group.position.set(def.x, 0, def.z);

        var R = def.radius, aspect = def.aspect || 1, rot = def.rot || 0, seed = def.seed;

        // shallow turquoise shoal fading into the deep sea
        var shoalGeo = new THREE.ShapeGeometry(irregularRingShape(R * 1.1, R * 1.62, seed + 0.4, aspect, rot, 30), 4);
        shoalGeo.rotateX(-Math.PI / 2);
        var shoal = new THREE.Mesh(shoalGeo, new THREE.MeshBasicMaterial({
            color: 0x74c8bd, transparent: true, opacity: 0.2, depthWrite: false
        }));
        shoal.position.y = 0.1;
        group.add(shoal);

        // sandy beach base
        var sandGeo = new THREE.ExtrudeGeometry(irregularShape(R, seed, aspect, rot, 30), {
            depth: 0.17,
            bevelEnabled: true,
            bevelSize: 0.075,
            bevelThickness: 0.075,
            bevelSegments: 2,
            curveSegments: 3
        });
        sandGeo.rotateX(-Math.PI / 2);
        var sand = new THREE.Mesh(sandGeo, new THREE.MeshStandardMaterial({ color: 0xbf9b64, roughness: 0.94 }));
        sand.position.y = 0.04;
        sand.castShadow = true;
        sand.receiveShadow = true;
        group.add(sand);

        // grassy top
        var grassShape = irregularShape(R * 0.8, seed + 1.2, aspect, rot, 30);
        var grassGeo = new THREE.ExtrudeGeometry(grassShape, {
            depth: 0.25,
            bevelEnabled: true,
            bevelSize: 0.07,
            bevelThickness: 0.07,
            bevelSegments: 2,
            curveSegments: 3
        });
        grassGeo.rotateX(-Math.PI / 2);
        var grass = new THREE.Mesh(grassGeo, new THREE.MeshStandardMaterial({ color: def.grass, roughness: 0.94 }));
        grass.position.y = 0.2;
        grass.castShadow = true;
        grass.receiveShadow = true;
        group.add(grass);

        // shoreline rocks
        var rockMat = new THREE.MeshStandardMaterial({ color: 0x736f66, roughness: 0.96 });
        for (var r = 0; r < 9; r++) {
            var ra = seed * 1.3 + r * 0.73;
            var rp = irregularPoint(ra, R * (0.98 + 0.07 * Math.sin(r * 2.3 + seed)), aspect, rot);
            var rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.085 + (r % 3) * 0.03, 0),
                rockMat
            );
            rock.position.set(rp.x, 0.14 + (r % 2) * 0.035, rp.y);
            rock.scale.set(1.1 + (r % 2) * 0.35, 0.72 + (r % 3) * 0.12, 0.9);
            rock.rotation.set(r * 0.4, r * 0.8, r * 0.2);
            rock.castShadow = true;
            group.add(rock);
        }

        // miniature town clinging to the harbor side
        addHouse(group, -0.22, 0.1, 0.28, 0.36 + (R > 1.45 ? 0.06 : 0), 0.26, def.wall, def.roof);
        addHouse(group, 0.12, -0.22, 0.32, 0.44, 0.28, def.wall, def.roof);
        addHouse(group, 0.34, 0.17, 0.24, 0.3, 0.22, 0xece0c0, def.roof);
        addHouse(group, -0.05, 0.38, 0.22, 0.28, 0.2, 0xd8c59c, def.roof);
        addHouse(group, -0.4, 0.34, 0.2, 0.24, 0.19, 0xd4bf92, def.roof);

        // tower / church spire
        var tower = new THREE.Mesh(
            new THREE.CylinderGeometry(0.095, 0.13, 0.78, 6),
            new THREE.MeshStandardMaterial({ color: 0xd0bf9a, roughness: 0.88 })
        );
        tower.position.set(-0.42, 0.88, -0.2);
        tower.castShadow = true;
        group.add(tower);
        var spire = new THREE.Mesh(
            new THREE.ConeGeometry(0.155, 0.44, 6),
            new THREE.MeshStandardMaterial({ color: def.roof, roughness: 0.78 })
        );
        spire.position.set(-0.42, 1.49, -0.2);
        spire.castShadow = true;
        group.add(spire);

        // warm glowing windows
        var winMat = new THREE.MeshBasicMaterial({ color: 0xffd17a });
        var win1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.01), winMat);
        win1.position.set(0.12, 0.76, -0.07);
        group.add(win1);
        var win2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.01), winMat);
        win2.position.set(-0.22, 0.65, 0.24);
        group.add(win2);
        var towerWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.01), winMat);
        towerWin.position.set(-0.42, 1.04, 0.005);
        group.add(towerWin);

        // dock reaching toward ship berth
        var dock = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.055, 0.9),
            new THREE.MeshStandardMaterial({ color: 0x5b3b22, roughness: 0.9 })
        );
        dock.position.set(R * 0.44, 0.13, R * 0.44);
        dock.rotation.y = -Math.PI / 4;
        dock.castShadow = true;
        group.add(dock);
        var dockPost = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.025, 0.34, 5),
            new THREE.MeshStandardMaterial({ color: 0x3d2716, roughness: 0.9 })
        );
        dockPost.position.set(R * 0.68, 0.28, R * 0.68);
        group.add(dockPost);
        var dockLamp = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffe0a0 })
        );
        dockLamp.position.set(R * 0.68, 0.48, R * 0.68);
        group.add(dockLamp);

        // trees
        var treeSpots = [
            [-0.62, 0.38, 0.95, true],
            [0.6, -0.34, 0.9, false],
            [-0.52, -0.52, 0.8, false],
            [0.52, 0.62, 0.82, true],
            [0.05, -0.7, 0.78, false],
            [0.68, 0.06, 0.72, false],
            [-0.12, -0.64, 0.7, true]
        ];
        treeSpots.forEach(function (t, idx) {
            var tx = t[0] * R * 0.74;
            var tz = t[1] * R * 0.74;
            addTree(group, tx, tz, t[2] * (0.9 + 0.1 * Math.sin(seed + idx)), t[3]);
        });

        // surf following the island's own outline
        var foamGeo = new THREE.ShapeGeometry(irregularRingShape(R * 1.01, R * 1.17, seed, aspect, rot, 30), 4);
        foamGeo.rotateX(-Math.PI / 2);
        var foam = new THREE.Mesh(foamGeo, new THREE.MeshBasicMaterial({
            color: 0xe2f8f0, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false
        }));
        foam.position.y = 0.115;
        group.add(foam);
        group.userData.foam = foam;

        return group;
    }

    function createIslet(x, z, scale, seed) {
        var group = new THREE.Group();
        group.position.set(x, 0, z);
        var aspect = 1.25 + 0.25 * Math.sin(seed);
        var rot = seed * 0.7;
        var shoalGeo = new THREE.ShapeGeometry(irregularRingShape(scale * 1.08, scale * 1.55, seed, aspect, rot, 20), 3);
        shoalGeo.rotateX(-Math.PI / 2);
        var shoal = new THREE.Mesh(shoalGeo, new THREE.MeshBasicMaterial({ color: 0x74c8bd, transparent: true, opacity: 0.16, depthWrite: false }));
        shoal.position.y = 0.09;
        group.add(shoal);
        var sandGeo = new THREE.ExtrudeGeometry(irregularShape(scale, seed, aspect, rot, 20), {
            depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 2
        });
        sandGeo.rotateX(-Math.PI / 2);
        var sand = new THREE.Mesh(sandGeo, new THREE.MeshStandardMaterial({ color: 0x927d5d, roughness: 0.96 }));
        sand.position.y = 0.04;
        sand.castShadow = true;
        group.add(sand);
        var grassGeo = new THREE.ExtrudeGeometry(irregularShape(scale * 0.72, seed + 1.1, aspect, rot, 20), {
            depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 2
        });
        grassGeo.rotateX(-Math.PI / 2);
        var grass = new THREE.Mesh(grassGeo, new THREE.MeshStandardMaterial({ color: 0x4f6c48, roughness: 0.95 }));
        grass.position.y = 0.2;
        grass.castShadow = true;
        group.add(grass);
        for (var i = 0; i < 3; i++) {
            var a = seed + i * 2.1;
            var rad = scale * (0.38 + 0.12 * Math.sin(i + seed));
            addTree(group, Math.cos(a) * rad, Math.sin(a) * rad, 0.62 + 0.16 * Math.sin(i * 1.7 + seed), i === 1);
        }
        var rockMat = new THREE.MeshStandardMaterial({ color: 0x66645f, roughness: 0.97 });
        for (var r = 0; r < 3; r++) {
            var rp = irregularPoint(seed + r * 1.7, scale * 0.92, aspect, rot);
            var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(scale * (0.13 + r * 0.025), 0), rockMat);
            rock.position.set(rp.x, 0.14, rp.y);
            rock.scale.y = 0.8 + (r % 2) * 0.4;
            rock.castShadow = true;
            group.add(rock);
        }
        return group;
    }

    function createShip() {
        var g = new THREE.Group();
        var wood = new THREE.MeshStandardMaterial({ color: 0x5a351d, roughness: 0.82 });
        var woodDark = new THREE.MeshStandardMaterial({ color: 0x352011, roughness: 0.9 });

        var hull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 1.02), wood);
        hull.position.y = 0.12;
        hull.castShadow = true;
        g.add(hull);

        var bow = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 4), wood);
        bow.rotation.x = Math.PI / 2;
        bow.position.set(0, 0.12, 0.76);
        bow.castShadow = true;
        g.add(bow);

        var stern = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.17), woodDark);
        stern.position.set(0, 0.2, -0.51);
        g.add(stern);

        var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, 1.35, 6), woodDark);
        mast.position.set(0, 0.86, -0.08);
        g.add(mast);

        var sailTex = new THREE.CanvasTexture(makeSailTexture());
        var sail = new THREE.Mesh(
            new THREE.PlaneGeometry(0.82, 0.84),
            new THREE.MeshStandardMaterial({ map: sailTex, side: THREE.DoubleSide, roughness: 0.8 })
        );
        sail.position.set(0, 0.98, 0.02);
        sail.castShadow = true;
        g.add(sail);

        var flag = new THREE.Mesh(
            new THREE.PlaneGeometry(0.28, 0.13),
            new THREE.MeshBasicMaterial({ color: 0xa5422e, side: THREE.DoubleSide })
        );
        flag.position.set(0.15, 1.55, -0.08);
        g.add(flag);

        var lantern = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffd88c })
        );
        lantern.position.set(0, 0.27, -0.58);
        g.add(lantern);

        return g;
    }

    function initScene() {
        if (typeof THREE === 'undefined') return;
        scene = new THREE.Scene();
        var cssFog = 0xe7ba85;
        scene.fog = new THREE.FogExp2(cssFog, 0.02);

        var width = stageEl.clientWidth || 800;
        var height = stageEl.clientHeight || 520;
        camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 180);

        var dpr = window.devicePixelRatio || 1;
        var startRatio = Math.min(dpr, 1.5);
        perfState.baseRatio = startRatio;
        perfState.ratio = startRatio;
        perfState.frames = 0;
        perfState.acc = 0;
        perfState.warmup = 0;
        renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.5, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(startRatio);
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        // The islands and sun never move: render the shadow map once, not every frame.
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;
        var sceneEl = document.getElementById('scene');
        sceneEl.appendChild(renderer.domElement);

        hemiLight = new THREE.HemisphereLight(0xffe3b4, 0x1f4e52, 0.46);
        scene.add(hemiLight);
        ambientLight = new THREE.AmbientLight(0xffd2a0, 0.2);
        scene.add(ambientLight);

        sunLight = new THREE.DirectionalLight(0xffd9a0, 0.95);
        sunLight.position.set(-9, 15, 8);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.left = -11;
        sunLight.shadow.camera.right = 11;
        sunLight.shadow.camera.top = 11;
        sunLight.shadow.camera.bottom = -11;
        sunLight.shadow.camera.near = 1;
        sunLight.shadow.camera.far = 45;
        scene.add(sunLight);

        var fillLight = new THREE.DirectionalLight(0x9ccdd0, 0.32);
        fillLight.position.set(8, 5, -9);
        scene.add(fillLight);

        // calm, static ocean surface (no animated wave/cloud layer)
        oceanGeometry = new THREE.PlaneGeometry(200, 200, 1, 1);
        var fairPal = OCEAN_PALETTES.fair;
        oceanUniforms = {
            uDensity: { value: fairPal.density },
            uDeep: { value: new THREE.Color(fairPal.deep) },
            uShallow: { value: new THREE.Color(fairPal.shallow) },
            uHaze: { value: new THREE.Color(fairPal.haze) }
        };
        var oceanMat = new THREE.ShaderMaterial({
            uniforms: oceanUniforms,
            vertexShader: OCEAN_GLSL.vertex,
            fragmentShader: OCEAN_GLSL.fragment
        });
        oceanMesh = new THREE.Mesh(oceanGeometry, oceanMat);
        oceanMesh.rotation.x = -Math.PI / 2;
        oceanMesh.position.y = 0;
        oceanMesh.frustumCulled = false;
        scene.add(oceanMesh);

        // islands
        Object.keys(CITIES).forEach(function (id) {
            var model = createIsland(CITIES[id]);
            scene.add(model);
            islandGroups[id] = model;
        });

        // distant skerries and islets give the sea depth
        [
            [-8.3, -4.6, 0.8, 2.1],
            [8.6, -6.2, 0.95, 4.4],
            [1.2, -9.4, 0.7, 1.3],
            [7.4, -10.2, 0.66, 5.9],
            [-1.8, -12.5, 0.55, 7.1]
        ].forEach(function (p) {
            scene.add(createIslet(p[0], p[1], p[2], p[3]));
        });

        shipGroup = createShip();
        shipGroup.scale.set(0.96, 0.96, 0.96);
        shipGroup.visible = false;
        scene.add(shipGroup);

        // rain particles
        var rainCount = 360;
        var rainPositions = new Float32Array(rainCount * 3);
        for (var r = 0; r < rainCount; r++) {
            rainPositions[r * 3] = (Math.random() - 0.5) * 32;
            rainPositions[r * 3 + 1] = 1 + Math.random() * 12;
            rainPositions[r * 3 + 2] = (Math.random() - 0.5) * 28;
        }
        var rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
        rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({
            color: 0xc3e2ea,
            size: 0.055,
            transparent: true,
            opacity: 0.52,
            depthWrite: false
        }));
        rainPoints.visible = false;
        scene.add(rainPoints);

        // city label signposts
        var labelsEl = document.getElementById('city-labels');
        Object.keys(CITIES).forEach(function (id) {
            var lab = document.createElement('div');
            lab.className = 'city-label';
            lab.dataset.city = id;
            lab.textContent = CITIES[id].name;
            lab.addEventListener('click', function (ev) {
                ev.stopPropagation();
                if (!state) return;
                if (state.city === id) {
                    showToast('You are already in ' + CITIES[id].name);
                } else if (shipAnim.active) {
                    showToast('The Silver Gull is still at sea');
                } else {
                    sendAction('sail ' + id, 'sail');
                }
            });
            labelsEl.appendChild(lab);
            cityLabels[id] = lab;
        });

        bindCameraControls();
        setWeather('fair');
        cam.radius = computeFitRadius();
        cam.targetRadius = cam.radius;
        updateCamera(0);
        animateScene();
    }

    function computeFitRadius() {
        if (!camera) return 20;
        var width = stageEl.clientWidth || 640;
        var height = stageEl.clientHeight || 700;
        var aspect = width / height;
        var tan = Math.tan(camera.fov * Math.PI / 360);
        var halfWidth = 6.15;
        var distW = halfWidth / (tan * Math.max(0.55, aspect));
        var distD = 4.35 / (tan * 0.86);
        return Math.max(19.6, Math.min(29, Math.max(distW, distD)));
    }

    function bindCameraControls() {
        if (!renderer || !renderer.domElement) return;
        var el = renderer.domElement;
        el.addEventListener('pointerdown', function (e) {
            cam.dragging = true;
            cam.userInteracted = true;
            cam.lastX = e.clientX;
            cam.lastY = e.clientY;
            if (el.setPointerCapture) {
                try { el.setPointerCapture(e.pointerId); } catch (err) { }
            }
        });
        el.addEventListener('pointermove', function (e) {
            if (!cam.dragging) return;
            var dx = e.clientX - cam.lastX;
            var dy = e.clientY - cam.lastY;
            cam.lastX = e.clientX;
            cam.lastY = e.clientY;
            cam.targetTheta -= dx * 0.006;
            cam.targetPhi = Math.max(0.62, Math.min(1.34, cam.targetPhi + dy * 0.004));
        });
        function endDrag(e) {
            cam.dragging = false;
            if (el.releasePointerCapture && e && e.pointerId !== undefined) {
                try { el.releasePointerCapture(e.pointerId); } catch (err) { }
            }
        }
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
        el.addEventListener('wheel', function (e) {
            e.preventDefault();
            cam.userInteracted = true;
            cam.targetRadius = Math.max(11, Math.min(34, cam.targetRadius + e.deltaY * 0.012));
        }, { passive: false });
    }

    function updateCamera(dt) {
        if (!camera) return;
        cam.theta += (cam.targetTheta - cam.theta) * Math.min(1, dt * 7);
        cam.phi += (cam.targetPhi - cam.phi) * Math.min(1, dt * 7);
        cam.radius += (cam.targetRadius - cam.radius) * Math.min(1, dt * 7);
        var cx = Math.sin(cam.theta) * Math.sin(cam.phi) * cam.radius;
        var cy = Math.cos(cam.phi) * cam.radius;
        var cz = Math.cos(cam.theta) * Math.sin(cam.phi) * cam.radius;
        camera.position.set(cx, cy + 0.8, cz);
        camera.lookAt(0, 0.35, 0);
    }

    function updateCityLabels() {
        if (!camera || !renderer) return;
        var width = renderer.domElement.clientWidth;
        var height = renderer.domElement.clientHeight;
        var worldPos = new THREE.Vector3();
        Object.keys(CITIES).forEach(function (id) {
            var obj = islandGroups[id];
            var lab = cityLabels[id];
            if (!obj || !lab) return;
            obj.getWorldPosition(worldPos);
            worldPos.y += 0.72;
            worldPos.project(camera);
            if (worldPos.z > 1 || worldPos.z < -1) {
                lab.style.display = 'none';
                return;
            }
            lab.style.display = '';
            lab.style.left = ((worldPos.x * 0.5 + 0.5) * width) + 'px';
            lab.style.top = ((-worldPos.y * 0.5 + 0.5) * height - 16) + 'px';
        });
    }

    function setCityHighlight(id) {
        if (currentHighlight && islandGroups[currentHighlight]) {
            var prev = islandGroups[currentHighlight];
            if (prev.userData.foam) prev.userData.foam.material.opacity = 0.24;
        }
        currentHighlight = id;
        if (islandGroups[id] && islandGroups[id].userData.foam) {
            islandGroups[id].userData.foam.material.opacity = 0.58;
        }
        Object.keys(cityLabels).forEach(function (cid) {
            cityLabels[cid].classList.toggle('current', cid === id);
        });
    }

    function shipDockPosition(cityId) {
        var def = CITIES[cityId] || CITIES.aldenmark;
        return { x: def.x + def.radius * 0.9, z: def.z + def.radius * 0.9 };
    }

    function refreshShadows() {
        if (renderer && renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
    }

    function placeShipInstant(cityId) {
        if (!shipGroup) return;
        var p = shipDockPosition(cityId);
        shipGroup.visible = true;
        shipGroup.position.set(p.x, 0.22, p.z);
        shipGroup.rotation.y = 2.1;
        shipAnim.active = false;
        lastCityForShip = cityId;
        refreshShadows();
    }

    function startShipVoyage(fromId, toId) {
        if (!shipGroup) return;
        if (!fromId || !toId || fromId === toId || !CITIES[fromId] || !CITIES[toId]) {
            if (toId) placeShipInstant(toId);
            return;
        }
        var from = shipDockPosition(fromId);
        var to = shipDockPosition(toId);
        var dx = to.x - from.x, dz = to.z - from.z;
        shipAnim.active = true;
        shipAnim.from = from;
        shipAnim.to = to;
        shipAnim.toId = toId;
        shipAnim.ctrl = {
            x: (from.x + to.x) / 2 - dz * 0.2,
            z: (from.z + to.z) / 2 + dx * 0.2
        };
        shipAnim.start = performance.now();
        shipAnim.duration = 2200 + Math.min(1700, Math.hypot(dx, dz) * 170);
        shipGroup.visible = true;
        refreshShadows();
    }

    function updateShip(time) {
        if (!shipGroup || !shipGroup.visible) return;
        var bob = Math.sin(time * 2.1) * 0.04;
        if (shipAnim.active) {
            var t = (performance.now() - shipAnim.start) / shipAnim.duration;
            if (t >= 1) {
                t = 1;
                shipAnim.active = false;
                var end = shipAnim.to;
                shipGroup.position.set(end.x, 0.22 + bob, end.z);
                lastCityForShip = shipAnim.toId;
                refreshShadows();
            } else {
                var u = t * t * (3 - 2 * t);
                var inv = 1 - u;
                var x = inv * inv * shipAnim.from.x + 2 * inv * u * shipAnim.ctrl.x + u * u * shipAnim.to.x;
                var z = inv * inv * shipAnim.from.z + 2 * inv * u * shipAnim.ctrl.z + u * u * shipAnim.to.z;
                var tx = 2 * inv * (shipAnim.ctrl.x - shipAnim.from.x) + 2 * u * (shipAnim.to.x - shipAnim.ctrl.x);
                var tz = 2 * inv * (shipAnim.ctrl.z - shipAnim.from.z) + 2 * u * (shipAnim.to.z - shipAnim.ctrl.z);
                shipGroup.position.set(x, 0.22 + bob + Math.sin(Math.PI * t) * 0.14, z);
                shipGroup.rotation.y = Math.atan2(tx, tz);
            }
        } else {
            shipGroup.position.y = 0.22 + bob;
            shipGroup.rotation.z = Math.sin(time * 2.2) * 0.045;
            shipGroup.rotation.x = Math.sin(time * 1.7 + 0.8) * 0.025;
        }
    }

    function setWeather(weather) {
        weatherState = weather || 'fair';
        if (stageEl) stageEl.dataset.weather = weatherState;
        if (!scene || !oceanUniforms || !sunLight) return;
        var pal = OCEAN_PALETTES[weatherState] || OCEAN_PALETTES.fair;
        oceanUniforms.uDeep.value.setHex(pal.deep);
        oceanUniforms.uShallow.value.setHex(pal.shallow);
        oceanUniforms.uHaze.value.setHex(pal.haze);
        oceanUniforms.uDensity.value = pal.density;
        scene.fog.color.setHex(pal.haze);
        scene.fog.density = pal.density;
        if (weatherState === 'storm') {
            hemiLight.intensity = 0.34;
            ambientLight.intensity = 0.16;
            sunLight.intensity = 0.5;
            sunLight.color.setHex(0xaec3c8);
            rainPoints.visible = true;
            rainPoints.material.opacity = 0.66;
        } else if (weatherState === 'rain') {
            hemiLight.intensity = 0.4;
            ambientLight.intensity = 0.2;
            sunLight.intensity = 0.64;
            sunLight.color.setHex(0xc9d6d2);
            rainPoints.visible = true;
            rainPoints.material.opacity = 0.5;
        } else if (weatherState === 'overcast') {
            hemiLight.intensity = 0.46;
            ambientLight.intensity = 0.22;
            sunLight.intensity = 0.78;
            sunLight.color.setHex(0xe3dcc5);
            rainPoints.visible = false;
        } else {
            hemiLight.intensity = 0.52;
            ambientLight.intensity = 0.22;
            sunLight.intensity = 1.08;
            sunLight.color.setHex(0xffd7a0);
            rainPoints.visible = false;
        }
    }

    function animateScene() {
        if (!renderer) return;
        var now = performance.now();
        var time = (now - clockStart) / 1000;
        var rawDt = (now - (animateScene.lastRaw || now)) / 1000;
        animateScene.lastRaw = now;
        var dt = Math.min(0.05, rawDt);
        animateScene.last = now;

        // Adaptive resolution: if high-DPI rendering stays slow, step the pixel
        // ratio down toward 1.0 so weaker GPUs stay smooth.
        if (perfState.baseRatio > 1 && rawDt < 0.25) {
            perfState.warmup += rawDt;
            if (perfState.warmup > 1.5) {
                perfState.frames++;
                perfState.acc += rawDt;
                if (perfState.frames >= 48) {
                    var avg = perfState.acc / perfState.frames;
                    perfState.frames = 0;
                    perfState.acc = 0;
                    if (avg > 0.031 && perfState.ratio > 1.0) {
                        perfState.ratio = Math.max(1.0, perfState.ratio - 0.25);
                        renderer.setPixelRatio(perfState.ratio);
                        renderer.setSize(stageEl.clientWidth || 800, stageEl.clientHeight || 520);
                    }
                }
            }
        }

        if (rainPoints && rainPoints.visible) {
            var rp = rainPoints.geometry.attributes.position;
            var fall = weatherState === 'storm' ? 0.24 : 0.15;
            for (var r = 0; r < rp.count; r++) {
                var ry = rp.getY(r) - fall;
                if (ry < 0) {
                    ry = 13;
                    rp.setX(r, (Math.random() - 0.5) * 32);
                    rp.setZ(r, (Math.random() - 0.5) * 28);
                }
                rp.setY(r, ry);
            }
            rp.needsUpdate = true;
        }

        Object.keys(islandGroups).forEach(function (id) {
            var g = islandGroups[id];
            if (g.userData.foam) {
                var s = 1 + Math.sin(time * 1.15 + CITIES[id].seed) * 0.025;
                g.userData.foam.scale.set(s, s, 1);
            }
        });

        if (!cam.userInteracted) {
            cam.targetTheta += dt * 0.022;
        }
        updateCamera(dt);
        updateShip(time);
        updateCityLabels();
        renderer.render(scene, camera);
        requestAnimationFrame(animateScene);
    }

    // ---------- State & events ----------
    function parseState(line) {
        var t = line.split(/\s+/);
        if (t.length < 47) return null;
        function n(i) { return parseInt(t[i], 10) || 0; }
        var s = {
            cash: n(0),
            day: n(1),
            city: t[2],
            load: n(3),
            capacity: n(4),
            ended: n(5) === 1,
            won: n(6) === 1,
            weather: t[7],
            contract: {
                active: n(8) === 1,
                stage: n(9),
                good: t[10],
                city: t[11],
                qty: n(12),
                reward: n(13),
                deadline: n(14)
            },
            contractStage: n(9),
            goal: n(15),
            maxDays: n(16),
            prices: {},
            cargo: {}
        };
        var idx = 17;
        CITY_ORDER.forEach(function (city) {
            s.prices[city] = {};
            GOODS.forEach(function (good) {
                s.prices[city][good] = n(idx++);
            });
        });
        GOODS.forEach(function (good) {
            s.cargo[good] = n(idx++);
        });
        return s;
    }

    function priceDelta(good) {
        if (!previousState || !previousState.prices || !state || previousState.city !== state.city) return 0;
        var oldP = previousState.prices[state.city] && previousState.prices[state.city][good];
        var newP = state.prices[state.city] && state.prices[state.city][good];
        if (oldP === undefined || newP === undefined) return 0;
        return newP - oldP;
    }

    function renderState(nextState) {
        previousState = state;
        state = nextState;

        statDayEl.textContent = state.day + ' / ' + state.maxDays;
        statWeatherEl.textContent = state.weather;
        statCashEl.textContent = state.cash;
        statGoalEl.textContent = state.cash + ' / ' + state.goal;
        goalFillEl.style.width = Math.min(100, Math.max(0, state.cash / state.goal * 100)) + '%';

        marketCityEl.textContent = cityName(state.city);
        portCaptionEl.textContent = cityName(state.city).toUpperCase();
        if (portNoteEl) portNoteEl.textContent = CITIES[state.city] ? CITIES[state.city].description : '';
        if (portSpecialtyEl) portSpecialtyEl.textContent = CITY_SPECIALTY[state.city] || '';
        portSubtitleEl.textContent = CITIES[state.city] ? CITIES[state.city].subtitle : 'Hanseatic Port';

        GOODS.forEach(function (good) {
            var r = marketRows[good];
            if (!r) return;
            var price = state.prices[state.city] ? state.prices[state.city][good] : 0;
            r.price.textContent = price;
            var d = priceDelta(good);
            r.trend.textContent = d > 0 ? '\u25b2' : (d < 0 ? '\u25bc' : '\u2022');
            r.trend.className = 'price-trend' + (d > 0 ? ' up' : (d < 0 ? ' down' : ''));
            r.owned.textContent = 'x' + (state.cargo[good] || 0);
            r.sell.disabled = state.ended || state.won;
            r.buy.disabled = state.ended || state.won;
        });

        Object.keys(harborButtons).forEach(function (cid) {
            var btn = harborButtons[cid];
            var small = btn.querySelector('small');
            if (cid === state.city) {
                btn.classList.add('current');
                btn.disabled = true;
                small.textContent = 'here';
            } else {
                btn.classList.remove('current');
                btn.disabled = state.ended || state.won;
                var days = (TRAVEL_DAYS[state.city] && TRAVEL_DAYS[state.city][cid]) || 2;
                small.textContent = days + ' day' + (days > 1 ? 's' : '');
            }
        });

        cargoLoadEl.textContent = state.load + ' / ' + state.capacity;
        cargoFillEl.style.width = Math.min(100, state.capacity > 0 ? state.load / state.capacity * 100 : 0) + '%';
        cargoChipsEl.innerHTML = '';
        var anyCargo = false;
        GOODS.forEach(function (good) {
            var amt = state.cargo[good] || 0;
            if (amt > 0) {
                anyCargo = true;
                var chip = document.createElement('span');
                chip.className = 'cargo-chip';
                chip.dataset.good = good;
                chip.textContent = good + ' x' + amt;
                cargoChipsEl.appendChild(chip);
            }
        });
        if (!anyCargo) {
            var empty = document.createElement('span');
            empty.className = 'cargo-empty';
            empty.textContent = 'The hold is empty.';
            cargoChipsEl.appendChild(empty);
        }

        renderContract(state);
        setWeather(state.weather);
        setCityHighlight(state.city);

        actionWaitEl.disabled = state.ended || state.won;
        actionRumorEl.disabled = state.ended || state.won;
        actionClaimEl.disabled = state.won;

        if (!journalStarted) {
            journalStarted = true;
            appendJournal('Aldenmark · Day 1',
                'The autumn fairs are closing and the Hanseatic council has one seat left. ' +
                'You have 30 days, a small cog called the Silver Gull, and 500 marks in the chest. ' +
                'Grow your fortune to 1,500 marks and claim your place among the merchant lords.\n' +
                'Buy low on one island and sell dear on another. Guild contracts pay well, and the sea never stays still.');
        }

        if (islandGroups && shipGroup) {
            if (!lastCityForShip) {
                lastCityForShip = state.city;
                placeShipInstant(state.city);
            } else if (state.city !== lastCityForShip) {
                if (!(shipAnim.active && shipAnim.toId === state.city)) {
                    startShipVoyage(lastCityForShip, state.city);
                }
                lastCityForShip = state.city;
                var def = CITIES[state.city];
                var arrivalBody = def ? def.description : '';
                if (pendingSailNights > 0) {
                    arrivalBody = 'After ' + pendingSailNights + ' day' + (pendingSailNights > 1 ? 's' : '') +
                        ' at sea, the Silver Gull drops anchor.\n' + arrivalBody;
                    pendingSailNights = 0;
                }
                appendJournal(cityName(state.city) + ' · Day ' + state.day, arrivalBody, 'good');
            }
        }
    }

    function showResultModal(kind, cash, day) {
        modalMode = 'result';
        modalEl.classList.remove('hidden');
        if (kind === 'win') {
            modalTitleEl.textContent = 'Seat Secured';
            modalContentEl.innerHTML = '<p>You lay your ledger before the Hanseatic council. Your name is entered among the merchant lords of the Baltic, and the Silver Gull rides at anchor beneath a golden sky.</p>';
        } else {
            modalTitleEl.textContent = 'The Season Closes';
            modalContentEl.innerHTML = '<p>The autumn fairs have ended. Your ledger is closed; the guild will read your final tally when the spring thaw comes.</p>';
        }
        modalStatsEl.innerHTML =
            '<div><span>Chest</span>' + cash + ' marks</div>' +
            '<div><span>Day</span>' + (day || (state ? state.day : 1)) + '</div>';
        modalButtonEl.textContent = 'Begin a New Season';
    }

    function showRulesModal() {
        modalMode = 'rules';
        modalEl.classList.remove('hidden');
        modalTitleEl.textContent = 'How to Trade';
        modalContentEl.innerHTML =
            '<ul>' +
            '<li><strong>Goal:</strong> grow your chest from 500 to 1,500 marks before day 30 ends, then click <strong>Claim Seat</strong>.</li>' +
            '<li><strong>Market:</strong> choose a trade lot (1, 5, 10 or 25), then use <strong>Buy</strong> or <strong>Sell</strong> on any good. Prices shift each day and at every port.</li>' +
            '<li><strong>Sailing:</strong> click an island on the map or a port button under <strong>Set Sail</strong>. Voyages take 1–3 days and the market moves while you are away.</li>' +
            '<li><strong>Guild Contracts:</strong> sign an open contract, carry the requested goods to the named port, then click <strong>Deliver Cargo</strong> before the deadline.</li>' +
            '<li><strong>Weather:</strong> fair skies and storms are mostly a matter of mood — but every day at sea costs time.</li>' +
            '</ul>';
        modalStatsEl.innerHTML = '';
        modalButtonEl.textContent = 'Close';
    }

    function handleEvent(args) {
        if (!args) return;
        var p = args.split(/\s+/);
        var kind = p[0];
        flushEvents.push(kind);
        if (kind === 'trade') {
            var action = p[1], good = p[2], qty = p[3], cost = p[4];
            if (action === 'buy') {
                showToast('Bought ' + qty + ' ' + good + '  \u2212 ' + cost + ' marks', 'good');
                appendJournal(null, 'Bought ' + qty + ' ' + good + ' for ' + cost + ' marks.', 'good');
            } else {
                showToast('Sold ' + qty + ' ' + good + '  + ' + cost + ' marks', 'good');
                appendJournal(null, 'Sold ' + qty + ' ' + good + ' for ' + cost + ' marks.', 'good');
            }
            pulseEl(statCashEl);
        } else if (kind === 'sail') {
            var dest = p[2], nights = parseInt(p[3], 10) || 2;
            pendingSailNights = nights;
            showToast('Setting sail for ' + cityName(dest) + '  \u00b7  ' + nights + ' day' + (nights > 1 ? 's' : ''));
        } else if (kind === 'wait') {
            showToast('A quiet day passes in port');
            appendJournal(null, 'A day slips by in port while the market shifts.', '');
        } else if (kind === 'contract_accepted') {
            showToast('Guild contract signed in red wax', 'good');
            appendJournal('Guild Contract', 'The clerk seals the contract with red wax. Deliver the cargo before the deadline to claim the reward.', 'good');
            pulseEl(contractCardEl);
        } else if (kind === 'contract_complete') {
            var reward = p[1] || '';
            showToast('Guild contract fulfilled  + ' + reward + ' marks', 'good');
            appendJournal('Guild Contract', 'The guild weighs the cargo, nods, and counts ' + reward + ' marks into your chest. Contract complete!', 'good');
            pulseEl(contractCardEl);
        } else if (kind === 'contract_expired') {
            showToast('A guild contract has expired', 'warn');
            appendJournal('Guild Contract', 'A contract slipped past its deadline and was chalked off the guild slate.', 'warn');
        } else if (kind === 'rumor') {
            // Rumor text is appended from the engine output below.
        } else if (kind === 'season_end') {
            if (p.length > 1) {
                var cash = parseInt(p[1], 10) || (state ? state.cash : 0);
                showResultModal('season', cash, state ? state.day : 1);
            } else {
                showToast('The autumn trading season has closed', 'warn');
                appendJournal('Season End', 'The autumn trading season has closed. Tally your ledger to hear the guild\'s verdict.', 'warn');
            }
        } else if (kind === 'win') {
            var winCash = parseInt(p[1], 10) || (state ? state.cash : 0);
            var winDay = parseInt(p[2], 10) || (state ? state.day : 1);
            showResultModal('win', winCash, winDay);
        }
    }

    // ---------- Engine output ----------
    var pendingOutput = '';
    var flushTimer = null;

    function queueOutput(text) {
        if (!text) return;
        pendingOutput += text;
        if (!flushTimer) {
            flushTimer = setTimeout(function () {
                flushTimer = null;
                flushOutput();
            }, 30);
        }
    }

    function flushOutput() {
        if (flushTimer) {
            clearTimeout(flushTimer);
            flushTimer = null;
        }
        var text = pendingOutput;
        pendingOutput = '';
        if (!text) return;
        if (text.slice(-2) === '> ') text = text.slice(0, -2);
        else if (text.slice(-1) === '>') text = text.slice(0, -1);

        var lines = text.split('\n');
        var visible = [];
        flushEvents = [];
        for (var i = 0; i < lines.length; i++) {
            var raw = lines[i];
            var trimmed = raw.trim();
            // Tags are case-insensitive; normalize spaced/unspaced forms (<# state #>, <#STATE#>) alike.
            trimmed = trimmed.replace(/^<#\s*([A-Za-z_/][A-Za-z0-9_/]*)\s*#>/, function (m, g) { return '<#' + g.toUpperCase() + '#>'; });
            if (trimmed.indexOf('<#STATE#>') === 0) {
                var parsed = parseState(trimmed.slice(9).trim());
                if (parsed) renderState(parsed);
                continue;
            }
            if (trimmed.indexOf('<#EVENT#>') === 0) {
                handleEvent(trimmed.slice(9).trim());
                continue;
            }
            if (trimmed.indexOf('<#PORT#>') === 0) continue;
            if (trimmed.indexOf('<#') !== -1) {
                raw = raw.replace(/<#.*?#>/g, '');
                if (!raw.trim()) continue;
            }
            if (trimmed.indexOf('===') === 0) continue;
            visible.push(raw);
        }

        var visibleText = visible.join('\n').replace(/^\s*\n+/, '').replace(/\n+\s*$/, '').trim();
        if (pendingKind === 'rumor' && visibleText) {
            appendJournal('Harbor Talk', visibleText.replace(/\n+/g, '\n'), '');
        } else if (visibleText && pendingKind) {
            var success = flushEvents.some(function (k) {
                return ['trade', 'sail', 'wait', 'contract_accepted', 'contract_complete', 'contract_expired', 'season_end', 'win', 'rumor'].indexOf(k) !== -1;
            });
            if (!success) {
                var firstLine = visibleText.split('\n').filter(function (l) { return l.trim(); })[0] || visibleText;
                showToast(firstLine.trim(), 'warn');
                appendJournal('Notice', visibleText, 'warn');
            }
        }
        pendingKind = null;
    }

    // ---------- Game host ----------
    var game = null;

    function createStorageAdapter() {
        var gameId = (window.IFGame && window.IFGame.meta && window.IFGame.meta.id) ? window.IFGame.meta.id : 'kontor';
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
        for (var i = sessionStorage.length - 1; i >= 0; i--) {
            var k = sessionStorage.key(i);
            if (k && k.indexOf(prefix) === 0) sessionStorage.removeItem(k);
        }
    }

    function sendAction(command, kind) {
        if (!game) return;
        pendingKind = kind || command.split(/\s+/)[0];
        game.sendInput(command);
        flushOutput();
    }

    function init() {
        buildMarket();
        buildHarbor();
        loadingEl.classList.add('hidden');
        appEl.style.display = '';
        try {
            initScene();
        } catch (err) {
            console.error('3D scene unavailable:', err);
        }
        if (typeof window.IFGame !== 'object' || !window.IFGame || typeof window.IFGame.create !== 'function') {
            appendJournal('Notice', 'Unable to load the Kontor engine (game.js missing).', 'warn');
            return;
        }
        var id = (window.IFGame.meta && window.IFGame.meta.id) ? window.IFGame.meta.id : 'kontor';
        window.IF_GAME_ID = id;
        clearSessionFor(id);
        window.IF_CLEAR_SESSION_STORAGE = clearSessionFor;

        game = window.IFGame.create({
            onOutput: queueOutput,
            onChoices: function () { },
            onClearChoices: function () { },
            storage: createStorageAdapter(),
            stripProtocol: false
        });
        pendingKind = null;
        game.start();
        flushOutput();
        if (state && state.city) {
            setCityHighlight(state.city);
        }
    }

    window.addEventListener('resize', function () {
        if (!renderer || !camera) return;
        var width = stageEl.clientWidth || 800;
        var height = stageEl.clientHeight || 520;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        if (!cam.userInteracted) {
            cam.targetRadius = computeFitRadius();
        }
    });

    init();
})();
