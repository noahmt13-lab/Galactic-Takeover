# GALACTIC TAKEOVER

An orbital real-time strategy browser game inspired by *LEGO Star Wars: Battle Orders* and classic *Galcon*-style fleet conquest — featuring realistic procedural planets, Kuat-style 3D orbital shipyard rings, a Star Wars holographic UI, 3 upgradeable planet tiers, and 5 distinct starship classes.

## Quick Play (No Install Required)

1. Click the green **Code** button on GitHub and choose **Download ZIP** (or clone the repo):
   ```bash
   git clone https://github.com/noahmt13-lab/Galactic-Takeover.git
   ```
2. Extract the folder and double-click **`index.html`** (or **`play.bat`** on Windows).

No build tools, dependencies, or internet connection required — runs directly in any modern browser.

## Controls

- **Drag** from any cyan planet to a target planet to launch a fleet (drag through multiple friendly planets to **chain-select**).
- **Click** a friendly planet, then **click** or **right-click** a target to attack.
- **Double-click** a friendly planet (or press **`A`**) to select all your planets.
- **`1` / `2` / `3` / `4`** or **Mouse Wheel** — Set fleet dispatch percentage (`25%`, `50%`, `75%`, `100%`).
- **`U`** (or **UPGRADE** button) — Upgrade selected planet to **Tier II** (`18` ships) or **Tier III** (`36` ships).
- **`Space`** — Pause / Resume &bull; **`Tab`** — Toggle `1×` / `2×` speed &bull; **`R`** — Restart &bull; **`M`** — Mute audio.

## Planet Classes & Tiers

| Planet Class | Visual | Specialty |
| --- | --- | --- |
| **Core World** | Coruscant city-planet | Balanced output; unlocks Interceptors (T2) & Dreadnoughts (T3) |
| **Shipyard** | Kuat terrestrial + 3D orbital ring | **2×** fighter production; unlocks Shield-Breaker Bombers (T2+) |
| **Citadel** | Glacial fortress + hex shield | Regenerating deflector shield (`35%` less damage); Cruisers (T2) & Dreadnoughts (T3) |
| **Foundry** | Volcanic magma world | Produces Heavy Cruisers (T1–T2) & Dreadnoughts (T3) |
| **Relay Beacon** | Banded sapphire world | **+65%** fleet speed aura & fast Interceptors |

## Ship Classes

- **Fighter** (`1×`) — Standard starfighters (Vanguard twin-wing vs. Dominion dagger-wing).
- **Interceptor** (`1.25×`) — Ultra-fast dogfighter (`1.55×` bonus vs. enemy ships in space).
- **Bomber** (`2.3×`) — Bypasses Citadel shield reduction and drains shields at `2×` speed.
- **Heavy Cruiser** (`3.5×`) — Armored capital warship with triple engines.
- **Dreadnought** (`8×`) — Flagship with point-defense laser turrets that fire mid-flight and an arrival shockwave.
