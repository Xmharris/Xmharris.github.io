/**
 * Sacred Geometry & Algorithm Studio
 * Interactive HTML5 Canvas + SVG vector exporter for:
 *  1. Phyllotaxis (Golden Ratio / Vogel's Model)
 *  2. Metatron's Cube (13-Circle Fruit of Life + 78-Line Platonic Lattice)
 *  3. Isometric Matrix (Harmonic 3D Coordinate Projection)
 */

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('#geometry-studio');
    if (!root) return;

    const canvas = root.querySelector('#geo-canvas');
    const tabs = root.querySelectorAll('.studio-tab[data-geo-mode]');

    const phylloControls = root.querySelector('#geo-phyllo-controls');
    const metatronControls = root.querySelector('#geo-metatron-controls');
    const isoControls = root.querySelector('#geo-iso-controls');

    // Phyllotaxis controls
    const angleSlider = root.querySelector('#geo-angle');
    const angleOut = root.querySelector('#geo-angle-out');
    const countSlider = root.querySelector('#geo-count');
    const countOut = root.querySelector('#geo-count-out');
    const scaleSlider = root.querySelector('#geo-scale');
    const scaleOut = root.querySelector('#geo-scale-out');
    const paletteSelect = root.querySelector('#geo-palette');
    const btnGolden = root.querySelector('#geo-golden-btn');

    // Metatron controls
    const metaRadiusSlider = root.querySelector('#geo-meta-radius');
    const metaRadiusOut = root.querySelector('#geo-meta-radius-out');
    const metaRotSlider = root.querySelector('#geo-meta-rot');
    const metaRotOut = root.querySelector('#geo-meta-rot-out');
    const metaLayerSelect = root.querySelector('#geo-meta-layer');

    // Isometric controls
    const isoGridSlider = root.querySelector('#geo-iso-grid');
    const isoGridOut = root.querySelector('#geo-iso-grid-out');
    const isoAmpSlider = root.querySelector('#geo-iso-amp');
    const isoAmpOut = root.querySelector('#geo-iso-amp-out');
    const isoPhaseSlider = root.querySelector('#geo-iso-phase');
    const isoPhaseOut = root.querySelector('#geo-iso-phase-out');

    // Exports & Readouts
    const btnPng = root.querySelector('#geo-export-png');
    const btnSvg = root.querySelector('#geo-export-svg');
    const m1Label = root.querySelector('#geo-m1-label');
    const m1Val = root.querySelector('#geo-m1-val');
    const m2Label = root.querySelector('#geo-m2-label');
    const m2Val = root.querySelector('#geo-m2-val');
    const m3Label = root.querySelector('#geo-m3-label');
    const m3Val = root.querySelector('#geo-m3-val');
    const m4Label = root.querySelector('#geo-m4-label');
    const m4Val = root.querySelector('#geo-m4-val');
    const formulaNote = root.querySelector('#geo-formula-note');

    let mode = 'phyllotaxis';
    let lastSvgElements = '';
    let lastDims = { w: 600, h: 360 };

    function setupCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(rect.width, 280);
        const h = Math.max(rect.height, 260);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lastDims = { w, h };
        return { ctx, w, h };
    }

    function getPhylloColor(i, total, palette) {
        const t = i / Math.max(total - 1, 1);
        if (palette === 'solar') {
            return `hsl(${Math.round(35 + t * 245)}, 88%, 62%)`;
        }
        if (palette === 'mono') {
            const l = Math.round(45 + t * 45);
            return `hsl(215, 25%, ${l}%)`;
        }
        // cyber (cyan -> indigo -> purple)
        return `hsl(${Math.round(188 + t * 92)}, 86%, 60%)`;
    }

    function drawPhyllotaxis() {
        const { ctx, w, h } = setupCanvas();
        ctx.clearRect(0, 0, w, h);

        const deg = parseFloat(angleSlider.value);
        const rad = (deg * Math.PI) / 180;
        const n = parseInt(countSlider.value, 10);
        const c = parseFloat(scaleSlider.value);
        const palette = paletteSelect.value;

        const cx = w / 2;
        const cy = h / 2;
        const svgParts = [];

        for (let i = 0; i < n; i++) {
            const theta = i * rad;
            const r = c * Math.sqrt(i);
            const x = cx + r * Math.cos(theta);
            const y = cy + r * Math.sin(theta);
            const dotR = 2.0 + (i / n) * 2.4;
            const color = getPhylloColor(i, n, palette);

            ctx.beginPath();
            ctx.arc(x, y, dotR, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();

            svgParts.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${dotR.toFixed(2)}" fill="${color}" />`);
        }

        lastSvgElements = svgParts.join('\n  ');

        const goldenAngle = 137.507764;
        const delta = Math.abs(deg - goldenAngle);
        m1Label.textContent = 'Divergence α';
        m1Val.textContent = `${deg.toFixed(3)}°`;
        m2Label.textContent = 'Golden Δ';
        m2Val.textContent = `${delta.toFixed(3)}°`;
        m3Label.textContent = 'Nodes (n)';
        m3Val.textContent = String(n);
        m4Label.textContent = 'φ Constant';
        m4Val.textContent = '1.61803';

        formulaNote.innerHTML = `<strong>Vogel's Model:</strong> <code>θ = n · α</code>, <code>r = c · √n</code>. At the Golden Angle (<code>137.508° = 360° / φ²</code>), irrationality prevents radial spokes and yields optimal Fibonacci packing.`;
    }

    function drawMetatron() {
        const { ctx, w, h } = setupCanvas();
        ctx.clearRect(0, 0, w, h);

        const r = parseFloat(metaRadiusSlider.value);
        const rot = (parseFloat(metaRotSlider.value) * Math.PI) / 180;
        const layer = metaLayerSelect.value;
        const cx = w / 2;
        const cy = h / 2;

        // 13 Fruit of Life centers: center + inner ring (6 at 2r) + outer ring (6 at 4r)
        const nodes = [{ x: 0, y: 0 }];
        for (let k = 0; k < 6; k++) {
            const a = rot + (k * Math.PI) / 3;
            nodes.push({ x: Math.cos(a) * r * 2, y: Math.sin(a) * r * 2 });
            nodes.push({ x: Math.cos(a) * r * 4, y: Math.sin(a) * r * 4 });
        }

        const svgParts = [];

        // 78-line complete graph chord lattice
        if (layer === 'full' || layer === 'lattice') {
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.42)';
            ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const x1 = cx + nodes[i].x, y1 = cy + nodes[i].y;
                    const x2 = cx + nodes[j].x, y2 = cy + nodes[j].y;
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.stroke();
                    svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6366f1" stroke-opacity="0.45" stroke-width="1" />`);
                }
            }
        }

        // 13 Fruit of Life circles
        if (layer === 'full' || layer === 'circles') {
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.72)';
            ctx.lineWidth = 1.4;
            nodes.forEach(n => {
                const nx = cx + n.x, ny = cy + n.y;
                ctx.beginPath();
                ctx.arc(nx, ny, r, 0, Math.PI * 2);
                ctx.stroke();
                svgParts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="${r}" fill="none" stroke="#06b6d4" stroke-opacity="0.75" stroke-width="1.4" />`);
            });
        }

        // Highlighted center & outer hexagon
        ctx.fillStyle = '#a855f7';
        nodes.forEach(n => {
            const nx = cx + n.x, ny = cy + n.y;
            ctx.beginPath();
            ctx.arc(nx, ny, 3, 0, Math.PI * 2);
            ctx.fill();
            svgParts.push(`<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3" fill="#a855f7" />`);
        });

        lastSvgElements = svgParts.join('\n  ');

        m1Label.textContent = 'Nodes (V)';
        m1Val.textContent = '13';
        m2Label.textContent = 'Chords (E)';
        m2Val.textContent = layer === 'circles' ? '0' : '78';
        m3Label.textContent = 'Unit Radius';
        m3Val.textContent = `${r}px`;
        m4Label.textContent = 'Rotation';
        m4Val.textContent = `${metaRotSlider.value}°`;

        formulaNote.innerHTML = `<strong>Complete Graph K₁₃:</strong> Connecting 13 Fruit-of-Life centers yields <code>13 × 12 / 2 = 78</code> chords, encoding 2D projections of all five Platonic solids.`;
    }

    function drawIsometric() {
        const { ctx, w, h } = setupCanvas();
        ctx.clearRect(0, 0, w, h);

        const N = parseInt(isoGridSlider.value, 10);
        const amp = parseFloat(isoAmpSlider.value);
        const phase = (parseFloat(isoPhaseSlider.value) * Math.PI) / 180;

        const tileW = Math.min(w, h * 1.4) / (N * 2.1);
        const tileH = tileW * 0.55;
        const cx = w / 2;
        const cy = h * 0.54;
        const svgParts = [];

        for (let gx = 0; gx < N; gx++) {
            for (let gy = 0; gy < N; gy++) {
                const ix = gx - (N - 1) / 2;
                const iy = gy - (N - 1) / 2;
                const dist = Math.hypot(ix, iy);
                const z = Math.sin(dist * 0.9 - phase) * amp + amp * 0.4;

                const sx = cx + (ix - iy) * tileW;
                const sy = cy + (ix + iy) * tileH - z;

                const top = [
                    [sx, sy - tileH],
                    [sx + tileW, sy],
                    [sx, sy + tileH],
                    [sx - tileW, sy]
                ];

                const hue = Math.round(188 + ((gx + gy) / (2 * N)) * 90);
                const topColor = `hsla(${hue}, 82%, 58%, 0.85)`;
                const leftColor = `hsla(${hue}, 76%, 40%, 0.85)`;
                const rightColor = `hsla(${hue}, 70%, 28%, 0.85)`;
                const depth = 18 + Math.max(0, z * 0.45);

                // Left face
                ctx.beginPath();
                ctx.moveTo(top[3][0], top[3][1]);
                ctx.lineTo(top[2][0], top[2][1]);
                ctx.lineTo(top[2][0], top[2][1] + depth);
                ctx.lineTo(top[3][0], top[3][1] + depth);
                ctx.closePath();
                ctx.fillStyle = leftColor;
                ctx.fill();

                // Right face
                ctx.beginPath();
                ctx.moveTo(top[2][0], top[2][1]);
                ctx.lineTo(top[1][0], top[1][1]);
                ctx.lineTo(top[1][0], top[1][1] + depth);
                ctx.lineTo(top[2][0], top[2][1] + depth);
                ctx.closePath();
                ctx.fillStyle = rightColor;
                ctx.fill();

                // Top face
                ctx.beginPath();
                ctx.moveTo(top[0][0], top[0][1]);
                top.slice(1).forEach(pt => ctx.lineTo(pt[0], pt[1]));
                ctx.closePath();
                ctx.fillStyle = topColor;
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                ctx.lineWidth = 0.8;
                ctx.stroke();

                const ptsStr = top.map(pt => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
                svgParts.push(`<polygon points="${ptsStr}" fill="hsl(${hue},82%,58%)" fill-opacity="0.85" stroke="rgba(255,255,255,0.25)" stroke-width="0.8" />`);
            }
        }

        lastSvgElements = svgParts.join('\n  ');

        m1Label.textContent = 'Grid Cells';
        m1Val.textContent = `${N}×${N}`;
        m2Label.textContent = 'Amplitude';
        m2Val.textContent = `${amp}px`;
        m3Label.textContent = 'Wave Phase';
        m3Val.textContent = `${isoPhaseSlider.value}°`;
        m4Label.textContent = 'Projection';
        m4Val.textContent = '2:1 Iso';

        formulaNote.innerHTML = `<strong>Isometric Transform:</strong> <code>x' = (i - j)·w</code>, <code>y' = (i + j)·h - A·sin(r - φ)</code>. Demonstrates painter's-algorithm depth sorting and 2D-to-3D coordinate mapping.`;
    }

    function render() {
        if (mode === 'phyllotaxis') drawPhyllotaxis();
        else if (mode === 'metatron') drawMetatron();
        else drawIsometric();
    }

    // Tabs
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mode = tab.dataset.geoMode;
            tabs.forEach(t => {
                const isSelected = t === tab;
                t.classList.toggle('active', isSelected);
                t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            });
            phylloControls.hidden = mode !== 'phyllotaxis';
            metatronControls.hidden = mode !== 'metatron';
            isoControls.hidden = mode !== 'isometric';
            render();
        });
    });

    // Wire sliders
    [
        [angleSlider, angleOut, v => `${parseFloat(v).toFixed(2)}°`],
        [countSlider, countOut, v => v],
        [scaleSlider, scaleOut, v => v],
        [metaRadiusSlider, metaRadiusOut, v => `${v}px`],
        [metaRotSlider, metaRotOut, v => `${v}°`],
        [isoGridSlider, isoGridOut, v => `${v}×${v}`],
        [isoAmpSlider, isoAmpOut, v => `${v}px`],
        [isoPhaseSlider, isoPhaseOut, v => `${v}°`]
    ].forEach(([el, out, fmt]) => {
        el.addEventListener('input', () => {
            out.textContent = fmt(el.value);
            render();
        });
    });

    paletteSelect.addEventListener('change', render);
    metaLayerSelect.addEventListener('change', render);

    btnGolden.addEventListener('click', () => {
        angleSlider.value = '137.508';
        angleOut.textContent = '137.51°';
        render();
    });

    // Exports
    btnPng.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `xavier-harris-${mode}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });

    btnSvg.addEventListener('click', () => {
        const { w, h } = lastDims;
        const svgDoc = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="background:#070b13">\n  ${lastSvgElements}\n</svg>`;
        const blob = new Blob([svgDoc], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `xavier-harris-${mode}.svg`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    });

    window.addEventListener('resize', render);
    render();
});
