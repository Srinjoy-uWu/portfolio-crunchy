# Portfolio — Design Specification (`DESIGN.md` v2.0)

> **Placeholder project name:** **Portfolio** (subject to final rename).  
> **Scope:** Personal portfolio only (non-commercial).

---

## 1. Product Vision & Principles

- **Dual-mode experience:** An **interactive 2.5D illustrated cultural city** (fictional Kolkata × Bhagalpur city with a Shantiniketan-inspired personal-history district) paired with an **equally prominent, fast conventional editorial portfolio**, plus a **tactile procedural 3D showcase** for inspecting projects and the resume.
- **Single source of truth:** Both modes and the 3D showcase read from one typed content layer (`src/content/*`). Zero duplicated profile, project, or milestone data.
- **Opening screen:** Gives equal visual weight to **Explore World** and **View Portfolio** (stacked cleanly on mobile `320–390px`). On mobile, the 2.5D world is **not preloaded** until tapped. Mode switching (`Quick Portfolio` / `Return to World`) is always one click away.
- **Content integrity:** Zero invented personal facts, school names, years, metrics, awards, or completed statuses. Unverified items stay clearly marked as placeholder until supplied.
- **Future extensibility:** Reserve a clean, lazy-loaded modular slot (e.g., inside `Playground` in Shantiniketan Para or a dedicated `Arcade` corner) so future mini-games can plug in later with zero weight on the main site.

### Out of Scope for v1
- User accounts, login, database, or custom admin dashboard.
- Comments / guestbook or heavy persistent backend state.
- Full-scale open-world game physics.
- Building all 7 districts before validating the **first vertical slice** (Opening Screen + Main Street + Bazaar + Core Portfolio).

---

## 2. Architecture & Rendering Stack

- **App Shell:** React + TypeScript + Vite.
- **2.5D Illustrated World:** Layered DOM / SVG / Canvas + **GSAP** (crisp text, native keyboard/screen-reader reachability, smooth pan/zoom/parallax, lightweight bundle).
- **Procedural 3D Project & Resume Showcase:** Lazy-loaded **Three.js** (tactile category-coded packaging & flippable 3D resume sheet sharing the exact terracotta/paper palette).
- **Icons:** `lucide-react` (single unified icon set; no emoji icons).
- **Optional Shaders:** `@canvas-ui/*` (MIT + Commons Clause v1.0, valid for non-commercial personal portfolio) for subtle river/grain/lighting effects if needed.
- **Backend Necessities:** Static typed data repo for v1 (clean seam for optional headless CMS later) + serverless contact form endpoint (email delivery, server-side validation, rate limiting, spam protection) + optional privacy-friendly analytics.

---

## 3. Visual Style Direction

- **Editorial Minimalism:** Generous whitespace, calm hierarchy, paper-like surfaces.
- **Tactile Paper & Stamp Skeuomorphism:** Subtle paper grain, stamped borders, vintage railway ticket cursor (desktop only), honest status stamps (`COMPLETED`, `ONGOING`, `PROTOTYPE`).
- **Brutalist Signboard Accents:** Bold, high-contrast block typographic anchors for district markers, Bazaar headers, and key actions.
- **Spatial UI Depth:** Tactile tilt, lighting, and inspection in the lazy-loaded 3D project & resume viewer.
- **Reactive Liquid Glass / Glassmorphism (HUD only):** Floating mini-map, location pill, time-of-day/sound toggles, and Quick Portfolio shortcut use cursor-tracking sheen and subtle blur — never static translucent boxes.

### Lighting & Time-of-Day System
- **Default:** Warm late-afternoon daylight.
- **District override:** **Riverfront** naturally leans into dusk / evening lantern glow.
- **Global Time-of-Day Toggle:** `Daylight` / `Dusk` / `Night` via CSS custom properties + subtle tint/lighting overlays so one asset set supports all moods.

---

## 4. Design Tokens

### 4.1 Color Palettes

**World Primary**
| Name | Hex | Use |
| :--- | :--- | :--- |
| Terracotta | `#A44E36` | Architecture, warm accents, roofs |
| Mustard | `#D6A34C` | Signage, market highlights, brass |
| Cream | `#EAD9BC` | Limewashed walls, light panels |
| Forest | `#365B49` | Foliage, shutters, doors |
| Indigo | `#283E48` | Deep shadows, contrast ink, river depth |

**Shantiniketan District**
| Name | Hex | Use |
| :--- | :--- | :--- |
| Red earth | `#9E4935` | Mud walls, ground path |
| Clay | `#B98259` | Facades, courtyard surfaces |
| Sand | `#D8C39B` | Sunlit plaster, highlights |
| Sage | `#798B62` | Trees, muted foliage |
| Wood | `#514334` | Doors, benches, structural beams |

