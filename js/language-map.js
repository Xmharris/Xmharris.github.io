/**
 * Multidimensional English Language Map (LLM Embedding Explorer)
 * Interactive 6D -> 3D semantic space visualization showing how Large Language Models
 * organize English words by meaning, direction, and vector arithmetic.
 *
 * Dimensions (6D semantic coordinates, -1 to +1):
 *  [0] Concrete <-> Abstract
 *  [1] Nature/Organic <-> Tech/Constructed
 *  [2] Calm/Soft <-> Intense/Powerful
 *  [3] Negative/Dark <-> Positive/Light
 *  [4] Static/Object <-> Dynamic/Action
 *  [5] Feminine/Royal/Place-ctx <-> Masculine/Human-ctx (used for analogy offsets)
 */

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('#language-map');
    if (!root) return;

    const canvas = root.querySelector('#lang-canvas');
    const tabs = root.querySelectorAll('.studio-tab[data-lang-mode]');

    const exploreControls = root.querySelector('#lang-explore-controls');
    const analogyControls = root.querySelector('#lang-analogy-controls');

    // Explore controls
    const axisSelect = root.querySelector('#lang-axis');
    const clusterSelect = root.querySelector('#lang-cluster');
    const neighborsSlider = root.querySelector('#lang-neighbors');
    const neighborsOut = root.querySelector('#lang-neighbors-out');
    const yawSlider = root.querySelector('#lang-yaw');
    const yawOut = root.querySelector('#lang-yaw-out');

    // Analogy controls
    const presetSelect = root.querySelector('#lang-preset');
    const wordASelect = root.querySelector('#lang-word-a');
    const wordBSelect = root.querySelector('#lang-word-b');
    const wordCSelect = root.querySelector('#lang-word-c');

    // Sidebar readouts
    const badgeEl = root.querySelector('#lang-badge');
    const m1Label = root.querySelector('#lang-m1-label');
    const m1Val = root.querySelector('#lang-m1-val');
    const m2Label = root.querySelector('#lang-m2-label');
    const m2Val = root.querySelector('#lang-m2-val');
    const m3Label = root.querySelector('#lang-m3-label');
    const m3Val = root.querySelector('#lang-m3-val');
    const m4Label = root.querySelector('#lang-m4-label');
    const m4Val = root.querySelector('#lang-m4-val');
    const noteEl = root.querySelector('#lang-note');

    const CLUSTERS = {
        royalty: { label: 'Royalty & People', color: '#f59e0b' },
        tech: { label: 'Tech & Code', color: '#06b6d4' },
        nature: { label: 'Nature & Cosmos', color: '#10b981' },
        emotion: { label: 'Emotions & Mind', color: '#ec4899' },
        places: { label: 'Places & Culture', color: '#6366f1' },
        art: { label: 'Art & Geometry', color: '#a855f7' }
    };

    // 6D semantic embeddings: [concrete/abstract, nature/tech, calm/intense, dark/light, static/action, gender/role-axis]
    const WORDS = [
        // Royalty & People
        { word: 'king', cluster: 'royalty', v: [-0.20, -0.10, 0.72, 0.25, -0.30, 0.85] },
        { word: 'queen', cluster: 'royalty', v: [-0.20, -0.10, 0.68, 0.35, -0.30, -0.85] },
        { word: 'prince', cluster: 'royalty', v: [-0.30, -0.10, 0.45, 0.30, -0.10, 0.78] },
        { word: 'princess', cluster: 'royalty', v: [-0.30, -0.10, 0.40, 0.40, -0.10, -0.78] },
        { word: 'man', cluster: 'royalty', v: [-0.65, -0.15, 0.20, 0.05, 0.10, 0.85] },
        { word: 'woman', cluster: 'royalty', v: [-0.65, -0.15, 0.16, 0.15, 0.10, -0.85] },
        { word: 'crown', cluster: 'royalty', v: [-0.55, -0.05, 0.62, 0.30, -0.60, 0.00] },

        // Tech & Code
        { word: 'code', cluster: 'tech', v: [0.30, 0.92, 0.25, 0.20, 0.45, 0.10] },
        { word: 'algorithm', cluster: 'tech', v: [0.78, 0.95, 0.35, 0.25, 0.30, 0.05] },
        { word: 'software', cluster: 'tech', v: [0.45, 0.96, 0.20, 0.25, 0.20, 0.10] },
        { word: 'neural', cluster: 'tech', v: [0.65, 0.82, 0.50, 0.30, 0.40, 0.00] },
        { word: 'data', cluster: 'tech', v: [0.55, 0.88, 0.10, 0.15, -0.20, 0.00] },
        { word: 'python', cluster: 'tech', v: [-0.10, 0.85, 0.30, 0.20, 0.35, 0.05] },
        { word: 'vector', cluster: 'tech', v: [0.80, 0.72, 0.28, 0.22, 0.25, -0.25] },

        // Nature & Cosmos
        { word: 'sun', cluster: 'nature', v: [-0.70, -0.92, 0.75, 0.92, -0.20, 0.40] },
        { word: 'moon', cluster: 'nature', v: [-0.70, -0.90, -0.45, -0.35, -0.20, -0.40] },
        { word: 'day', cluster: 'nature', v: [0.15, -0.75, 0.35, 0.88, 0.20, 0.40] },
        { word: 'night', cluster: 'nature', v: [0.15, -0.75, -0.50, -0.82, -0.10, -0.40] },
        { word: 'ocean', cluster: 'nature', v: [-0.75, -0.95, 0.30, 0.20, 0.45, 0.00] },
        { word: 'forest', cluster: 'nature', v: [-0.80, -0.96, -0.35, 0.45, -0.30, 0.00] },
        { word: 'star', cluster: 'nature', v: [-0.55, -0.80, 0.40, 0.78, -0.25, -0.15] },

        // Emotions & Mind
        { word: 'joy', cluster: 'emotion', v: [0.85, -0.30, 0.55, 0.95, 0.30, 0.00] },
        { word: 'happy', cluster: 'emotion', v: [0.65, -0.25, 0.42, 0.90, 0.25, 0.15] },
        { word: 'sorrow', cluster: 'emotion', v: [0.85, -0.30, 0.45, -0.90, -0.20, 0.00] },
        { word: 'sad', cluster: 'emotion', v: [0.65, -0.25, -0.30, -0.85, -0.25, 0.15] },
        { word: 'calm', cluster: 'emotion', v: [0.70, -0.45, -0.90, 0.55, -0.50, 0.00] },
        { word: 'wonder', cluster: 'emotion', v: [0.88, -0.15, 0.30, 0.80, 0.15, -0.10] },
        { word: 'logic', cluster: 'emotion', v: [0.92, 0.55, -0.40, 0.25, -0.10, 0.10] },

        // Places & Culture
        { word: 'paris', cluster: 'places', v: [-0.60, 0.05, 0.15, 0.55, -0.40, -0.55] },
        { word: 'france', cluster: 'places', v: [-0.45, 0.00, 0.10, 0.45, -0.50, 0.55] },
        { word: 'tokyo', cluster: 'places', v: [-0.60, 0.55, 0.45, 0.50, 0.10, -0.55] },
        { word: 'japan', cluster: 'places', v: [-0.45, 0.50, 0.25, 0.45, -0.30, 0.55] },
        { word: 'london', cluster: 'places', v: [-0.60, 0.20, 0.20, 0.25, -0.35, -0.55] },
        { word: 'england', cluster: 'places', v: [-0.45, 0.15, 0.15, 0.20, -0.45, 0.55] },

        // Art & Geometry
        { word: 'art', cluster: 'art', v: [0.55, -0.25, 0.20, 0.65, 0.35, -0.35] },
        { word: 'geometry', cluster: 'art', v: [0.82, 0.32, -0.10, 0.40, -0.25, -0.40] },
        { word: 'spiral', cluster: 'art', v: [0.25, -0.35, 0.15, 0.45, 0.40, -0.20] },
        { word: 'symmetry', cluster: 'art', v: [0.90, 0.10, -0.55, 0.55, -0.60, -0.15] },
        { word: 'canvas', cluster: 'art', v: [-0.55, 0.15, -0.20, 0.35, -0.45, -0.25] },
        { word: 'harmony', cluster: 'art', v: [0.88, -0.20, -0.65, 0.85, -0.20, -0.10] }
    ];

    const ANALOGY_PRESETS = {
        royalty: { a: 'king', b: 'man', c: 'woman', desc: 'Subtracting "man" and adding "woman" shifts along the gender/role axis while preserving "royalty", landing right on "queen".' },
        capitals: { a: 'paris', b: 'france', c: 'japan', desc: 'The vector from "france" to "paris" encodes "capital-of". Applying that same direction to "japan" points directly to "tokyo".' },
        craft: { a: 'code', b: 'software', c: 'art', desc: 'Moving from "software" to "code" (the foundational building blocks) and applying it to "art" lands near "geometry".' },
        cosmos: { a: 'sun', b: 'day', c: 'night', desc: 'Removing "day" and adding "night" flips the light/time axis while keeping celestial body meaning, pointing to "moon".' },
        emotion: { a: 'happy', b: 'joy', c: 'sorrow', desc: 'Shifting from the noun "joy" to the state "happy" and applying it to "sorrow" lands on "sad".' }
    };

    let mode = 'explore';
    let selectedWord = 'king';
    let hoveredWord = null;
    let yawDeg = 28;
    let pitchRad = 0.32;
    let isDragging = false;
    let dragStart = { x: 0, y: 0, yaw: 28, pitch: 0.32 };
    let projectedNodes = [];

    function cosineSim(a, b) {
        let dot = 0, ma = 0, mb = 0;
        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            ma += a[i] * a[i];
            mb += b[i] * b[i];
        }
        return dot / (Math.sqrt(ma) * Math.sqrt(mb) || 1);
    }

    function getNeighbors(targetVec, excludeSet, k) {
        return WORDS
            .filter(w => !excludeSet.has(w.word))
            .map(w => ({ ...w, sim: cosineSim(targetVec, w.v) }))
            .sort((a, b) => b.sim - a.sim)
            .slice(0, k);
    }

    // Project 6D vector into 3D based on chosen axis lens, then rotate by yaw/pitch
    function projectTo3D(v, axisMode) {
        let x, y, z;
        if (axisMode === 'meaning') {
            // Concrete/Abstract, Nature/Tech, Dark/Light
            x = v[1];
            y = v[0];
            z = v[3];
        } else if (axisMode === 'energy') {
            // Static/Action, Calm/Intense, Concrete/Abstract
            x = v[4];
            y = v[2];
            z = v[0];
        } else {
            // Balanced 6D -> 3D projection (PCA-style blend)
            x = v[1] * 0.78 + v[4] * 0.38 - v[5] * 0.25;
            y = v[0] * 0.72 + v[3] * 0.45;
            z = v[2] * 0.65 + v[5] * 0.52 - v[3] * 0.25;
        }

        const yaw = (yawDeg * Math.PI) / 180;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;

        const cosP = Math.cos(pitchRad), sinP = Math.sin(pitchRad);
        const y2 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;

        return { x: x1, y: y2, z: z2 };
    }

    function setupCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(rect.width, 280);
        const h = Math.max(rect.height, 280);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, w, h };
    }

    function drawAxes(ctx, w, h, axisMode) {
        const cx = w / 2;
        const cy = h / 2;
        const scale = Math.min(w, h) * 0.34;

        const labels = axisMode === 'meaning'
            ? [['Nature', 'Tech'], ['Concrete', 'Abstract'], ['Dark', 'Light']]
            : axisMode === 'energy'
                ? [['Static', 'Action'], ['Calm', 'Intense'], ['Concrete', 'Abstract']]
                : [['Organic', 'Tech'], ['Concrete', 'Abstract'], ['Calm', 'Intense']];

        const axes = [
            { vec: [1, 0, 0], neg: labels[0][0], pos: labels[0][1] },
            { vec: [0, 1, 0], neg: labels[1][0], pos: labels[1][1] },
            { vec: [0, 0, 1], neg: labels[2][0], pos: labels[2][1] }
        ];

        const yaw = (yawDeg * Math.PI) / 180;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const cosP = Math.cos(pitchRad), sinP = Math.sin(pitchRad);

        const rot = ([ax, ay, az]) => {
            const x1 = ax * cosY - az * sinY;
            const z1 = ax * sinY + az * cosY;
            const y2 = ay * cosP - z1 * sinP;
            return { sx: cx + x1 * scale, sy: cy - y2 * scale };
        };

        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.lineWidth = 1;
        ctx.font = '11px Inter, system-ui, sans-serif';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.textAlign = 'center';

        axes.forEach(a => {
            const p1 = rot(a.vec.map(n => -n * 1.15));
            const p2 = rot(a.vec.map(n => n * 1.15));
            ctx.beginPath();
            ctx.setLineDash([4, 4]);
            ctx.moveTo(p1.sx, p1.sy);
            ctx.lineTo(p2.sx, p2.sy);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillText(a.neg, p1.sx, p1.sy - 6);
            ctx.fillText(a.pos, p2.sx, p2.sy - 6);
        });
        ctx.restore();
    }

    function render() {
        const { ctx, w, h } = setupCanvas();
        ctx.clearRect(0, 0, w, h);

        const axisMode = mode === 'explore' ? axisSelect.value : 'balanced';
        drawAxes(ctx, w, h, axisMode);

        const cx = w / 2;
        const cy = h / 2;
        const scale = Math.min(w, h) * 0.34;
        const clusterFilter = mode === 'explore' ? clusterSelect.value : 'all';

        // Compute projected screen coordinates
        projectedNodes = WORDS
            .filter(item => clusterFilter === 'all' || item.cluster === clusterFilter)
            .map(item => {
                const p = projectTo3D(item.v, axisMode);
                const persp = 1 / (1 - p.z * 0.24);
                return {
                    ...item,
                    p,
                    sx: cx + p.x * scale * persp,
                    sy: cy - p.y * scale * persp,
                    depth: p.z,
                    radius: Math.max(4.5, 6.2 * persp)
                };
            })
            .sort((a, b) => a.depth - b.depth);

        const byWord = new Map(projectedNodes.map(n => [n.word, n]));

        if (mode === 'explore') {
            const active = WORDS.find(w => w.word === selectedWord) || WORDS[0];
            const k = parseInt(neighborsSlider.value, 10);
            const neighbors = getNeighbors(active.v, new Set([active.word]), k);
            const activeNode = byWord.get(active.word);

            // Draw similarity lines to K nearest neighbors
            if (activeNode) {
                neighbors.forEach(nb => {
                    const nbNode = byWord.get(nb.word);
                    if (!nbNode) return;
                    ctx.beginPath();
                    ctx.moveTo(activeNode.sx, activeNode.sy);
                    ctx.lineTo(nbNode.sx, nbNode.sy);
                    ctx.strokeStyle = `rgba(6, 182, 212, ${0.28 + Math.max(0, nb.sim) * 0.55})`;
                    ctx.lineWidth = 1.6;
                    ctx.stroke();

                    const mx = (activeNode.sx + nbNode.sx) / 2;
                    const my = (activeNode.sy + nbNode.sy) / 2;
                    ctx.font = '10px JetBrains Mono, monospace';
                    ctx.fillStyle = '#67e8f9';
                    ctx.textAlign = 'center';
                    ctx.fillText(`${Math.round(nb.sim * 100)}%`, mx, my - 4);
                });
            }

            // Update sidebar for Explore mode
            const top = neighbors[0];
            badgeEl.textContent = `Cluster: ${CLUSTERS[active.cluster].label}`;
            m1Label.textContent = 'Selected Word';
            m1Val.textContent = active.word;
            m2Label.textContent = 'Nearest Neighbor';
            m2Val.textContent = top ? top.word : '—';
            m3Label.textContent = 'Similarity';
            m3Val.textContent = top ? `${Math.round(top.sim * 100)}%` : '—';
            m4Label.textContent = 'Space';
            m4Val.textContent = '6D → 3D';

            const nbList = neighbors.map(n => `<code>${n.word}</code> (${Math.round(n.sim * 100)}%)`).join(', ');
            noteEl.innerHTML = `<strong>How the LLM sees "${active.word}":</strong> It lives near ${nbList}. Drag the canvas to rotate the 3D projection, or click any word to inspect its neighborhood.`;
        } else {
            // Analogy mode: A - B + C ≈ D
            const wA = WORDS.find(w => w.word === wordASelect.value) || WORDS[0];
            const wB = WORDS.find(w => w.word === wordBSelect.value) || WORDS[4];
            const wC = WORDS.find(w => w.word === wordCSelect.value) || WORDS[5];

            const targetVec = wA.v.map((val, i) => val - wB.v[i] + wC.v[i]);
            const matches = getNeighbors(targetVec, new Set([wA.word, wB.word, wC.word]), 3);
            const best = matches[0];

            const nA = byWord.get(wA.word);
            const nB = byWord.get(wB.word);
            const nC = byWord.get(wC.word);
            const nD = best ? byWord.get(best.word) : null;

            // Draw parallelogram-like vector arrows: B -> A and C -> D
            const drawArrow = (from, to, color, label) => {
                if (!from || !to) return;
                ctx.save();
                ctx.strokeStyle = color;
                ctx.fillStyle = color;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.moveTo(from.sx, from.sy);
                ctx.lineTo(to.sx, to.sy);
                ctx.stroke();

                const angle = Math.atan2(to.sy - from.sy, to.sx - from.sx);
                const headLen = 9;
                ctx.beginPath();
                ctx.moveTo(to.sx, to.sy);
                ctx.lineTo(to.sx - headLen * Math.cos(angle - Math.PI / 6), to.sy - headLen * Math.sin(angle - Math.PI / 6));
                ctx.lineTo(to.sx - headLen * Math.cos(angle + Math.PI / 6), to.sy - headLen * Math.sin(angle + Math.PI / 6));
                ctx.closePath();
                ctx.fill();

                ctx.font = '600 11px Inter, system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(label, (from.sx + to.sx) / 2, (from.sy + to.sy) / 2 - 8);
                ctx.restore();
            };

            drawArrow(nB, nA, '#f59e0b', `${wB.word} → ${wA.word}`);
            if (nD) drawArrow(nC, nD, '#06b6d4', `${wC.word} → ${best.word}`);

            badgeEl.textContent = `Analogy: ${wA.word} − ${wB.word} + ${wC.word}`;
            m1Label.textContent = 'Predicted Word';
            m1Val.textContent = best ? best.word : '—';
            m2Label.textContent = 'Match Score';
            m2Val.textContent = best ? `${Math.round(best.sim * 100)}%` : '—';
            m3Label.textContent = 'Runner-Up';
            m3Val.textContent = matches[1] ? matches[1].word : '—';
            m4Label.textContent = 'Operation';
            m4Val.textContent = 'A − B + C';

            const presetKey = presetSelect.value;
            const preset = ANALOGY_PRESETS[presetKey];
            const isPresetMatch = preset && preset.a === wA.word && preset.b === wB.word && preset.c === wC.word;
            noteEl.innerHTML = isPresetMatch
                ? `<strong>Why this works:</strong> ${preset.desc}`
                : `<strong>Vector Arithmetic:</strong> Taking the relationship between <code>${wB.word}</code> and <code>${wA.word}</code> and applying it to <code>${wC.word}</code> lands closest to <code>${best ? best.word : '—'}</code> (${best ? Math.round(best.sim * 100) : 0}%).`;
        }

        // Draw word nodes (back to front)
        projectedNodes.forEach(node => {
            const color = CLUSTERS[node.cluster].color;
            const isSelected = mode === 'explore' && node.word === selectedWord;
            const isHovered = node.word === hoveredWord;

            ctx.beginPath();
            ctx.arc(node.sx, node.sy, isSelected || isHovered ? node.radius + 2.5 : node.radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.globalAlpha = isSelected || isHovered ? 1 : 0.78;
            ctx.fill();

            if (isSelected || isHovered) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            ctx.font = isSelected || isHovered ? '700 12.5px Inter, system-ui, sans-serif' : '500 11.5px Inter, system-ui, sans-serif';
            ctx.fillStyle = isSelected || isHovered ? '#ffffff' : 'rgba(226, 232, 240, 0.88)';
            ctx.textAlign = 'left';
            ctx.fillText(node.word, node.sx + node.radius + 5, node.sy + 4);
        });
    }

    // Populate analogy word dropdowns
    const sortedWords = [...WORDS].sort((a, b) => a.word.localeCompare(b.word));
    [wordASelect, wordBSelect, wordCSelect].forEach(sel => {
        sortedWords.forEach(w => {
            const opt = document.createElement('option');
            opt.value = w.word;
            opt.textContent = w.word;
            sel.appendChild(opt);
        });
    });

    function applyPreset(key) {
        const p = ANALOGY_PRESETS[key];
        if (!p) return;
        wordASelect.value = p.a;
        wordBSelect.value = p.b;
        wordCSelect.value = p.c;
        render();
    }
    applyPreset('royalty');

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mode = tab.dataset.langMode;
            tabs.forEach(t => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            exploreControls.hidden = mode !== 'explore';
            analogyControls.hidden = mode !== 'analogy';
            render();
        });
    });

    // Wire Explore controls
    axisSelect.addEventListener('change', render);
    clusterSelect.addEventListener('change', render);
    neighborsSlider.addEventListener('input', () => {
        neighborsOut.textContent = neighborsSlider.value;
        render();
    });
    yawSlider.addEventListener('input', () => {
        yawDeg = parseFloat(yawSlider.value);
        yawOut.textContent = `${yawDeg}°`;
        render();
    });

    // Wire Analogy controls
    presetSelect.addEventListener('change', () => applyPreset(presetSelect.value));
    [wordASelect, wordBSelect, wordCSelect].forEach(sel => sel.addEventListener('change', render));

    // Canvas drag to rotate + click to select word
    function findHit(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        for (let i = projectedNodes.length - 1; i >= 0; i--) {
            const n = projectedNodes[i];
            if (Math.hypot(n.sx - x, n.sy - y) <= n.radius + 8) return n;
        }
        return null;
    }

    canvas.addEventListener('pointerdown', e => {
        const hit = findHit(e.clientX, e.clientY);
        if (hit && mode === 'explore') {
            selectedWord = hit.word;
            render();
            return;
        }
        isDragging = true;
        dragStart = { x: e.clientX, y: e.clientY, yaw: yawDeg, pitch: pitchRad };
        canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', e => {
        if (isDragging) {
            yawDeg = Math.round(((dragStart.yaw + (e.clientX - dragStart.x) * 0.45) % 360 + 360) % 360);
            pitchRad = Math.max(-1.1, Math.min(1.1, dragStart.pitch + (e.clientY - dragStart.y) * 0.008));
            yawSlider.value = String(yawDeg);
            yawOut.textContent = `${yawDeg}°`;
            render();
            return;
        }
        const hit = findHit(e.clientX, e.clientY);
        const nextHover = hit ? hit.word : null;
        canvas.style.cursor = hit ? 'pointer' : 'grab';
        if (nextHover !== hoveredWord) {
            hoveredWord = nextHover;
            render();
        }
    });

    canvas.addEventListener('pointerup', () => { isDragging = false; });
    canvas.addEventListener('pointercancel', () => { isDragging = false; });

    window.addEventListener('resize', render);
    render();
});
