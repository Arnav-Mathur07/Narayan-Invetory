# NARAYAN INVENTORY · "See Demand Before It Happens"
## MotionSites Web Builder Specification

## 0. Brief
Build a complete, production-quality, responsive cinematic website for **NARAYAN INVENTORY** — an enterprise AI-Powered Multi-Store Demand Forecasting & Inventory Optimization Platform.
Target audience: Enterprise retail supply chain executives, operations directors, and quantitative merchandising teams.
Aesthetic: **Calibrated, nocturnal, authoritative, editorial**.
Signature idea: **Full-bleed cinematic intelligence video layer with floating liquid-glass command pill + live interactive demand forecast simulator canvas with dynamic 95% confidence bands + real-time 5-node network rebalancing topology**.
Fidelity: Built to gallery-grade agency standards. Zero generic AI cards, zero floating purple blobs, zero template gradients.

## 1. Stack & Files
Single-file production deliverable: `website/index.html`.
Libraries via pinned CDN:
- Google Fonts: `Space Grotesk` (weights 500, 700), `Manrope` (weights 400, 500, 600), `Fira Code` (weights 400, 500, 600).
- Lucide Icons (Vanilla ESM / SVG).
- GSAP 3.12.5 (`https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js`) for entrance choreography and scroll reveals.
- Canvas-based custom high-performance 60fps demand curve simulator.

## 2. Fonts
| Role | Family | Weights/Style | Used On |
|---|---|---|---|
| Display | Space Grotesk | 600, 700 | H1, section titles, mega metrics |
| Body/UI | Manrope | 400, 500 | Navbar, sublines, descriptive copy, button text |
| Metrics/Tech | Fira Code | 400, 500 | Formula notation, data points, status tags, table numerals |

Load URL: `https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Manrope:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap`

## 3. Colour Tokens
```css
:root {
  --bg: #05070E;          /* Calibrated black matching CloudFront footage edge */
  --bg-surface: #0B101E;  /* Secondary surface */
  --fg: #F8FAFC;          /* Headline / primary text */
  --muted: #8E9BAE;       /* Subcopy and supporting text */
  --line: rgba(255, 255, 255, 0.08); /* Precision 1px dividers */
  --line-strong: rgba(255, 255, 255, 0.16);
  --accent: #16C9E8;      /* Flux Cyan signature accent */
  --accent-glow: rgba(22, 201, 232, 0.22);
  --success: #18C995;     /* Emerald verification */
  --warning: #F5B942;     /* Amber advisory */
  --critical: #F05B72;    /* Rose stockout indicator */
}
html, body { background: var(--bg); color: var(--fg); }
```
Text hierarchy: fg 100% headline / 80% nav / 60% body / 40% micro-labels.

## 4. Global Utilities (Verbatim)
- `.glass`: `background: rgba(11, 16, 30, 0.72); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid var(--line);`
- `.glass-pill`: `border-radius: 9999px; background: rgba(15, 22, 40, 0.65); backdrop-filter: blur(16px); border: 1px solid rgba(255, 255, 255, 0.1);`
- `.grain`: SVG `#noise` filter overlay with `opacity: 0.038; pointer-events: none; mix-blend-mode: overlay;`
- `.pill-btn`: `display: inline-flex; align-items: center; justify-content: center; border-radius: 9999px; font-weight: 500; font-size: 14px; transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease;`

## 5. Assets
| Slot | Type | URL | Element & Attributes | Fit & Focal Point | Behaviour |
|---|---|---|---|---|---|
| hero-bg | MP4 loop | `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260808_112712_da9d53df-6d27-4b12-bdf6-aa9dc2622bdf.mp4` | `<video autoplay muted loop playsinline preload="auto">` | `object-fit: cover; object-position: center top;` | Autoplay loop with smooth fade-in on `loadeddata` |

Art direction: Nocturnal void with misty atmosphere, silhouetted path, and a tall glowing vertical portal of light symbolizing predictive future demand. Bottom gradient fade into `--bg` at 80% height.

## 6. Layers & Structure
- Media layer: z-index 0
- Gradient scrims: z-index 1
- Interactive content: z-index 10
- Floating Navbar: z-index 50
- Noise texture: z-index 99
- Mobile navigation drawer: z-index 100

## 7. Navigation
- Left: Abstract geometric "N" wordmark + version chip (`v2.4 LTS`).
- Center: 5 navigation links (`Forecast Studio`, `Network Topology`, `Algorithm Tournament`, `Mathematical Rigor`, `Live Console`).
- Right: Action pill with glowing cyan badge (`Launch Console ↗`).
- Mobile: Hamburger morphing to full-screen glass modal.

## 8. Sections Walkthrough
1. **Hero**: Space Grotesk headline *"SEE DEMAND BEFORE IT HAPPENS"*, live system status chip, primary CTA to explore live predictions, secondary CTA to inspect mathematical proofs. Proof metrics strip: 22,500 daily demand points, 5 retail nodes, 25.88% holdout WAPE, 100% source-retention safeguard.
2. **Interactive Demand Studio**: Interactive 60fps canvas allowing visitors to switch between 7-Day, 30-Day, and 90-Day horizons, select models (Gradient Boosted ML vs. Holt-Winters vs. Moving Average), and watch the point forecast and 95% confidence bounds recalculate dynamically.
3. **The Multi-Store Network Topology**: Interactive node map connecting Midtown Flagship, Back Bay Hub, Downtown Loop, Austin Tech Ridge, and Pike Market Pavilion with animated flux lines showing active surplus-to-deficit rebalancing vectors.
4. **The Mathematical Triad (Strict Rigor)**: Deep technical breakdown of $DDLT$, dual-variability Safety Stock ($SS$), and the Source-Retention Safeguard invariant ($\max(0, IP - ROP - 0.5 \cdot SS)$).
5. **Algorithm Tournament Leaderboard**: Real backtesting results comparing all 5 model families on out-of-sample holdouts with zero data leakage.
6. **Live Operations Console Link & System Footer**: Direct launch into local FastAPI server on port 8000, environment telemetry, and status heartbeat.
