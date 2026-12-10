/**
 * Interactive ML & Data Systems Lab
 * Pure ES6+ implementation demonstrating:
 *  1. K-Means++ Clustering with Z-Score Standardization & Silhouette Score
 *  2. Polynomial Ridge Regression with Strict Train/Test Split Before Scaling & Residual Plot
 */

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('#ml-lab');
    if (!root) return;

    const mainCanvas = root.querySelector('#ml-main-canvas');
    const residCanvas = root.querySelector('#ml-residual-canvas');
    const residWrap = root.querySelector('#ml-residual-wrap');
    const tabs = root.querySelectorAll('.studio-tab[data-ml-mode]');

    const clusterControls = root.querySelector('#ml-cluster-controls');
    const regControls = root.querySelector('#ml-reg-controls');

    // Clustering inputs
    const kSlider = root.querySelector('#ml-k');
    const kOut = root.querySelector('#ml-k-out');
    const noiseSlider = root.querySelector('#ml-noise');
    const noiseOut = root.querySelector('#ml-noise-out');
    const btnStep = root.querySelector('#ml-step-btn');
    const btnConverge = root.querySelector('#ml-converge-btn');
    const btnNewClusters = root.querySelector('#ml-new-clusters-btn');

    // Regression inputs
    const splitSlider = root.querySelector('#ml-split');
    const splitOut = root.querySelector('#ml-split-out');
    const degSlider = root.querySelector('#ml-degree');
    const degOut = root.querySelector('#ml-degree-out');
    const lambdaSlider = root.querySelector('#ml-lambda');
    const lambdaOut = root.querySelector('#ml-lambda-out');
    const btnOutlier = root.querySelector('#ml-outlier-btn');
    const btnResetReg = root.querySelector('#ml-reset-reg-btn');

    // Sidebar outputs
    const m1Label = root.querySelector('#ml-m1-label');
    const m1Val = root.querySelector('#ml-m1-val');
    const m2Label = root.querySelector('#ml-m2-label');
    const m2Val = root.querySelector('#ml-m2-val');
    const m3Label = root.querySelector('#ml-m3-label');
    const m3Val = root.querySelector('#ml-m3-val');
    const m4Label = root.querySelector('#ml-m4-label');
    const m4Val = root.querySelector('#ml-m4-val');
    const statusBadge = root.querySelector('#ml-status-badge');
    const storyNote = root.querySelector('#ml-story-note');

    const PALETTE = ['#06b6d4', '#6366f1', '#a855f7', '#10b981', '#f59e0b', '#ec4899'];

    let mode = 'regression'; // Start on regression to highlight zero-leakage train/test split

    // State: Clustering
    let clusterPoints = [];
    let centroids = [];
    let clusterAssignments = [];
    let clusterIter = 0;

    // State: Regression
    let regPoints = []; // { x, y, isTrain, isOutlier }
    let regModel = null;

    function setupCanvas(canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(rect.width, 280);
        const h = Math.max(rect.height, 140);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, w, h };
    }

    // Gaussian random helper (Box-Muller)
    function randn() {
        let u = 0, v = 0;
        while (u === 0) u = Math.random();
        while (v === 0) v = Math.random();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }

    /* ======================================================================
       MODE 1: K-MEANS++ CLUSTERING
       ====================================================================== */
    function generateClusterData() {
        const spread = parseFloat(noiseSlider.value);
        const anchors = [
            [-1.8, -1.4],
            [1.9, -1.2],
            [-1.4, 1.7],
            [1.6, 1.6]
        ];
        clusterPoints = [];
        for (let a = 0; a < anchors.length; a++) {
            for (let i = 0; i < 32; i++) {
                clusterPoints.push({
                    x: anchors[a][0] + randn() * spread,
                    y: anchors[a][1] + randn() * spread
                });
            }
        }
        initKMeans();
    }

    function standardize2D(pts) {
        const n = pts.length;
        let mx = 0, my = 0;
        pts.forEach(p => { mx += p.x; my += p.y; });
        mx /= n; my /= n;
        let sx = 0, sy = 0;
        pts.forEach(p => { sx += (p.x - mx) ** 2; sy += (p.y - my) ** 2; });
        sx = Math.sqrt(sx / n) || 1;
        sy = Math.sqrt(sy / n) || 1;
        return pts.map(p => ({ x: (p.x - mx) / sx, y: (p.y - my) / sy }));
    }

    function initKMeans() {
        const k = parseInt(kSlider.value, 10);
        const stdPts = standardize2D(clusterPoints);
        // K-Means++ initialization on standardized coordinates
        centroids = [{ ...stdPts[Math.floor(Math.random() * stdPts.length)] }];
        while (centroids.length < k) {
            const dists = stdPts.map(p => {
                let minD = Infinity;
                centroids.forEach(c => {
                    const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
                    if (d < minD) minD = d;
                });
                return minD;
            });
            const sum = dists.reduce((a, b) => a + b, 0) || 1;
            let r = Math.random() * sum;
            let chosen = stdPts[stdPts.length - 1];
            for (let i = 0; i < stdPts.length; i++) {
                r -= dists[i];
                if (r <= 0) { chosen = stdPts[i]; break; }
            }
            centroids.push({ ...chosen });
        }
        clusterIter = 0;
        assignClusters(stdPts);
        renderClusterView(stdPts);
    }

    function assignClusters(stdPts) {
        clusterAssignments = stdPts.map(p => {
            let best = 0, bestD = Infinity;
            centroids.forEach((c, idx) => {
                const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
                if (d < bestD) { bestD = d; best = idx; }
            });
            return best;
        });
    }

    function stepKMeans() {
        const stdPts = standardize2D(clusterPoints);
        const k = centroids.length;
        const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }));
        stdPts.forEach((p, i) => {
            const c = clusterAssignments[i];
            sums[c].x += p.x;
            sums[c].y += p.y;
            sums[c].count += 1;
        });
        let moved = 0;
        for (let c = 0; c < k; c++) {
            if (sums[c].count > 0) {
                const nx = sums[c].x / sums[c].count;
                const ny = sums[c].y / sums[c].count;
                moved += Math.hypot(nx - centroids[c].x, ny - centroids[c].y);
                centroids[c] = { x: nx, y: ny };
            }
        }
        clusterIter += 1;
        assignClusters(stdPts);
        renderClusterView(stdPts);
        return moved > 1e-4;
    }

    function convergeKMeans() {
        for (let i = 0; i < 30; i++) {
            if (!stepKMeans()) break;
        }
    }

    function computeSilhouette(stdPts) {
        const n = stdPts.length;
        const k = centroids.length;
        if (k < 2) return 0;
        let total = 0;
        for (let i = 0; i < n; i++) {
            const ci = clusterAssignments[i];
            let aSum = 0, aCount = 0;
            const bSums = new Array(k).fill(0);
            const bCounts = new Array(k).fill(0);
            for (let j = 0; j < n; j++) {
                if (i === j) continue;
                const d = Math.hypot(stdPts[i].x - stdPts[j].x, stdPts[i].y - stdPts[j].y);
                const cj = clusterAssignments[j];
                if (cj === ci) { aSum += d; aCount++; }
                else { bSums[cj] += d; bCounts[cj]++; }
            }
            const a = aCount > 0 ? aSum / aCount : 0;
            let b = Infinity;
            for (let c = 0; c < k; c++) {
                if (c !== ci && bCounts[c] > 0) {
                    b = Math.min(b, bSums[c] / bCounts[c]);
                }
            }
            if (!isFinite(b)) b = 0;
            const denom = Math.max(a, b);
            total += denom > 0 ? (b - a) / denom : 0;
        }
        return total / n;
    }

    function renderClusterView(stdPts) {
        const { ctx, w, h } = setupCanvas(mainCanvas);
        ctx.clearRect(0, 0, w, h);

        const pad = 34;
        const mapX = x => pad + ((x + 3.0) / 6.0) * (w - pad * 2);
        const mapY = y => h - pad - ((y + 3.0) / 6.0) * (h - pad * 2);

        // Subtle grid
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (let g = -2; g <= 2; g++) {
            ctx.beginPath();
            ctx.moveTo(mapX(g), pad); ctx.lineTo(mapX(g), h - pad);
            ctx.moveTo(pad, mapY(g)); ctx.lineTo(w - pad, mapY(g));
            ctx.stroke();
        }

        // Points
        let inertia = 0;
        stdPts.forEach((p, i) => {
            const c = clusterAssignments[i];
            const cent = centroids[c];
            inertia += (p.x - cent.x) ** 2 + (p.y - cent.y) ** 2;
            ctx.beginPath();
            ctx.arc(mapX(p.x), mapY(p.y), 4.2, 0, Math.PI * 2);
            ctx.fillStyle = PALETTE[c % PALETTE.length];
            ctx.globalAlpha = 0.85;
            ctx.fill();
            ctx.globalAlpha = 1;
        });

        // Centroids
        centroids.forEach((c, idx) => {
            const cx = mapX(c.x), cy = mapY(c.y);
            ctx.beginPath();
            ctx.arc(cx, cy, 9, 0, Math.PI * 2);
            ctx.fillStyle = '#0a0e17';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = PALETTE[idx % PALETTE.length];
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx - 4, cy); ctx.lineTo(cx + 4, cy);
            ctx.moveTo(cx, cy - 4); ctx.lineTo(cx, cy + 4);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.stroke();
        });

        const sil = computeSilhouette(stdPts);
        m1Label.textContent = 'Silhouette Score';
        m1Val.textContent = sil.toFixed(3);
        m2Label.textContent = 'Inertia (SSE)';
        m2Val.textContent = inertia.toFixed(1);
        m3Label.textContent = 'Iterations';
        m3Val.textContent = String(clusterIter);
        m4Label.textContent = 'Clusters (K)';
        m4Val.textContent = String(centroids.length);

        statusBadge.className = sil >= 0.5 ? 'studio-badge' : 'studio-badge warn';
        statusBadge.textContent = sil >= 0.5
            ? `Strong Separation (Silhouette ${sil.toFixed(2)})`
            : `Overlapping Clusters (Silhouette ${sil.toFixed(2)})`;

        storyNote.innerHTML = `<strong>ML Pipeline Note:</strong> Features are standardized (<em>z-score</em>) prior to Euclidean distance calculation, and centroids are seeded via <strong>K-Means++</strong>. Try raising <em>K</em> or cluster spread to observe Silhouette Score degradation.`;
    }

    /* ======================================================================
       MODE 2: POLYNOMIAL RIDGE REGRESSION (ZERO DATA LEAKAGE)
       ====================================================================== */
    function trueSignal(x) {
        return 0.75 * Math.sin(1.45 * x) + 0.14 * x * x - 0.25;
    }

    function generateRegressionData() {
        regPoints = [];
        const splitRatio = parseInt(splitSlider.value, 10) / 100;
        const n = 56;
        const indices = Array.from({ length: n }, (_, i) => i);
        // Fisher-Yates shuffle for unbiased split
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const trainCutoff = Math.floor(n * splitRatio);
        const trainSet = new Set(indices.slice(0, trainCutoff));

        for (let i = 0; i < n; i++) {
            const x = -2.4 + (4.8 * i) / (n - 1) + (Math.random() - 0.5) * 0.06;
            const y = trueSignal(x) + randn() * 0.22;
            regPoints.push({ x, y, isTrain: trainSet.has(i), isOutlier: false });
        }
        fitAndRenderRegression();
    }

    function resplitRegressionData() {
        const splitRatio = parseInt(splitSlider.value, 10) / 100;
        const n = regPoints.length;
        const indices = Array.from({ length: n }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const cutoff = Math.max(2, Math.floor(n * splitRatio));
        const trainSet = new Set(indices.slice(0, cutoff));
        regPoints.forEach((p, idx) => { p.isTrain = trainSet.has(idx); });
        fitAndRenderRegression();
    }

    // Solve Ax = b via Gaussian elimination with partial pivoting
    function solveLinearSystem(A, b) {
        const n = b.length;
        const M = A.map((row, i) => [...row, b[i]]);
        for (let col = 0; col < n; col++) {
            let maxRow = col;
            for (let r = col + 1; r < n; r++) {
                if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
            }
            [M[col], M[maxRow]] = [M[maxRow], M[col]];
            const pivot = Math.abs(M[col][col]) < 1e-10 ? 1e-10 : M[col][col];
            for (let r = col + 1; r < n; r++) {
                const factor = M[r][col] / pivot;
                for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
            }
        }
        const x = new Array(n).fill(0);
        for (let i = n - 1; i >= 0; i--) {
            let sum = M[i][n];
            for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
            x[i] = sum / (Math.abs(M[i][i]) < 1e-10 ? 1e-10 : M[i][i]);
        }
        return x;
    }

    function fitRidgePolynomial() {
        const train = regPoints.filter(p => p.isTrain);
        const test = regPoints.filter(p => !p.isTrain);
        const degree = parseInt(degSlider.value, 10);
        const lambda = parseFloat(lambdaSlider.value);

        // STRICT FEATURIZATION ORDERING: fit scaler ONLY on train split
        let meanX = 0;
        train.forEach(p => { meanX += p.x; });
        meanX /= train.length;
        let varX = 0;
        train.forEach(p => { varX += (p.x - meanX) ** 2; });
        const stdX = Math.sqrt(varX / train.length) || 1;

        const features = x => {
            const z = (x - meanX) / stdX;
            const row = [1];
            for (let d = 1; d <= degree; d++) row.push(row[d - 1] * z);
            return row;
        };

        const pCount = degree + 1;
        const XtX = Array.from({ length: pCount }, () => new Array(pCount).fill(0));
        const Xty = new Array(pCount).fill(0);

        train.forEach(pt => {
            const phi = features(pt.x);
            for (let i = 0; i < pCount; i++) {
                Xty[i] += phi[i] * pt.y;
                for (let j = 0; j < pCount; j++) {
                    XtX[i][j] += phi[i] * phi[j];
                }
            }
        });

        // Ridge penalty (do not penalize intercept i = 0)
        for (let i = 1; i < pCount; i++) XtX[i][i] += lambda;

        const weights = solveLinearSystem(XtX, Xty);
        const predict = x => {
            const phi = features(x);
            return phi.reduce((acc, v, idx) => acc + v * weights[idx], 0);
        };

        const rmse = pts => {
            if (!pts.length) return 0;
            const mse = pts.reduce((acc, pt) => acc + (pt.y - predict(pt.x)) ** 2, 0) / pts.length;
            return Math.sqrt(mse);
        };

        regModel = {
            predict,
            trainRmse: rmse(train),
            testRmse: rmse(test),
            trainCount: train.length,
            testCount: test.length
        };
    }

    function fitAndRenderRegression() {
        fitRidgePolynomial();
        const { ctx, w, h } = setupCanvas(mainCanvas);
        ctx.clearRect(0, 0, w, h);

        const pad = 36;
        const xMin = -2.6, xMax = 2.6, yMin = -1.8, yMax = 2.2;
        const mapX = x => pad + ((x - xMin) / (xMax - xMin)) * (w - pad * 2);
        const mapY = y => h - pad - ((y - yMin) / (yMax - yMin)) * (h - pad * 2);

        // Axes & zero line
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, mapY(0)); ctx.lineTo(w - pad, mapY(0));
        ctx.moveTo(mapX(0), pad); ctx.lineTo(mapX(0), h - pad);
        ctx.stroke();

        // True signal (dashed)
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
            const x = xMin + (i / 120) * (xMax - xMin);
            const px = mapX(x), py = mapY(trueSignal(x));
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        // Fitted model curve
        const grad = ctx.createLinearGradient(pad, 0, w - pad, 0);
        grad.addColorStop(0, '#06b6d4');
        grad.addColorStop(0.5, '#6366f1');
        grad.addColorStop(1, '#a855f7');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
            const x = xMin + (i / 140) * (xMax - xMin);
            const yClamped = Math.max(yMin - 0.5, Math.min(yMax + 0.5, regModel.predict(x)));
            const px = mapX(x), py = mapY(yClamped);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Points
        regPoints.forEach(pt => {
            ctx.beginPath();
            ctx.arc(mapX(pt.x), mapY(pt.y), pt.isOutlier ? 5.5 : 4.2, 0, Math.PI * 2);
            ctx.fillStyle = pt.isOutlier ? '#f59e0b' : (pt.isTrain ? '#06b6d4' : '#818cf8');
            ctx.fill();
            if (!pt.isTrain) {
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
            }
        });

        // Legend
        ctx.font = '12px monospace';
        ctx.fillStyle = '#06b6d4'; ctx.fillText('● Train', pad + 4, 20);
        ctx.fillStyle = '#818cf8'; ctx.fillText('● Test', pad + 72, 20);
        ctx.fillStyle = '#f59e0b'; ctx.fillText('● Outlier', pad + 134, 20);

        // Residual plot
        const rSetup = setupCanvas(residCanvas);
        const rCtx = rSetup.ctx, rw = rSetup.w, rh = rSetup.h;
        rCtx.clearRect(0, 0, rw, rh);
        const rPad = 24;
        const rMapX = x => rPad + ((x - xMin) / (xMax - xMin)) * (rw - rPad * 2);
        const rMapY = r => rh / 2 - (r / 1.5) * (rh / 2 - 14);

        rCtx.strokeStyle = 'rgba(255,255,255,0.16)';
        rCtx.beginPath();
        rCtx.moveTo(rPad, rh / 2); rCtx.lineTo(rw - rPad, rh / 2);
        rCtx.stroke();

        regPoints.forEach(pt => {
            const res = pt.y - regModel.predict(pt.x);
            const clamped = Math.max(-1.4, Math.min(1.4, res));
            rCtx.beginPath();
            rCtx.arc(rMapX(pt.x), rMapY(clamped), 3.4, 0, Math.PI * 2);
            rCtx.fillStyle = pt.isTrain ? '#06b6d4' : '#818cf8';
            rCtx.fill();
        });

        rCtx.font = '11px monospace';
        rCtx.fillStyle = '#94a3b8';
        rCtx.fillText('Residuals (y - ŷ)', rPad, 14);

        // Metrics & Diagnosis
        const { trainRmse, testRmse, trainCount, testCount } = regModel;
        m1Label.textContent = 'Train RMSE';
        m1Val.textContent = trainRmse.toFixed(3);
        m2Label.textContent = 'Test RMSE';
        m2Val.textContent = testRmse.toFixed(3);
        m3Label.textContent = 'Split (Tr / Te)';
        m3Val.textContent = `${trainCount} / ${testCount}`;
        m4Label.textContent = 'Degree / λ';
        m4Val.textContent = `d=${degSlider.value} / λ=${lambdaSlider.value}`;

        const gap = testRmse - trainRmse;
        if (trainRmse > 0.36 && testRmse > 0.36) {
            statusBadge.className = 'studio-badge warn';
            statusBadge.textContent = 'Underfitting — increase Degree or reduce λ';
        } else if (gap > 0.14 || testRmse > trainRmse * 1.45) {
            statusBadge.className = 'studio-badge warn';
            statusBadge.textContent = 'Overfitting — increase Ridge λ or lower Degree';
        } else {
            statusBadge.className = 'studio-badge';
            statusBadge.textContent = 'Zero Leakage • Well-Generalized Fit';
        }

        storyNote.innerHTML = `<strong>Strict ML Ordering:</strong> Train/Test split occurs <em>before</em> feature standardization (scaler fit on Train only). Click the plot to add custom points or inject outliers, then tune <strong>Ridge λ</strong> to control variance.`;
    }

    // Click on regression canvas to inject a custom point
    mainCanvas.addEventListener('click', (e) => {
        if (mode !== 'regression') return;
        const rect = mainCanvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const pad = 36;
        const xMin = -2.6, xMax = 2.6, yMin = -1.8, yMax = 2.2;
        const x = xMin + ((px - pad) / (rect.width - pad * 2)) * (xMax - xMin);
        const y = yMax - ((py - pad) / (rect.height - pad * 2)) * (yMax - yMin);
        if (x >= xMin && x <= xMax && y >= yMin && y <= yMax) {
            regPoints.push({ x, y, isTrain: Math.random() < parseInt(splitSlider.value, 10) / 100, isOutlier: true });
            fitAndRenderRegression();
        }
    });

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mode = tab.dataset.mlMode;
            tabs.forEach(t => t.classList.toggle('active', t === tab));
            const isReg = mode === 'regression';
            regControls.hidden = !isReg;
            clusterControls.hidden = isReg;
            residWrap.hidden = !isReg;
            if (isReg) {
                if (!regPoints.length) generateRegressionData();
                else fitAndRenderRegression();
            } else {
                if (!clusterPoints.length) generateClusterData();
                else renderClusterView(standardize2D(clusterPoints));
            }
        });
    });

    // Event wiring
    kSlider.addEventListener('input', () => { kOut.textContent = kSlider.value; initKMeans(); });
    noiseSlider.addEventListener('input', () => { noiseOut.textContent = noiseSlider.value; generateClusterData(); });
    btnStep.addEventListener('click', stepKMeans);
    btnConverge.addEventListener('click', convergeKMeans);
    btnNewClusters.addEventListener('click', generateClusterData);

    splitSlider.addEventListener('input', () => { splitOut.textContent = `${splitSlider.value}%`; resplitRegressionData(); });
    degSlider.addEventListener('input', () => { degOut.textContent = degSlider.value; fitAndRenderRegression(); });
    lambdaSlider.addEventListener('input', () => { lambdaOut.textContent = lambdaSlider.value; fitAndRenderRegression(); });
    btnOutlier.addEventListener('click', () => {
        for (let i = 0; i < 3; i++) {
            regPoints.push({
                x: -2.0 + Math.random() * 4.0,
                y: (Math.random() > 0.5 ? 1.55 : -1.35) + (Math.random() - 0.5) * 0.25,
                isTrain: true,
                isOutlier: true
            });
        }
        fitAndRenderRegression();
    });
    btnResetReg.addEventListener('click', generateRegressionData);

    window.addEventListener('resize', () => {
        if (mode === 'regression') fitAndRenderRegression();
        else renderClusterView(standardize2D(clusterPoints));
    });

    // Initial boot
    generateRegressionData();
});
