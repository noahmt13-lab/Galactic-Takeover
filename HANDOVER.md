# Handover — GALACTIC TAKEOVER

## Overview
**Galactic Takeover** is a zero-dependency HTML5 Canvas orbital real-time strategy game inspired by *LEGO Star Wars: Battle Orders* (2012) and *Galcon*. It features realistic procedural planets, Kuat-style 3D metallic orbital shipyard rings, a Star Wars: The Old Republic (SWTOR)-inspired holographic cyan/gold UI, 3 upgradeable planet tiers, 5 distinct starship classes, mid-flight dogfights, and a procedural Web Audio sound engine.

- **Local folder:** `D:\browser rts` (kept completely separate from `D:\Dungeon Depths`)
- **GitHub repo:** `https://github.com/noahmt13-lab/Galactic-Takeover.git` (branch `main`, pushed at `feb3f28`)
- **Runtime:** Pure HTML / CSS / classic `<script>` JS — works offline by opening `index.html` directly or via any static HTTP server (e.g. `python -m http.server 8765`). No build step or external dependencies.

---

## File Map

| File | Responsibility |
| --- | --- |
| `index.html` | Full-viewport `#gameCanvas`, top command HUD (sector, timer, planet/ship counts, power bar, pause, `1×`/`2×` speed, audio, restart, menu), bottom tactical console (`25/50/75/100%`, `SELECT ALL`, `UPGRADE`, selection readout, planet legend), hover `#tooltip`, title & victory/defeat overlays. |
| `style.css` | SWTOR-inspired holographic UI: `.frame` draws every panel (`::before` glowing edge + `::after` inset glass sharing one `--shape` polygon), gold header tabs, hotkey action slots (`data-key`), stat-row tooltip. |
| `audio.js` | `window.soundEngine` — procedural Web Audio API synth SFX (`select`, `launch`, `laser`, `impact`, `capture`, `victory`, `toggleMute`). |
| `maps.js` | `window.SECTOR_MAPS` (5 hand-crafted balanced sectors with tiered objectives) + `window.generateRandomMap()` (point-symmetric procedural skirmish generator). |
| `art.js` | `window.GameArt` — all baked artwork, cached in offscreen canvases: per-pixel sphere-mapped planets (`planetTexture`, one entry per class in `BIOMES`), Citadel shield (`shieldTexture`), ship sprites per class/faction (`shipSprite`; `rebel` = player & neutral, `imperial` = enemy), orbital platforms (`stationSprite`), `nebula` backdrop, class insignia (`ICONS`). Loads before `game.js`. |
| `game.js` | Full game loop, simulation, AI, input, and per-frame drawing: `drawPlanet`, `drawNameplate` (count, tier chevrons, elite build bar), 2-pass 3D shipyard ring (`drawShipyardRing`), `drawOrbiters`/`drawStations` (far half behind the globe), `drawShips`. |
| `play.bat` | Windows shortcut that opens `index.html` in the default browser. |
| `README.md` | Player-facing quick-start, controls, and planet/ship reference. |

---

## Core Systems in `game.js`

### 1. Planet Classes (`PLANET_TYPES`) & Procedural Biomes (`GameArt.planetTexture`)
Each planet gets a cached `256x256` texture (`p.texture`) shaded per pixel on a sphere: noise terrain, relief, terminator, city/lava emission and atmosphere halo:
- **`core` (Core World):** Coruscant-style ecumenopolis (dark metallic globe with golden city lights & transit rings + blue sunlit cloud limb). Balanced output; unlocks Interceptors (T2) and Dreadnoughts (T3).
- **`shipyard` (Shipyard):** Kuat-style lush emerald/ocean terrestrial planet with swirling clouds and a **two-pass 3D segmented metallic orbital shipyard ring** (`drawShipyardRing(p, false)` behind sphere, `drawShipyardRing(p, true)` in front) with docking spires and blinking lights. `2×` fighter output, `0.85×` defense; unlocks Bombers (T2+).
- **`shield` (Citadel):** Glacial ice fortress inside a hex-lattice deflector bubble. Regenerating `shieldHp` grants `35%` incoming damage reduction (unless hit by shield-breaking Bombers/Dreadnoughts); unlocks Cruisers (T2) and Dreadnoughts (T3).
- **`foundry` (Foundry):** Volcanic basalt world veined with molten magma rivers. Produces Cruisers (T1–T2) and Dreadnoughts (T3).
- **`relay` (Relay Beacon):** Banded sapphire world with expanding radar pulse rings. Grants `+65%` fleet speed aura within `p.relayRange` and builds Interceptors (T1+).

