# BUILD.md — Core Ignite Steel homepage

## Goal and audience
Homepage for Core Ignite Steel (steel fabrication & engineering, Dubai). Audience: contractors, developers and consultants requesting quotes. Direction: "Forged material" — industrial editorial, chamfered plates, heat-tint gradients, laser/perforation motifs.

## Design source
Figma file `yfGLc1XQX3ep057jtGKQXp`, page "Homepage v2 — Forged": desktop wrapper `12:53`, mobile wrapper `18:90`.
Tokens (css/main.css `:root`): carbon #0B0D0F, gunmetal #161B20, steel 800/600/400/200, off-white #F2F1ED, blue #0B6FB8, cyan #1AA7E6, amber #F5A623, orange #E8601C. Fonts: Archivo (Black for headings) + IBM Plex Mono labels. Grid 1440 / 12 col / 80 margin / 24 gutter; mobile 20 margin.

## Stack decisions
- Plain HTML/CSS/JS, no build (matches Figma code layer publishing).
- GSAP 3.12.5 + ScrollTrigger from **CDN** (local download was blocked in the build sandbox). Fallback loader tries `js/vendor/gsap.min.js` and `js/vendor/ScrollTrigger.min.js`. **To self-host: put those two files in `js/vendor/`.**
- Fonts via Google Fonts link (download blocked). To self-host: put Archivo and IBM Plex Mono WOFF2 files in `assets/fonts/` and add @font-face.
- Behaviour (`js/main.js`) is separate from motion (`js/animations.js`); content is visible if GSAP fails.

## Parts and status
| Part | Status |
|---|---|
| Header + mobile menu | built, layout tested (screenshots) |
| Hero | tested (desktop screenshot, no-GSAP state) |
| Clients | built, layout tested |
| About | built, layout tested |
| Capabilities (tabs + laser wipe) | built, layout tested; wipe untested |
| Projects | built, layout tested |
| Process (pinned member) | built, untested (needs GSAP) |
| Why | built, not viewed |
| Contact form | built, not viewed; client validation only |
| Footer | built, not viewed |
| Mobile 390 / tablet 768 | built, partly viewed |
| GSAP animations | **built, untested** — CDN unreachable in sandbox |

## Animation plan
Hero: plate chamfer expansion, perforation holes scale out right to left, laser line draws with spark, masked H1 lines. Thread: scroll-progress heat line (desktop). Seams draw on enter. Capabilities: amber laser line wipes between plates (120 ms hover debounce). Projects: wipes, outlined numerals, parallax ≤8%. Process: pin +=400%, scrub 1, four staged reveals (desktop only; stacked on tablet/mobile). Footer: wordmark chars rise. All disabled under `prefers-reduced-motion`.

## Assets the owner must supply
| File | Folder | Size |
|---|---|---|
| hero-weld.jpg | assets/images | 1200×1400 |
| about-structure.jpg, about-engineering.jpg | assets/images | 1024×1280 |
| svc-structural, svc-engineering, svc-aluminum-glass, svc-cast-aluminum, svc-laser, svc-stainless (.jpg) | assets/images | 1024×1280 |
| project-himalaya.jpg | assets/images | 1024×1280 |
| project-awqaf.jpg, project-innovo-layan.jpg | assets/images | 1536×1024 |
| Client logos (6 slots in index.html "Clients") | assets/images | SVG/PNG, supply and wire up |
| Official logo | assets/icons/logo-mark.svg (replace) | SVG |
Compressed WebP/JPG under ~400 KB. Missing images fall back to CSS textures.

## Placeholders to fill
- Contact form has no backend: add an endpoint (e.g. Cloudflare Worker / form service) in `js/main.js` submit handler.
- Project descriptions, client logos, About copy supporting text (drafted from existing site facts — please review).
- "View all projects" currently points to #projects.

## Feedback list
(none yet)

Next step: owner supplies images/logo; then wire them, test GSAP animations in a real browser, connect the form.
