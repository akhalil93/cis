# BUILD.md — Core Ignite Steel homepage

## Goal and audience
Homepage for Core Ignite Steel (steel fabrication & engineering, Dubai). Audience: contractors, developers and consultants requesting quotes. Direction: "Forged material" — industrial editorial, chamfered plates, heat-tint gradients, laser/perforation motifs.

## Design source
Figma file `yfGLc1XQX3ep057jtGKQXp`, page "Homepage v2 — Forged": desktop wrapper `12:53`, mobile wrapper `18:90`.
Tokens (css/main.css `:root`): carbon #0B0D0F, gunmetal #161B20, steel 800/600/400/200, off-white #F2F1ED, blue #0B6FB8, cyan #1AA7E6, amber #F5A623, orange #E8601C. Fonts: Archivo (Black for headings) + IBM Plex Mono labels. Grid 1440 / 12 col / 80 margin / 24 gutter; mobile 20 margin.

## Stack decisions
- Plain HTML/CSS/JS, no build (matches Figma code layer publishing).
- GSAP 3.15.1 is **self-hosted** in `js/vendor/` (gsap, ScrollTrigger, ScrollSmoother, SplitText, DrawSVG). No CDN. All GSAP plugins are free under the GSAP standard license.
- Fonts via Google Fonts link (download blocked). To self-host: put Archivo and IBM Plex Mono WOFF2 files in `assets/fonts/` and add @font-face.
- Behaviour (`js/main.js`) is separate from motion (`js/animations.js`); content is visible if GSAP fails.

## Parts and status
| Part | Status |
|---|---|
| Loader (beam draw, counter, laser curtain) | tested (Chrome) |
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
| GSAP animations + ScrollSmoother | tested in real Chrome at 1440 and 390 by scrolling through and screenshotting; not tested on real devices, Safari or Firefox; reduced-motion path not tested |

## Animation plan (implemented in js/animations.js)
Smooth scroll (ScrollSmoother, data-speed/data-lag parallax), header hides on scroll down, magnetic buttons, SplitText line reveals, curtain reveals on every plate, DrawSVG on hex icons and process beam, pinned scrubbed process (stage 1 plays on entry, 2–4 scrubbed), hero intro + ambient loops + mouse parallax, capabilities laser wipe, project hover, form focus feedback, footer wordmark rise + drift.

Original plan notes:
Hero: plate chamfer expansion, perforation holes scale out right to left, laser line draws with spark, masked H1 lines. Thread: scroll-progress heat line (desktop). Seams draw on enter. Capabilities: amber laser line wipes between plates (120 ms hover debounce). Projects: wipes, outlined numerals, parallax ≤8%. Process: pin +=400%, scrub 1, four staged reveals (desktop only; stacked on tablet/mobile). Footer: wordmark chars rise. All disabled under `prefers-reduced-motion`.

## Assets the owner must supply
Export from Figma page **"Assets — Export"**, frame "Website Assets — select all children and export". Select all child frames, Export (JPG, 1x), and put the files in `assets/images/` — names already match the code:
hero-weld, svc-structural (also used in About), svc-engineering (also used in About), svc-aluminum-glass, svc-cast-aluminum, svc-laser, svc-stainless, project-himalaya, project-awqaf, project-innovo-layan (.jpg). Two extra textures (texture-brushed-steel, texture-steel-extra) are exported too but not used yet.
Still needed from the owner: official logo (replace `assets/icons/logo-mark.svg`) and the 6 client logos. These Figma images are AI placeholders: swap for real project photography before launch.

## Round 1 feedback (done)
- Code had light sections not in the design. Fixed: all sections are carbon/gunmetal; light brushed-steel plates only in Clients, Why and the contact form. Fonts, sizes, hero layout, logo slashes, projects numerals, process labels, footer wordmark (weld image fill) aligned to Figma node 12:53.
- Uploaded images wired in and recompressed (16 MB to 2.4 MB, same names).

## Placeholders to fill
- Contact form has no backend: add an endpoint (e.g. Cloudflare Worker / form service) in `js/main.js` submit handler.
- Project descriptions, client logos, About copy supporting text (drafted from existing site facts — please review).
- "View all projects" currently points to #projects.

## Feedback list
(none yet)

Next step: owner supplies images/logo; then wire them, test GSAP animations in a real browser, connect the form.

## Feedback round (latest)
- Hero laser line removed; replaced by an interactive heat-torch canvas on the hero plate (js/hero-heat.js): a torch follows the weld seam, pointer/touch leaves a heat-tint trail that cools.
- Footer wordmark: fits on mobile (no scrub offset, no clipping). Header button offset bug fixed.
- Process illustration: PENDING APPROVAL. Two technically accurate options to be designed in Figma first; code unchanged until approved.
Next step: user approves a Process option in Figma, then build it.
- Client logos: 6 supplied logos converted to uniform off-white silhouettes (white/blue backgrounds removed, optical size normalised) in assets/images/clients/, wired into the Clients section. Process section stays as is (redesign dropped by client).