### 2. Planet Tiers (`TIER_CONFIG`)
- **Tier I (Outpost):** `1.0×` prod / `1.0×` cap — upgrade to Tier II costs `18` ships.
- **Tier II (Starbase):** `1.45×` prod / `1.35×` cap — 2 chevrons + orbital platform; upgrade to Tier III costs `36` ships.
- **Tier III (Capital):** `1.95×` prod / `1.75×` cap — 3 chevrons + second orbital platform.
- Triggered via bottom-bar `UPGRADE` button or `U` hotkey (`upgradeSelectedPlanets` / `upgradePlanet`). Captured owned planets drop 1 tier (min Tier 1).

### 3. Ship Classes (`SHIP_CLASSES` & `drawShip`)
Each planet tracks regular fighters in `p.ships` and elite ships in `p.specials = { interceptor, bomber, cruiser, dreadnought }`, built via `getSpecialProduction(type, tier)`:
1. **`fighter`** (`1` pow, `152` spd) — Player: X-wing-style twin-wing fighter; Enemy: TIE-interceptor-style dagger-wing fighter.
2. **`interceptor`** (`1.25` pow, `228` spd, `1.55×` dogfight mult) — Needle-nose delta dart.
3. **`bomber`** (`2.3` pow, `122` spd, `shieldBreak: true`) — Twin-pod ordnance bomber; bypasses Citadel shield reduction & drains shields `2×` faster.
4. **`cruiser`** (`3.5` pow, `108` spd) — Armored wedge capital warship with triple thrusters.
5. **`dreadnought`** (`8.0` pow, `82` spd, `shieldBreak: true`, `turret: true`) — Massive twin-prow flagship with 4 engines, mid-flight point-defense laser turrets (range `82px`), and arrival shockwave.

### 4. AI (`DIFFICULTY` & `updateAI`)
- Tuned to be calm and readable: `3.2s` opening grace period (`aiTimer = 3.2`), decision cadence `4.4s` (Cadet) / `2.8s` (Commander) / `1.7s` (Admiral), minimum `14` power before attacking, and occasional rear-planet tier upgrades.

### 5. Controls
- **Drag** from friendly planet to target (drag through multiple friendly planets to chain-select).
- **Click** friendly planet then click/right-click target.
- **Double-click** friendly planet or press **`A`** (or `SELECT ALL` button) to select all friendly planets.
- **`1`/`2`/`3`/`4`** or **mouse wheel** for dispatch ratio (`25%`–`100%`).
- **`U`** upgrade selected planet(s), **`Space`** pause/resume, **`Tab`** `1×`/`2×` speed, **`R`** restart, **`M`** mute, **`Esc`** menu.

---

## Verification & Workflow
- Syntax check: `node --check "D:\browser rts\game.js"` (also `art.js`, `audio.js`, `maps.js`).
- Local preview: `python -m http.server 8765` in `D:\browser rts` → `http://127.0.0.1:8765/`.
- Note: `HANDOVER.md` was created locally after commit `feb3f28`; commit/push if you want it tracked in GitHub.

## Suggested Next Ideas
- Space hazards from *Battle Orders*: black holes (gravity wells / ship pull), asteroid belts (pathing / slow zones), nebula stealth/slow clouds.
- Planetary rally/supply lines (auto-route production from rear planets to front-line worlds).
- Hero flagships or faction special abilities on cooldown (EMP pulse, orbital strike, hyperspace jump).
- Enable GitHub Pages on `main` root so the repo is directly playable online.
