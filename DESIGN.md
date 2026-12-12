# DESIGN.md: Portfolio Aruvi ("Circuits & Pixels")

## Identity & Brief
- **Owner:** Aruvi (S1 Teknik Elektro Semester 5, Universitas Telkom; Visual Editor for VTuber and creator ecosystem)
- **Positioning:** 50:50 hybrid portfolio ("Circuits & Pixels") serving both engineering recruiters/lecturers and VTuber/content creator clients.
- **Mood:** Tactile creative workspace, expressive editorial scrapbook, and creative-tool meta-UI (After Effects timeline + PCB schematic grid).
- **Dial:** ENERGY 3 / RHYTHM 3 / MOTION 2
- **Identity Motif:** Transform bounding box with After Effects keyframe diamonds and PCB circuit node pins, repeated across Hero typography, About Me photo frame, and flagship work markers.

## Color Palette (WCAG AA Verified)
Limit active palette to 2 core colors + 1 deliberate accent + neutrals:
- **Neutral Dark Canvas:** `#124559` (Deep Blueprint Teal for Hero desk backdrop and About Me cutting-mat grid; `#FFFFFF` text = 10.39:1 PASS)
- **Neutral Paper Surface:** `#FFFFFF` (Main cards, About Me scrapbook card, spec sheets, modals; `#18181B` ink = 17.72:1 PASS)
- **Neutral Ink:** `#18181B` (Primary text on light surfaces)
- **Neutral Muted Ink:** `#52525B` (Secondary metadata on light surfaces = 7.73:1 PASS)
- **Core 1 (Engineering / Circuits):** `#047857` on light surfaces (5.48:1 PASS) and `#5EEAD4` on dark `#124559` canvas (7.02:1 PASS)
- **Core 2 (Creative / Motion):** `#4338CA` (After Effects Indigo-Violet; `#FFFFFF` text = 7.90:1 PASS)
- **Single Deliberate Accent:** `#E11D48` (Ribbon Crimson, matched to the red ribbon tie in `bg alpha.png`; `#FFFFFF` text = 4.70:1 PASS). Reserved for primary CTAs, About Me accent border, and active focus highlights.

## Typography (Strictly 2 Fonts)
- **Display / Chunky Headings:** `Fredoka` (600, 700) for playful geometric weight mirroring the reference's cutout display lettering ("PORTFOLIO", "ARUVI", and section headings).
- **Body, Bio, UI & Specs:** `DM Sans` (400, 500, 600, 700) across all body copy, the About Me bio card, navigation, badges, and technical readouts (using `tabular-nums` for aligned specs and timecodes, with zero typewriter/monospace fonts).
- **Fluid Scale:** Use `clamp()` for headings and body text so typography scales smoothly across viewports and survives 200% zoom without clipping.

## Surface, Radius, Elevation & Texture
- **Grid Texture:** Blueprint/composition grid (`#124559` base with subtle lighter grid lines) used exclusively on Hero and About Me backdrops to anchor the AE composition / PCB schematic identity.
- **Border Radius Hierarchy:**
  - Large structural cards (About Me, Lead Project): `24px`
  - Standard interactive cards and buttons: `12px`
  - Category pills and filter chips only: `999px`
- **Elevation:** Flat surfaces with crisp `2px solid` borders by default. Drop shadow reserved strictly for elevated paper/sticker layers (About Me card and floating AE toolbar).
- **Glassmorphism & Glow:** At most 1 subtle translucent element (floating AE toolbar over photo collage). Zero decorative page-wide glow.

## Section Rhythm (6 Sections, RHYTHM 3)
1. **Hero (`#hero`):** Full-bleed illustrated/CSS-crafted Hybrid Workbench with chunky `PORTFOLIO` / `ARUVI` display type, transform bounding box, dual-track badges (`ELECTRICAL ENG.` & `VISUAL EDITOR`), and two specific CTAs (`Lihat Proyek Elektro`, `Lihat Reel Visual Editor`).
2. **About Me (`#about`):** Asymmetric 60/40 scrapbook card on `#124559` blueprint grid. Left: stacked pill tags (`HELLO,` `MY NAME` `IS`), mixed-style `ARUVI` display letters, dashed `IBM Plex Mono` bio box, real social links. Right: overlapping viewfinder/polaroid frame with `bg alpha.png` popping out above and below the frame, paired with floating AE toolbar.
3. **Selected Works (`#works`):** Filter tabs (`All`, `Engineering`, `Creative`) with a wide 2-column-internal Flagship Lead Card followed by a 2-column secondary grid. Must include explicit Loading, Empty, and Error UI states.
4. **Creative Services (`#services`):** Horizontal Render Queue spec rows for MV Covers & PVs (`1080p / 4K 60FPS`), Stinger Transitions (`WebM Alpha / MOV`), and Stream Asset Packs (`PNG / WebM / PSD`).
5. **Competencies & Tech Stack (`#skills`):** Asymmetric 55/45 Control Panel. Left: 6 Teknik Elektro competencies as calibrated horizontal signal meters (matching README levels, no fabricated percentages). Right: 4 grouped tooling trays (Embedded & Control, Programming & CV, Creative & Post-Production, Dev Env).
6. **Contact & Footer (`#contact`):** Compact dual-path contact desk (Engineering & Academic vs VTuber & Creator Commissions).

## Motion & Interaction (MOTION 2)
- No endless pulsing, floating, or bouncing loops.
- Triggered motion only: hover/focus micro-reaction on transform handles, smooth tab filter transitions, hover/tap preview on creative works, and scroll-reveal entrance that respects `prefers-reduced-motion`.
- Keyboard accessibility: logical Tab order, Enter/Space activation, Escape closes modals/drawers, high-contrast `:focus-visible` outlines (`>= 3:1`).

## Responsive Breakpoints (3 Real States)
- **Mobile (`< 640px`):** Single column, `auto` section heights (no `100vh` traps), compact sticky bar with labeled `Menu` button, minimum `44x44px` tap targets with `>= 8px` spacing, tap equivalents for hover previews, zero horizontal overflow.
- **Tablet (`640px - 1024px`):** 2-column balanced grids, 55/45 About Me split, compact horizontal nav.
- **Desktop (`> 1024px`):** Full asymmetric workbench hero, 60/40 About Me pop-out composition, 55/45 Control Panel.

## Assets & Content Honesty
- **Confirmed Asset:** `bg alpha.png` (transparent full-body portrait of Aruvi).
- **Placeholders:** Any unprovided project media, links, or commission status must be explicitly labeled `[REAL DATA]` or `Coming soon`, never fabricated.