**Conventional Portfolio**
| Name | Hex | Use |
| :--- | :--- | :--- |
| Deep green | `#172B28` | Dark structural surfaces, hero contrast |
| Paper | `#F6F1E7` | Primary light background |
| Accent | `#B65C3D` | Primary actions, links, active states |
| Gold | `#D5B778` | Secondary highlights, rules, seals |

### 4.2 Single Warm-Stone Grey Scale (One Undertone)
| Token | Hex | Use |
| :--- | :--- | :--- |
| `--stone-950` | `#1C1B18` | Primary dark ink |
| `--stone-800` | `#3A3832` | Strong secondary ink / UI borders |
| `--stone-600` | `#5E5B52` | Body muted text (≥4.5:1 on `#F6F1E7`) |
| `--stone-400` | `#8F8B80` | Disabled / subtle dividers |
| `--stone-200` | `#D7D1C5` | Hairline rules, skeleton bases |
| `--stone-100` | `#EAE5DA` | Subtle inset surfaces |

### 4.3 Typography
- **Display / Headings / District Titles:** *Fraunces* (expressive editorial serif, self-hosted WOFF2).
- **UI / Body / Labels:** *Plus Jakarta Sans* (clean humanist sans, `≥16px` body, `~1.5` line-height, `45–75ch` line length, weight `≥400` under `18px`).
- **Codes / IDs / Specs:** *JetBrains Mono* with `font-variant-numeric: slashed-zero tabular-nums`.
- **Pull quotes:** Curly quotes, `hanging-punctuation: first` with negative `text-indent` fallback.

### 4.4 Spacing, Accessibility & Motion
- **Spacing scale:** `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`.
- **Layout:** No horizontal scroll from `320px` upward; single-line button labels at `320px`; reserved aspect-ratio/dimensions to eliminate layout shift; colored shadows tinted toward `#172B28` or `#A44E36`.
- **Accessibility:** Semantic HTML, visible `:focus-visible` outlines using `#B65C3D` / `#D5B778`, `accent-color` matching palette, full keyboard reachability, `prefers-reduced-motion` support, contrast ≥4.5:1.
- **Motion tiers:**
  - Switches & buttons: `280–400ms` deliberate smooth easing with tactile hover/press/release.
  - Utility inputs: instant/snappy.
  - Dropdowns & loading states: `300–450ms`.
  - Major image/view transitions: directional wipes (`clip-path`) over plain opacity fades; cards grow into expanded views.
  - Icon morphs: subtle `filter: blur()` + scale/opacity cross-transition.

---

## 5. Cultural Accuracy & Asset Pipeline

- **One blended fictional city** (Kolkata × Bhagalpur) — never split across the river into two separate halves.
- **Shantiniketan Para:** Selected Santhali, Sohrai, and Khovar-inspired wall/courtyard treatments — never label generic motifs as authentic Santhali art.
- **Madhubani / Mithila:** Selected Bihar-inspired borders, packaging, signage.
- **Bengali alpana:** Entrances, thresholds, courtyards.
- **Bengal terracotta:** Selected heritage facades and ornament.
- **Bhagalpur silk:** Textiles, displays, packaging, Shilpa studio accents.
- **Hybrid assets:** AI-generated raster assets (locked to 2.5D angled/isometric perspective, top-left late-afternoon light, subtle grain, palette hexes) + owner's illustrations/photos + curated/procedural SVG & CSS art.

---

## 6. Procedural 3D Showcase Rules

- Category-coded procedural physical packaging in the exact world palette:
  - *AI & ML:* Indigo/Cream ink-patterned dossier or textured box.
  - *Software & Apps:* Paper-grid archival sleeve with stamped label.
  - *Engineering & Robotics:* Terracotta/Mustard blueprint tube or spec crate with dimensional-drawing accents.
  - *Hackathons & Experiments:* Compact kraft prototype box with wax/ink seal.
- Honest status stamps (`COMPLETED`, `ONGOING`, `PROTOTYPE`).
- Real `image` / `gallery` assets auto-upgrade the procedural cover when added to `src/content/projects.ts`.
- 3D Resume: tactile flippable paper sheet paired with direct View/Download PDF actions.

---

## 7. Shared Content Schema (`src/content/*`)

- `profile.ts` — public name (placeholder), intro, locality only
- `education.ts` — verified college/degree details
- `personalHistory.ts` — Shantiniketan Para (Home, School 1–5 / 6–8 / 9–10 / 11–12, Playground, Memory Lane)
- `projects.ts` — single source for Bazaar 3D packages & Conventional Portfolio cards (candidates: `SIGNAL DESK`, `UNDER A ROOF`, `LARP IT TILL YOU MAKE IT` — statuses & links unverified until confirmed)
- `skills.ts` — separates *Demonstrated* vs *Currently Learning*
- `creativeWork.ts` — Shilpa gallery
- `socialLinks.ts` — verified URLs only
- `futurePlans.ts` — Riverfront aspirations (explicitly marked as goals)
