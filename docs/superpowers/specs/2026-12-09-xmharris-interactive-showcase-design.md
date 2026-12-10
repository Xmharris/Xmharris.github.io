# Design Spec: Xmharris.github.io — Recruiter-Ready Polish & Interactive ML + Geometry Studios

**Date:** 2026-12-09  
**Target Repo:** `Xmharris.github.io`  
**Primary Audience:** Software engineering recruiters and hiring managers  
**Chosen Approach:** Approach A — Modular Vanilla ES6+ Studios + Site-Wide Audit (zero build step, native Cybernetic Slate glassmorphism, instant load)

---

## 1. Intent & Why

Xavier Harris's portfolio already communicates a rare combination: 8+ years of commercial electrical infrastructure experience, a B.S. in Computer Science (Columbia College of Missouri), Python/web engineering, and sacred geometry art. However, recruiters landing on the site today see static project cards and have to click into `projects.html` to discover `PyVault`, while `gallery.html` shows static images without exposing the underlying math or code.

This upgrade turns `xmharris.github.io` into a **living, recruiter-ready engineering showcase** with:
1. Instant, zero-latency interactive proof of **ML & Data Engineering rigor** (`projects.html`).
2. Instant interactive proof of **Algorithmic & Geometric visualization** (`gallery.html`).
3. **Site-wide UX, accessibility, SEO, and bug fixes** across all pages while preserving the Cybernetic Slate (`#0a0e17`) + Indigo/Cyan/Purple glassmorphic identity.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Win recruiter trust in < 15 seconds** on `index.html` with a clear capability strip, direct entry points to live interactive labs (`ML Lab`, `PyVault`, `Geometry Studio`), and crisp hierarchy.
- **Demonstrate real ML best practices** in the browser (`js/ml-lab.js`): strict train/test splitting *before* feature standardization, outlier/noise injection, Ridge regularization, Silhouette Score, RMSE, residual plots, and 2D cluster visualization.
- **Demonstrate algorithmic & mathematical craft** in `gallery.html` (`js/geometry-studio.js`): interactive Phyllotaxis (Golden Ratio $\varphi$), Metatron's Cube, and Isometric Grid with live parameter sliders, math/formula readouts, and SVG/PNG export.
- **Fix existing codebase bugs & rough edges**: `resizeCanvas()` compounding DPR scaling in `script.js`, duplicate `data-title="3D Cube"` on `art/flower2.jpg` in `gallery.html`, inline styles on `#pyvault` in `projects.html`, missing OpenGraph/favicon metadata, and missing skip-to-content accessibility links.

### Non-Goals
- Migrating the core static site to React/Vite/TypeScript (keep `py-catalogue/` as-is; leave `vite-project/` untouched).
- Loading heavy Pyodide/scikit-learn runtimes for the new ML Lab (the new lab runs in pure ES6+ Canvas/JS for instant interaction, linking to `PyVault` for Python execution).
- Adding a backend server or database (remains 100% static GitHub Pages).

### Anti-Goals
- Toy "black-box" animations with no real math or metrics behind them.
- Data leakage in the ML Lab (e.g., fitting scalers on the full dataset before splitting).
- Bloating mobile viewports (`< 640px`) with multi-row toolbars or clipped canvases.

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **A. Modular Vanilla ES6+ Studios + Site-Wide Audit** | Add `js/ml-lab.js` and `js/geometry-studio.js`, style natively in `styles.css`, and polish all HTML/CSS/JS pages. | Zero build step, instant load, cohesive styling; slightly more manual Canvas/DOM code. | **Selected** |
| **B. Build Studios in `vite-project/` + Embed via Iframes** | Develop in TypeScript/Vite and embed in `projects.html` and `gallery.html`. | Strong TS types, but adds build step, iframe scroll/resize friction, and split styling. | Rejected |
| **C. Generative UI Prototype First** | Build chat-only HTML widgets first, then port to the repo. | Helpful for throwaway exploration, but adds duplicate work since requirements are clear. | Rejected |

## 4. Architecture & Component Design

### 4.1 File Changes Overview
- **New:** `js/ml-lab.js` — Self-contained ES6 module (or deferred script) powering the Interactive ML & Data Systems Lab on `projects.html`.
- **New:** `js/geometry-studio.js` — Self-contained script powering the Sacred Geometry & Algorithm Studio on `gallery.html`.
- **Modified:** `index.html`, `projects.html`, `gallery.html`, `about.html`, `contact.html` — Consistent SEO/OpenGraph `<meta>` tags, SVG favicon (`py-catalogue/favicon.svg` or shared root `favicon.svg`), skip-to-content link, and page-specific upgrades.
- **Modified:** `styles.css` — Studio container, control bar, metric cards, canvas wrapper, responsive mobile stacking (`< 640px`), and `#pyvault` classes (replacing inline styles).
- **Modified:** `script.js` — Fix `resizeCanvas()` DPR compounding (`ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`), plus minor accessibility polish.

---

### 4.2 Home (`index.html`) — Recruiter First-Impression Upgrades
- **Hero CTAs**: Streamline hero actions to highlight:
  1. `Launch Interactive Labs` (`projects.html#ml-lab` — primary gradient CTA)
  2. `Explore PyVault (30 Scripts)` (`projects.html#pyvault`)
  3. `Geometry Studio` (`gallery.html#geometry-studio`)
  4. `Resume` / `Contact`
- **At-a-Glance Capability Strip**: Add a compact 3-column glassmorphic strip directly below the hero summarizing:
  - **Software & ML Engineering**: Python 3, ES6+, Data Structures, Scikit-Learn/Pyodide, Ethical Crawling
  - **Systems & Infrastructure**: 8+ yrs Commercial Electrical (120V–480V), Diagnostics, Fail-Safe Architecture
  - **Algorithmic Visuals**: HTML5 Canvas, Sacred Geometry, Responsive CSS3 Grid & UI Craft
- **Featured Projects**: Keep Trevalart.com, Look What I Can Do!, D&D Python Framework, and SafeCheckCrawler, ensuring each card has crisp, scannable impact text.

---

### 4.3 Projects (`projects.html`) — Interactive ML & Data Systems Lab (`js/ml-lab.js`)
Placed above `#pyvault` as `#ml-lab`:
- **Two Modes (Tabs)**:
  1. **Clustering (K-Means + 2D Projection)**:
     - Synthetic multi-cluster dataset (3–5 natural blobs) with adjustable **Clusters ($K = 2..6$)**, **Noise / Spread**, and **Sample Size**.
     - **Strict ML Pipeline**: Standardizes features (`z-score`) cleanly, runs K-Means++ initialization + iterative convergence (with a `"Step"` and `"Run / Reset"` option so recruiters can watch centroids converge).
     - **Visualizations**: 2D scatter plot on high-DPI `<canvas>` showing points colored by cluster, centroid markers, Voronoi-style or subtle cluster hulls, plus a live **Silhouette Score ($-1$ to $+1$)** readout and cluster size summary.
  2. **Regression (Train/Test Split + Regularization)**:
     - Nonlinear synthetic dataset (e.g., noisy sinusoidal / electrical load curve) where users can click on the canvas to **inject custom data points / outliers**.
     - **Controls**: **Train/Test Split %** (default 80/20), **Polynomial Degree ($1..7$)**, **Ridge $\lambda$ Regularization** ($0$ to $10$), and **"Inject Outliers"** button.
     - **Strict ML Best Practice**: Explicitly splits Train/Test *before* computing feature mean/std for standardization; displays a badge confirming `Scaler fit on Train split only (zero leakage)`.
     - **Visualizations**: Main scatter plot (Train points in Cyan, Test points in Indigo, fitted curve in Gradient) + compact **Residual Plot** below it, with live **Train RMSE**, **Test RMSE**, and **Overfit / Underfit** status indicator.
- **PyVault Linkage**: Include a `"View Python Implementation in PyVault ↓"` anchor/button that scrolls smoothly to `#pyvault`.
- **Clean up `#pyvault`**: Move inline styles from `projects.html` into `styles.css` classes.

---

### 4.4 Gallery (`gallery.html`) — Sacred Geometry & Algorithm Studio (`js/geometry-studio.js`)
Placed above `.gallery-section` as `#geometry-studio`:
- **Three Generators (Tabs)**:
  1. **Phyllotaxis (Golden Ratio $\varphi$)**:
     - Controls: **Divergence Angle** (default $137.508^\circ$, with a `"Snap to Golden Angle"` button), **Node Count** ($50..800$), **Growth Scale**, and **Color Harmonic** (Cyan-Indigo / Gold-Violet / Monochrome).
     - Live Math Readout: Displays $\theta = n \cdot \alpha$, $r = c \sqrt{n}$, and current ratio to $\varphi \approx 1.6180339$.
  2. **Metatron's Cube**:
     - Controls: **Nodal Radius**, **Chord Depth / Inner Platonic Projection** (toggle Fruit of Life circles, 78-line lattice, and 3D-projected cube edges), **Rotation Speed / Angle**.
  3. **Isometric Matrix**:
     - Controls: **Grid Density**, **Wave Amplitude** (animated or static isometric heightmap), **Projection Angle**.
- **Export**: `"Export PNG"` and `"Export SVG"` buttons so visitors can download generated geometry.
- **Gallery Bug Fixes**:
  - Fix `art/flower2.jpg` (`data-title="3D Cube"` -> `data-title="Flower of Life II"`).
  - Enrich placeholder descriptions (`"3d art"`, `"Mathematical spiral art"`) with concise mathematical/artistic context.

---

### 4.5 Site-Wide Audit & Polish
- **`script.js`**: Fix `resizeCanvas()` to call `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` instead of `ctx.scale(dpr, dpr)` (prevents compounding zoom on resize).
- **Accessibility**: Add `<a href="#main-content" class="skip-link">Skip to main content</a>` and `id="main-content"` across all pages, plus `aria-live="polite"` on dynamic ML/Geometry readouts.
- **SEO & Metadata**: Add `<meta name="description">`, OpenGraph (`og:title`, `og:description`, `og:type`), and `<link rel="icon">` across `index.html`, `projects.html`, `gallery.html`, `about.html`, `contact.html`.
- **Mobile (`< 640px`)**: Ensure studio control bars wrap cleanly into 1–2 columns without horizontal overflow, and canvases resize responsively via `ResizeObserver` / `resize` listener.

## 5. Verification Plan
- Open each modified HTML page in a local static server (or Playwright/headless check if available) and verify zero console errors, responsive layout at desktop (`1280px`) and mobile (`375px`), interactive ML Lab mode switching + outlier injection + train/test split calculations, Geometry Studio mode switching + SVG/PNG export, and `art/flower2.jpg` lightbox title fix.
