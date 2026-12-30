// SOLARIS // COMMAND — Core Simulation, AI & Sleek Sci-Fi Renderer
// Zero external dependencies. Runs directly in any modern browser.

(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hud = document.getElementById("hud");
  const bottomBar = document.getElementById("bottomBar");
  const titleScreen = document.getElementById("titleScreen");
  const endScreen = document.getElementById("endScreen");
  const sectorLabel = document.getElementById("sectorLabel");
  const timerLabel = document.getElementById("timerLabel");
  const playerPlanetsEl = document.getElementById("playerPlanets");
  const enemyPlanetsEl = document.getElementById("enemyPlanets");
  const playerCountEl = document.getElementById("playerCount");
  const enemyCountEl = document.getElementById("enemyCount");
  const powerFillPlayer = document.getElementById("powerFillPlayer");
  const powerFillEnemy = document.getElementById("powerFillEnemy");
  const selectionStatusEl = document.getElementById("selectionStatus");
  const btnPause = document.getElementById("btnPause");
  const btnSpeed = document.getElementById("btnSpeed");
  const btnUpgrade = document.getElementById("btnUpgrade");
  const tooltip = document.getElementById("tooltip");

  const FACTION = {
    player: {
      name: "Vanguard",
      primary: "#38e8ff",
      glow: "rgba(56, 232, 255, 0.55)",
      dim: "rgba(56, 232, 255, 0.16)",
      core: "#e8fbff",
      dark: "#0c3547",
    },
    enemy: {
      name: "Dominion",
      primary: "#ff3b5c",
      glow: "rgba(255, 59, 92, 0.55)",
      dim: "rgba(255, 59, 92, 0.16)",
      core: "#ffe8ec",
      dark: "#47111e",
    },
    neutral: {
      name: "Unclaimed",
      primary: "#8fa3bf",
      glow: "rgba(143, 163, 191, 0.35)",
      dim: "rgba(143, 163, 191, 0.12)",
      core: "#dce6f2",
      dark: "#1d2736",
    },
  };

  const PLANET_TYPES = {
    core: {
      label: "Core World",
      desc: "Balanced ship output & garrison",
      accent: null,
      prodMult: 1.0,
      capMult: 1.0,
      defenseMult: 1.0,
      relayRadius: 0,
      cruiserInterval: 0,
    },
    shipyard: {
      label: "Shipyard",
      desc: "2× fighter production • Light armor",
      accent: "#ffb838",
      prodMult: 2.0,
      capMult: 1.15,
      defenseMult: 0.85,
      relayRadius: 0,
      cruiserInterval: 0,
    },
    shield: {
      label: "Citadel",
      desc: "Deflector shield • 35% less damage",
      accent: "#3ef2a8",
      prodMult: 0.88,
      capMult: 1.1,
      defenseMult: 1.35,
      relayRadius: 0,
      cruiserInterval: 0,
    },
    foundry: {
      label: "Foundry",
      desc: "Builds Heavy Cruisers (3× power)",
      accent: "#b178ff",
      prodMult: 0.82,
      capMult: 1.0,
      defenseMult: 1.05,
      relayRadius: 0,
      cruiserInterval: 6.5,
    },
    relay: {
      label: "Relay Beacon",
      desc: "+65% fleet speed aura nearby",
      accent: "#70b8ff",
      prodMult: 0.9,
      capMult: 0.9,
      defenseMult: 0.95,
      relayRadius: 240,
      cruiserInterval: 0,
    },
  };

  const SHIP_CLASSES = {
    fighter: {
      label: "Fighter",
      power: 1,
      hp: 1,
      speed: 152,
      size: 5.0,
      orbitSize: 4.6,
      dogfightMult: 1.0,
      shieldBreak: false,
      color: null,
    },
    interceptor: {
      label: "Interceptor",
      power: 1.25,
      hp: 1.25,
      speed: 228,
      size: 5.5,
      orbitSize: 5.0,
      dogfightMult: 1.55,
      shieldBreak: false,
      color: "#8ce2ff",
    },
    bomber: {
      label: "Bomber",
      power: 2.3,
      hp: 1.9,
      speed: 122,
      size: 6.5,
      orbitSize: 5.8,
      dogfightMult: 0.85,
      shieldBreak: true,
      color: "#ffd166",
    },
    cruiser: {
      label: "Cruiser",
      power: 3.5,
      hp: 3.5,
      speed: 108,
      size: 8.6,
      orbitSize: 7.4,
      dogfightMult: 1.15,
      shieldBreak: false,
      color: "#e2baff",
    },
    dreadnought: {
      label: "Dreadnought",
      power: 8.0,
      hp: 8.0,
      speed: 82,
      size: 12.6,
      orbitSize: 10.2,
      dogfightMult: 1.35,
      shieldBreak: true,
      turret: true,
      color: "#ffffff",
    },
  };

  const SPECIAL_KEYS = ["interceptor", "bomber", "cruiser", "dreadnought"];

  const TIER_CONFIG = {
    1: { roman: "I", name: "Outpost", prodMult: 1.0, capMult: 1.0, upgradeCost: 18 },
    2: { roman: "II", name: "Starbase", prodMult: 1.45, capMult: 1.35, upgradeCost: 36 },
    3: { roman: "III", name: "Capital", prodMult: 1.95, capMult: 1.75, upgradeCost: 0 },
  };

  function getSpecialProduction(type, tier) {
    if (type === "relay") {
      return { shipClass: "interceptor", interval: tier === 3 ? 3.4 : tier === 2 ? 4.8 : 6.4, cap: 3 + tier * 2 };
    }
    if (type === "shipyard") {
      if (tier >= 2) return { shipClass: "bomber", interval: tier === 3 ? 5.0 : 6.8, cap: 2 + tier };
      return null;
    }
    if (type === "shield") {
      if (tier === 3) return { shipClass: "dreadnought", interval: 13.5, cap: 2 };
      if (tier === 2) return { shipClass: "cruiser", interval: 7.4, cap: 4 };
      return null;
    }
    if (type === "foundry") {
      if (tier === 3) return { shipClass: "dreadnought", interval: 10.5, cap: 3 };
      return { shipClass: "cruiser", interval: tier === 2 ? 5.0 : 6.8, cap: 4 + tier };
    }
    // Core world
    if (tier === 3) return { shipClass: "dreadnought", interval: 13.0, cap: 2 };
    if (tier === 2) return { shipClass: "interceptor", interval: 5.8, cap: 5 };
    return null;
  }

  function planetPower(p) {
    let total = p.ships;
    for (const k of SPECIAL_KEYS) {
      total += (p.specials[k] || 0) * SHIP_CLASSES[k].power;
    }
    return total;
  }

  function planetSpecialCount(p) {
    let n = 0;
    for (const k of SPECIAL_KEYS) n += p.specials[k] || 0;
    return n;
  }

  function applyPlanetStats(p) {
    const cfg = PLANET_TYPES[p.type] || PLANET_TYPES.core;
    const tCfg = TIER_CONFIG[p.tier] || TIER_CONFIG[1];
    p.maxShips = Math.round((p.baseR * 1.65 + 18) * cfg.capMult * tCfg.capMult);
    const baseProd = 0.62 + (p.baseR - 24) * 0.032;
    p.prodRate = baseProd * cfg.prodMult * tCfg.prodMult;
    p.shieldMax = p.type === "shield" ? 100 * (1 + (p.tier - 1) * 0.4) : 0;
    if (p.shieldHp > p.shieldMax) p.shieldHp = p.shieldMax;
  }

  function upgradePlanet(p) {
    if (!p || p.owner === "neutral" || p.tier >= 3) return false;
    const cost = TIER_CONFIG[p.tier].upgradeCost;
    if (p.ships < cost) return false;
    p.ships -= cost;
    p.tier += 1;
    applyPlanetStats(p);
    const sp = getSpecialProduction(p.type, p.tier);
    if (sp) p.specTimer = sp.interval * 0.45;
    p.capturePulse = 1.0;
    if (p.type === "shield") p.shieldHp = p.shieldMax;

    shockwaves.push({
      x: p.x,
      y: p.y,
      r: p.r * 0.7,
      maxR: p.r * 2.8,
      color: "#ffb838",
      alpha: 0.9,
      speed: 230,
    });
    spawnBurst(p.x, p.y, "#ffb838", 18, 140);
    window.soundEngine.capture(p.owner === "player");
    return true;
  }

  const DIFFICULTY = {
    cadet: { aiInterval: 4.4, aiProdMult: 0.72, aiAggro: 0.58, aiStartBonus: 0 },
    commander: { aiInterval: 2.8, aiProdMult: 0.88, aiAggro: 0.72, aiStartBonus: 0 },
    admiral: { aiInterval: 1.7, aiProdMult: 1.05, aiAggro: 0.86, aiStartBonus: 4 },
  };

  // Viewport & State
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let mode = "title"; // 'title' | 'playing' | 'ended'
  let difficulty = "commander";
  let selectedMapKey = "0";
  let currentMapIndex = 0;
  let sendRatio = 0.5;
  let paused = false;
  let gameSpeed = 1;
  let gameTime = 0;
  let matchTime = 0;
  let fleetsSent = 0;
  let planetsCaptured = 0;
  let screenShake = 0;

  // World entities
  let planets = [];
  let ships = [];
  let particles = [];
  let lasers = [];
  let shockwaves = [];
  let stars = [];

  // Input / Camera parallax
  const pointer = { x: 0, y: 0, down: false, dragOrigin: null, button: 0 };
  const selectedIds = new Set();
  let hoveredPlanet = null;
  let lastClickTime = 0;
  let lastClickPlanetId = -1;
  let aiTimer = 1.0;

  // Parallax offset
  const cam = { ox: 0, oy: 0 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (stars.length === 0) initStars();
    layoutPlanets();
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < 190; i++) {
      const layer = Math.random();
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.6 + layer * 1.6,
        alpha: 0.2 + layer * 0.65,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
        depth: 0.3 + layer * 0.9,
        tint: Math.random() > 0.85 ? "#9eeeff" : Math.random() > 0.9 ? "#ffc4d0" : "#e6f0ff",
      });
    }
  }

  function worldScale() {
    const usableW = Math.max(320, width - 90);
    const usableH = Math.max(260, height - 150);
    return {
      cx: width * 0.5,
      cy: height * 0.5,
      sx: usableW * 0.48,
      sy: usableH * 0.72,
      rScale: Math.min(usableW / 1180, usableH / 640),
    };
  }

  function layoutPlanets() {
    if (!planets.length) return;
    const { cx, cy, sx, sy, rScale } = worldScale();
    const clampedR = Math.max(0.66, Math.min(1.18, rScale));
    for (const p of planets) {
      p.x = cx + p.nx * sx;
      p.y = cy + p.ny * sy;
      p.r = p.baseR * clampedR;
      p.relayRange = (PLANET_TYPES[p.type].relayRadius || 0) * Math.max(0.75, clampedR);
    }
  }

  function createPlanet(def, idx) {
    const cfg = PLANET_TYPES[def.type] || PLANET_TYPES.core;
    const tier = Math.max(1, Math.min(3, def.tier || 1));
    const p = {
      id: idx,
      nx: def.x,
      ny: def.y,
      baseR: def.r,
      x: 0,
      y: 0,
      r: def.r,
      owner: def.owner,
      type: def.type,
      tier,
      ships: def.ships + (def.owner === "enemy" ? DIFFICULTY[difficulty].aiStartBonus : 0),
      specials: {
        interceptor: def.type === "relay" && def.owner !== "neutral" ? 1 : 0,
        bomber: 0,
        cruiser: def.type === "foundry" && def.owner !== "neutral" ? 1 : 0,
        dreadnought: 0,
      },
      maxShips: 50,
      prodRate: 1,
      specTimer: 3.5,
      shieldHp: def.type === "shield" ? 100 : 0,
      shieldMax: def.type === "shield" ? 100 : 0,
      relayRange: cfg.relayRadius,
      hitFlash: 0,
      capturePulse: 0,
      orbitTilt: (Math.random() - 0.5) * 0.45,
      ringAngle: Math.random() * Math.PI * 2,
      shipyardTilt: (Math.random() - 0.5) * 0.32,
      phase: Math.random() * Math.PI * 2,
      texture: buildPlanetTexture(def.type, idx * 97 + Math.round(def.r * 13)),
      orbiters: [],
    };
    applyPlanetStats(p);
    const sp = getSpecialProduction(p.type, p.tier);
    if (sp) p.specTimer = sp.interval * 0.55;
    syncOrbiters(p);
    return p;
  }

  function syncOrbiters(p) {
    const desired = {
      fighter: Math.min(22, Math.ceil(Math.max(0, p.ships) / 2.5)),
      interceptor: Math.min(5, p.specials.interceptor),
      bomber: Math.min(4, p.specials.bomber),
      cruiser: Math.min(4, p.specials.cruiser),
      dreadnought: Math.min(3, p.specials.dreadnought),
    };

    const counts = { fighter: 0, interceptor: 0, bomber: 0, cruiser: 0, dreadnought: 0 };
    for (let i = p.orbiters.length - 1; i >= 0; i--) {
      const cls = p.orbiters[i].shipClass;
      if (counts[cls] < desired[cls]) {
        counts[cls]++;
      } else {
        p.orbiters.splice(i, 1);
      }
    }

    const allClasses = ["dreadnought", "cruiser", "bomber", "interceptor", "fighter"];
    for (const cls of allClasses) {
      while (counts[cls] < desired[cls]) {
        const isHeavy = cls === "cruiser" || cls === "dreadnought";
        const isFast = cls === "interceptor";
        p.orbiters.push({
          angle: Math.random() * Math.PI * 2,
          speed:
            (cls === "dreadnought" ? 0.36 : isHeavy ? 0.56 : isFast ? 1.55 : 0.95 + Math.random() * 0.4) *
            (Math.random() > 0.5 ? 1 : -1),
          dist: 1.32 + Math.random() * 0.46 + (cls === "dreadnought" ? 0.28 : isHeavy ? 0.14 : 0),
          tilt: (Math.random() - 0.5) * 0.65,
          shipClass: cls,
          trail: [],
        });
        counts[cls]++;
      }
    }
  }

  function loadMap(key) {
    let mapDef;
    if (key === "random") {
      mapDef = window.generateRandomMap();
    } else {
      currentMapIndex = Math.max(0, Math.min(window.SECTOR_MAPS.length - 1, parseInt(key, 10) || 0));
      mapDef = window.SECTOR_MAPS[currentMapIndex];
    }

    planets = mapDef.planets.map((d, i) => createPlanet(d, i));
    ships = [];
    particles = [];
    lasers = [];
    shockwaves = [];
    selectedIds.clear();
    hoveredPlanet = null;
    pointer.down = false;
    matchTime = 0;
    fleetsSent = 0;
    planetsCaptured = 0;
    aiTimer = 3.2;
    sectorLabel.textContent = mapDef.short;
    layoutPlanets();
  }

  function startMatch(key = selectedMapKey) {
    window.soundEngine.unlock();
    selectedMapKey = key;
    loadMap(key);
    mode = "playing";
    paused = false;
    btnPause.textContent = "PAUSE";
    btnPause.classList.remove("active");
    titleScreen.classList.add("hidden");
    endScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    bottomBar.classList.remove("hidden");
    window.soundEngine.select();
  }

  function showMenu() {
    mode = "title";
    hud.classList.add("hidden");
    bottomBar.classList.add("hidden");
    endScreen.classList.add("hidden");
    tooltip.classList.add("hidden");
    titleScreen.classList.remove("hidden");
  }

  function endMatch(playerWon) {
    if (mode !== "playing") return;
    mode = "ended";
    hud.classList.add("hidden");
    bottomBar.classList.add("hidden");
    tooltip.classList.add("hidden");
    endScreen.classList.remove("hidden");

    const mins = String(Math.floor(matchTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(matchTime % 60)).padStart(2, "0");
    document.getElementById("statTime").textContent = `${mins}:${secs}`;
    document.getElementById("statFleets").textContent = String(fleetsSent);
    document.getElementById("statCaptured").textContent = String(planetsCaptured);

    const endEyebrow = document.getElementById("endEyebrow");
    const endTitle = document.getElementById("endTitle");
    const btnNext = document.getElementById("btnNextSector");

    if (playerWon) {
      endEyebrow.textContent = "SECTOR SECURED";
      endTitle.textContent = "VICTORY";
      endTitle.classList.remove("defeat");
      btnNext.classList.remove("hidden");
    } else {
      endEyebrow.textContent = "FLEET LOST";
      endTitle.textContent = "DEFEAT";
      endTitle.classList.add("defeat");
      btnNext.classList.add("hidden");
    }
    window.soundEngine.victory(playerWon);
  }

  // Relay speed aura check
  function isSpeedBoosted(x, y, owner) {
    for (const p of planets) {
      if (p.type === "relay" && p.owner === owner) {
        if (Math.hypot(x - p.x, y - p.y) <= p.relayRange) return true;
      }
    }
    return false;
  }

  // Launch fleet from source planet to target planet
  function launchFleet(from, to, ratio = sendRatio) {
    if (!from || !to || from.id === to.id) return 0;
    if (from.owner === "neutral") return 0;

    const sendFighters = Math.floor(from.ships * ratio);
    const sendSpecials = {};
    let totalSpecials = 0;
    for (const k of SPECIAL_KEYS) {
      const avail = from.specials[k] || 0;
      const cnt = avail > 0 ? Math.max(ratio >= 0.5 ? 1 : 0, Math.floor(avail * Math.min(1, ratio + 0.15))) : 0;
      sendSpecials[k] = Math.min(avail, cnt);
      totalSpecials += sendSpecials[k];
    }
    if (sendFighters < 1 && totalSpecials < 1) return 0;

    from.ships -= sendFighters;
    for (const k of SPECIAL_KEYS) from.specials[k] -= sendSpecials[k];

    const baseAngle = Math.atan2(to.y - from.y, to.x - from.x);
    const owner = from.owner;

    const spawnShip = (shipClass, idx, total, overridePower = null) => {
      const sc = SHIP_CLASSES[shipClass];
      const spread = (Math.random() - 0.5) * 0.9;
      const offsetDist = from.r * (0.95 + Math.random() * 0.3);
      const sx = from.x + Math.cos(baseAngle + spread) * offsetDist;
      const sy = from.y + Math.sin(baseAngle + spread) * offsetDist;
      const baseSpeed = sc.speed + (shipClass === "fighter" ? (Math.random() - 0.5) * 24 : 0);
      const curveSign = (idx % 2 === 0 ? 1 : -1) * (0.35 + Math.random() * 0.5);
      const pow = overridePower !== null ? overridePower : sc.power;
      const hp = overridePower !== null ? overridePower : sc.hp;
      ships.push({
        owner,
        shipClass,
        x: sx,
        y: sy,
        vx: Math.cos(baseAngle + spread * 0.5) * baseSpeed,
        vy: Math.sin(baseAngle + spread * 0.5) * baseSpeed,
        targetId: to.id,
        speed: baseSpeed,
        power: pow,
        hp,
        curve: curveSign * (total > 1 ? 1 : 0.2),
        boosted: from.type === "relay",
        turretCooldown: 0.35,
        trail: [{ x: sx, y: sy }],
      });
    };

    const total = sendFighters + totalSpecials;
    if (sendFighters > 45) {
      const chunks = 40;
      const basePow = Math.floor(sendFighters / chunks);
      let rem = sendFighters - basePow * chunks;
      for (let i = 0; i < chunks; i++) {
        const pow = basePow + (rem-- > 0 ? 1 : 0);
        spawnShip("fighter", i, chunks, pow);
      }
    } else {
      for (let i = 0; i < sendFighters; i++) spawnShip("fighter", i, total);
    }

    let powerSent = sendFighters;
    for (const k of SPECIAL_KEYS) {
      for (let i = 0; i < sendSpecials[k]; i++) {
        spawnShip(k, i, total);
        powerSent += SHIP_CLASSES[k].power;
      }
    }

    shockwaves.push({
      x: from.x,
      y: from.y,
      r: from.r * 0.9,
      maxR: from.r * 1.65,
      color: FACTION[owner].primary,
      alpha: 0.45,
      speed: 180,
    });

    if (owner === "player") {
      fleetsSent++;
    }
    window.soundEngine.launch(powerSent, owner === "player");
    return powerSent;
  }

  function spawnBurst(x, y, color, count = 8, speed = 90) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.35 + Math.random() * 0.85) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0.28 + Math.random() * 0.34,
        maxLife: 0.62,
        size: 1.5 + Math.random() * 2.2,
        color,
      });
    }
  }

  function applyShipArrival(ship, planet) {
    const sc = SHIP_CLASSES[ship.shipClass] || SHIP_CLASSES.fighter;
    if (ship.owner === planet.owner) {
      if (ship.shipClass !== "fighter") {
        planet.specials[ship.shipClass] = (planet.specials[ship.shipClass] || 0) + 1;
      } else {
        planet.ships = Math.min(planet.maxShips * 1.35, planet.ships + ship.power);
      }
      planet.capturePulse = Math.max(planet.capturePulse, 0.25);
      return;
    }

    const cfg = PLANET_TYPES[planet.type];
    let attackPower = ship.power;
    let shieldedHit = false;

    if (planet.type === "shield" && planet.owner !== "neutral" && planet.shieldHp > 0) {
      const shieldDrain = sc.shieldBreak ? attackPower * 12 : attackPower * 6;
      planet.shieldHp = Math.max(0, planet.shieldHp - shieldDrain);
      if (!sc.shieldBreak) {
        attackPower *= 0.65;
        shieldedHit = true;
      }
    }

    const isHeavy = ship.shipClass === "cruiser" || ship.shipClass === "dreadnought";
    const effectiveDmg = attackPower / (planet.owner === "neutral" ? 1.0 : cfg.defenseMult);
    planet.hitFlash = Math.min(1, planet.hitFlash + (ship.shipClass === "dreadnought" ? 1.0 : isHeavy ? 0.8 : 0.42));
    screenShake = Math.min(8, screenShake + (ship.shipClass === "dreadnought" ? 3.8 : isHeavy ? 1.8 : 0.4));

    if (ship.shipClass === "dreadnought") {
      shockwaves.push({
        x: ship.x,
        y: ship.y,
        r: 10,
        maxR: planet.r * 1.8,
        color: FACTION[ship.owner].primary,
        alpha: 0.75,
        speed: 220,
      });
    }

    // Take down fighters first, then special ships in escalating order
    let remaining = effectiveDmg;
    if (planet.ships >= remaining) {
      planet.ships -= remaining;
      remaining = 0;
    } else {
      remaining -= planet.ships;
      planet.ships = 0;
    }

    for (const k of SPECIAL_KEYS) {
      const unitPow = SHIP_CLASSES[k].power;
      while (remaining > 0 && planet.specials[k] > 0) {
        if (remaining >= unitPow) {
          planet.specials[k] -= 1;
          remaining -= unitPow;
        } else {
          planet.specials[k] -= 1;
          planet.ships = Math.max(0, unitPow - remaining);
          remaining = 0;
        }
      }
    }

    spawnBurst(
      ship.x,
      ship.y,
      shieldedHit ? PLANET_TYPES.shield.accent : sc.color || FACTION[ship.owner].primary,
      ship.shipClass === "dreadnought" ? 18 : isHeavy ? 11 : 5,
      ship.shipClass === "dreadnought" ? 150 : isHeavy ? 115 : 75
    );
    window.soundEngine.impact(shieldedHit);

    if (remaining > 0) {
      const prevOwner = planet.owner;
      planet.owner = ship.owner;
      planet.ships = Math.max(1, remaining);
      for (const k of SPECIAL_KEYS) planet.specials[k] = 0;
      // Drop 1 tier on capture if previously owned (min Tier 1)
      if (prevOwner !== "neutral" && planet.tier > 1) {
        planet.tier -= 1;
        applyPlanetStats(planet);
      }
      planet.capturePulse = 1.0;
      if (planet.type === "shield") planet.shieldHp = planet.shieldMax * 0.45;

      selectedIds.delete(planet.id);
      shockwaves.push({
        x: planet.x,
        y: planet.y,
        r: planet.r * 0.6,
        maxR: planet.r * 3.1,
        color: FACTION[ship.owner].primary,
        alpha: 0.9,
        speed: 250,
      });
      spawnBurst(planet.x, planet.y, FACTION[ship.owner].primary, 22, 165);
      screenShake = Math.min(10, screenShake + 4.5);

      if (ship.owner === "player" && prevOwner !== "player") {
        planetsCaptured++;
      }
      window.soundEngine.capture(ship.owner === "player");
    }
  }

  // Mid-flight dogfight between crossing opposing fleets
  function resolveDogfights() {
    const cellSize = 44;
    const grid = new Map();
    for (let i = 0; i < ships.length; i++) {
      const s = ships[i];
      if (s.hp <= 0) continue;
      const key = `${Math.floor(s.x / cellSize)},${Math.floor(s.y / cellSize)}`;
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }
      bucket.push(i);
    }

    for (let i = 0; i < ships.length; i++) {
      const a = ships[i];
      if (a.hp <= 0) continue;
      const cx = Math.floor(a.x / cellSize);
      const cy = Math.floor(a.y / cellSize);

      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const bucket = grid.get(`${cx + ox},${cy + oy}`);
          if (!bucket) continue;
          for (const j of bucket) {
            if (j <= i) continue;
            const b = ships[j];
            if (b.hp <= 0 || b.owner === a.owner) continue;
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            const hitDist =
              a.shipClass === "dreadnought" || b.shipClass === "dreadnought"
                ? 24
                : a.shipClass === "cruiser" || b.shipClass === "cruiser"
                  ? 19
                  : 14;
            if (dist < hitDist) {
              const multA = SHIP_CLASSES[a.shipClass].dogfightMult;
              const multB = SHIP_CLASSES[b.shipClass].dogfightMult;
              const dmgToB = Math.min(b.hp, a.hp * multA);
              const dmgToA = Math.min(a.hp, b.hp * multB);
              a.hp -= dmgToA;
              b.hp -= dmgToB;
              a.power = Math.max(0, a.power - dmgToA);
              b.power = Math.max(0, b.power - dmgToB);

              lasers.push({
                x1: a.x,
                y1: a.y,
                x2: b.x,
                y2: b.y,
                color: Math.random() > 0.5 ? FACTION[a.owner].primary : FACTION[b.owner].primary,
                life: 0.12,
              });
              spawnBurst((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, "#ffffff", 4, 65);
              window.soundEngine.laser();
              if (a.hp <= 0) break;
            }
          }
          if (a.hp <= 0) break;
        }
        if (a.hp <= 0) break;
      }
    }
  }

  // Smart Tactical AI
  function updateAI(dt) {
    aiTimer -= dt;
    if (aiTimer > 0) return;

    const diff = DIFFICULTY[difficulty];
    aiTimer = diff.aiInterval * (0.75 + Math.random() * 0.5);

    const enemyPlanets = planets.filter((p) => p.owner === "enemy");
    if (enemyPlanets.length === 0) return;

    // Sort strongest AI planets first
    enemyPlanets.sort((a, b) => planetPower(b) - planetPower(a));

    // Calm AI occasionally upgrades a well-garrisoned planet
    for (const ep of enemyPlanets) {
      if (ep.tier < 3 && (difficulty !== "cadet" || ep.tier === 1)) {
        const cost = TIER_CONFIG[ep.tier].upgradeCost;
        if (ep.ships >= cost + 14 && Math.random() < 0.28) {
          upgradePlanet(ep);
          return;
        }
      }
    }

    const maxActions = difficulty === "admiral" ? 2 : 1;
    let actions = 0;

    for (const src of enemyPlanets) {
      if (actions >= maxActions) break;
      const srcPower = planetPower(src);
      if (srcPower < 14) continue;

      let bestTarget = null;
      let bestScore = -Infinity;

      for (const dst of planets) {
        if (dst.id === src.id) continue;
        const dist = Math.hypot(dst.x - src.x, dst.y - src.y);
        const distFactor = 1 / (0.6 + dist / 320);

        if (dst.owner === "enemy") {
          // Reinforce front-line or threatened ally
          const nearEnemy = planets.some(
            (e) => e.owner === "player" && Math.hypot(e.x - dst.x, e.y - dst.y) < 320
          );
          if (nearEnemy && srcPower > dst.ships + 12 && src.ships > src.maxShips * 0.65) {
            const score = 14 * distFactor;
            if (score > bestScore) {
              bestScore = score;
              bestTarget = dst;
            }
          }
          continue;
        }

        const dstPower =
          planetPower(dst) + (dst.type === "shield" && dst.owner !== "neutral" ? 6 : 0);
        const canBeat = srcPower * 0.72 > dstPower;
        if (!canBeat && srcPower < src.maxShips * 0.85) continue;

        let typeBonus = 1.0;
        if (dst.type === "shipyard") typeBonus = 2.05;
        else if (dst.type === "foundry") typeBonus = 1.85;
        else if (dst.type === "relay") typeBonus = 1.6;
        else if (dst.type === "shield") typeBonus = 1.5;

        const neutralBonus = dst.owner === "neutral" ? 1.35 : 1.05;
        const vulnBonus = Math.max(0.25, (srcPower - dstPower) / (dstPower + 6));
        const score = typeBonus * neutralBonus * vulnBonus * distFactor * 20;

        if (score > bestScore) {
          bestScore = score;
          bestTarget = dst;
        }
      }

      if (bestTarget && bestScore > (1 - diff.aiAggro) * 22) {
        const ratio =
          bestTarget.owner === "enemy" ? 0.4 : srcPower > 34 ? 0.52 : 0.48;
        launchFleet(src, bestTarget, ratio);
        actions++;
      }
    }
  }

  // Main Simulation Step
  function update(dt) {
    gameTime += dt;
    screenShake = Math.max(0, screenShake - dt * 18);

    // Gentle parallax smoothing
    const tx = ((pointer.x / Math.max(1, width)) - 0.5) * -14;
    const ty = ((pointer.y / Math.max(1, height)) - 0.5) * -10;
    cam.ox += (tx - cam.ox) * Math.min(1, dt * 4);
    cam.oy += (ty - cam.oy) * Math.min(1, dt * 4);

    if (mode === "playing" && !paused) {
      matchTime += dt;
    }

    const aiProd = DIFFICULTY[difficulty].aiProdMult;
    const simDt = mode === "playing" && paused ? 0 : dt;

    // Update planets
    for (const p of planets) {
      p.ringAngle += simDt * (p.type === "shipyard" ? 0.95 : p.type === "foundry" ? -0.55 : 0.25);
      p.hitFlash = Math.max(0, p.hitFlash - simDt * 2.8);
      p.capturePulse = Math.max(0, p.capturePulse - simDt * 1.8);

      if (mode === "playing" && !paused && p.owner !== "neutral") {
        const mult = p.owner === "enemy" ? aiProd : 1.0;
        if (p.ships < p.maxShips) {
          p.ships = Math.min(p.maxShips, p.ships + p.prodRate * mult * dt);
        } else {
          // Soft overflow decay back to cap
          p.ships = Math.max(p.maxShips, p.ships - dt * 0.4);
        }

        // Citadel shield regen
        if (p.type === "shield" && p.shieldHp < p.shieldMax) {
          p.shieldHp = Math.min(p.shieldMax, p.shieldHp + dt * 5.2);
        }

        // Elite ship production by planet class & tier
        const sp = getSpecialProduction(p.type, p.tier);
        if (sp && (p.specials[sp.shipClass] || 0) < sp.cap) {
          p.specTimer -= dt * mult;
          if (p.specTimer <= 0) {
            p.specials[sp.shipClass] = (p.specials[sp.shipClass] || 0) + 1;
            p.specTimer = sp.interval;
            shockwaves.push({
              x: p.x,
              y: p.y,
              r: p.r * 0.75,
              maxR: p.r * 1.65,
              color: SHIP_CLASSES[sp.shipClass].color || FACTION[p.owner].primary,
              alpha: 0.65,
              speed: 130,
            });
          }
        }
      }

      syncOrbiters(p);
      for (const o of p.orbiters) {
        o.angle += o.speed * simDt;
        const rad = p.r * o.dist;
        const ox = p.x + Math.cos(o.angle) * rad;
        const oy = p.y + Math.sin(o.angle) * rad * (0.62 + Math.abs(o.tilt) * 0.25);
        o.trail.push({ x: ox, y: oy });
        const maxTrail = o.shipClass === "dreadnought" ? 11 : o.shipClass === "cruiser" ? 9 : 6;
        if (o.trail.length > maxTrail) o.trail.shift();
      }
    }

    // Update ships in flight
    if (mode === "playing" && !paused) {
      for (const s of ships) {
        if (s.hp <= 0) continue;
        const target = planets[s.targetId];
        if (!target) {
          s.hp = 0;
          continue;
        }

        const dx = target.x - s.x;
        const dy = target.y - s.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= target.r + 5) {
          applyShipArrival(s, target);
          s.hp = 0;
          continue;
        }

        s.boosted = isSpeedBoosted(s.x, s.y, s.owner);
        const speed = s.speed * (s.boosted ? 1.65 : 1.0);
        const nx = dx / dist;
        const ny = dy / dist;

        // Slight sweeping curve that straightens as ships approach target
        const curveStrength = Math.min(1, dist / 240) * 0.28 * s.curve;
        const desiredVx = (nx - ny * curveStrength) * speed;
        const desiredVy = (ny + nx * curveStrength) * speed;

        s.vx += (desiredVx - s.vx) * Math.min(1, dt * 6.5);
        s.vy += (desiredVy - s.vy) * Math.min(1, dt * 6.5);
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        s.trail.push({ x: s.x, y: s.y });
        const maxT = s.shipClass === "dreadnought" ? 13 : s.shipClass === "cruiser" ? 10 : s.shipClass === "interceptor" ? 9 : 7;
        if (s.trail.length > maxT) s.trail.shift();

        // Dreadnought point-defense auto-turrets
        if (s.shipClass === "dreadnought") {
          s.turretCooldown -= dt;
          if (s.turretCooldown <= 0) {
            for (const other of ships) {
              if (other.hp <= 0 || other.owner === s.owner) continue;
              if (Math.hypot(other.x - s.x, other.y - s.y) < 82) {
                other.hp -= 1.2;
                other.power = Math.max(0, other.power - 1.2);
                lasers.push({
                  x1: s.x,
                  y1: s.y,
                  x2: other.x,
                  y2: other.y,
                  color: FACTION[s.owner].primary,
                  life: 0.14,
                });
                spawnBurst(other.x, other.y, "#ffffff", 4, 65);
                window.soundEngine.laser();
                s.turretCooldown = 0.45;
                break;
              }
            }
          }
        }
      }

      resolveDogfights();
      ships = ships.filter((s) => s.hp > 0);
      updateAI(dt);
    }

    // Particles, lasers, shockwaves
    for (const pt of particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
    }
    particles = particles.filter((pt) => pt.life > 0);

    for (const l of lasers) l.life -= dt;
    lasers = lasers.filter((l) => l.life > 0);

    for (const sw of shockwaves) {
      sw.r += sw.speed * dt;
      sw.alpha *= 0.93;
    }
    shockwaves = shockwaves.filter((sw) => sw.r < sw.maxR && sw.alpha > 0.02);

    // HUD power totals & win/loss check
    if (mode === "playing") {
      let pPower = 0;
      let ePower = 0;
      let pPlanets = 0;
      let ePlanets = 0;

      for (const p of planets) {
        if (p.owner === "player") {
          pPower += Math.floor(planetPower(p));
          pPlanets++;
        } else if (p.owner === "enemy") {
          ePower += Math.floor(planetPower(p));
          ePlanets++;
        }
      }
      for (const s of ships) {
        if (s.owner === "player") pPower += Math.ceil(s.power);
        else if (s.owner === "enemy") ePower += Math.ceil(s.power);
      }

      playerCountEl.textContent = String(pPower);
      enemyCountEl.textContent = String(ePower);
      playerPlanetsEl.textContent = `${pPlanets}P`;
      enemyPlanetsEl.textContent = `${ePlanets}P`;
      const mins = String(Math.floor(matchTime / 60)).padStart(2, "0");
      const secs = String(Math.floor(matchTime % 60)).padStart(2, "0");
      timerLabel.textContent = paused ? `${mins}:${secs} • PAUSED` : `${mins}:${secs}`;

      if (selectedIds.size > 0) {
        let selShips = 0;
        let selSpecials = 0;
        let upgradeable = null;
        let anyUnderMax = null;
        for (const id of selectedIds) {
          const sp = planets[id];
          if (sp && sp.owner === "player") {
            selShips += Math.floor(sp.ships * sendRatio);
            selSpecials += planetSpecialCount(sp);
            if (sp.tier < 3) {
              if (!anyUnderMax) anyUnderMax = sp;
              if (!upgradeable && sp.ships >= TIER_CONFIG[sp.tier].upgradeCost) upgradeable = sp;
            }
          }
        }
        selectionStatusEl.textContent =
          `${selectedIds.size} planet${selectedIds.size > 1 ? "s" : ""} selected • Send ${selShips}` +
          (selSpecials > 0 ? ` (+${selSpecials} elite)` : "");

        const refP = upgradeable || anyUnderMax;
        if (refP) {
          const nextRoman = TIER_CONFIG[refP.tier + 1].roman;
          const cost = TIER_CONFIG[refP.tier].upgradeCost;
          btnUpgrade.textContent = `UPGRADE T${nextRoman} (${cost})`;
          btnUpgrade.disabled = !upgradeable;
          btnUpgrade.classList.remove("hidden");
        } else {
          btnUpgrade.classList.add("hidden");
        }
      } else {
        selectionStatusEl.textContent = "Click or drag from a cyan planet to attack";
        btnUpgrade.classList.add("hidden");
      }

      const total = Math.max(1, pPower + ePower);
      powerFillPlayer.style.width = `${(pPower / total) * 100}%`;
      powerFillEnemy.style.width = `${(ePower / total) * 100}%`;

      if (ePlanets === 0 && !ships.some((s) => s.owner === "enemy")) {
        endMatch(true);
      } else if (pPlanets === 0 && !ships.some((s) => s.owner === "player")) {
        endMatch(false);
      }
    }
  }

  // Rendering helpers
  function drawBackground() {
    const grad = ctx.createRadialGradient(
      width * 0.5 + cam.ox * 0.5,
      height * 0.45 + cam.oy * 0.5,
      60,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    grad.addColorStop(0, "#0b1428");
    grad.addColorStop(0.55, "#060b16");
    grad.addColorStop(1, "#03050c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle colored nebula wisps
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g1 = ctx.createRadialGradient(
      width * 0.18 + cam.ox * 0.4,
      height * 0.25 + cam.oy * 0.4,
      10,
      width * 0.18,
      height * 0.25,
      width * 0.36
    );
    g1.addColorStop(0, "rgba(20, 120, 175, 0.10)");
    g1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(
      width * 0.82 + cam.ox * 0.4,
      height * 0.72 + cam.oy * 0.4,
      10,
      width * 0.82,
      height * 0.72,
      width * 0.36
    );
    g2.addColorStop(0, "rgba(170, 32, 72, 0.08)");
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Subtle tactical grid plane
    ctx.save();
    ctx.strokeStyle = "rgba(95, 145, 200, 0.045)";
    ctx.lineWidth = 1;
    const step = 64;
    const gx = ((cam.ox * 0.6) % step + step) % step;
    const gy = ((cam.oy * 0.6) % step + step) % step;
    ctx.beginPath();
    for (let x = gx; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = gy; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.restore();

    // Parallax starfield
    for (const s of stars) {
      const sx = ((s.x * width + cam.ox * s.depth * 1.4) % width + width) % width;
      const sy = ((s.y * height + cam.oy * s.depth * 1.4) % height + height) % height;
      const tw = 0.7 + Math.sin(gameTime * s.speed + s.twinkle) * 0.3;
      ctx.globalAlpha = s.alpha * tw;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawShip(x, y, angle, size, color, shipClass, boosted, owner) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const engineColor = boosted
      ? "#9ce5ff"
      : owner === "enemy"
        ? "#ff9b54"
        : owner === "player"
          ? "#7cf6ff"
          : "#c7d8ee";

    if (shipClass === "dreadnought") {
      // Dreadnought Capital Flagship: massive twin-prow wedge, glowing spine & 4 engines
      ctx.fillStyle = engineColor;
      ctx.globalAlpha = 0.9;
      for (const ey of [-0.46, -0.18, 0.18, 0.46]) {
        ctx.beginPath();
        ctx.ellipse(-size * 1.05, size * ey, size * 0.34, size * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size * 1.62, -size * 0.14);
      ctx.lineTo(size * 1.25, -size * 0.08);
      ctx.lineTo(size * 1.25, size * 0.08);
      ctx.lineTo(size * 1.62, size * 0.14);
      ctx.lineTo(size * 0.35, size * 0.56);
      ctx.lineTo(-size * 0.25, size * 0.88);
      ctx.lineTo(-size * 0.96, size * 0.72);
      ctx.lineTo(-size * 0.82, size * 0.28);
      ctx.lineTo(-size * 1.02, 0);
      ctx.lineTo(-size * 0.82, -size * 0.28);
      ctx.lineTo(-size * 0.96, -size * 0.72);
      ctx.lineTo(-size * 0.25, -size * 0.88);
      ctx.lineTo(size * 0.35, -size * 0.56);
      ctx.closePath();
      ctx.fill();

      // Glowing dorsal spine & command bridge
      ctx.strokeStyle = FACTION[owner].primary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(size * 1.2, 0);
      ctx.lineTo(-size * 0.65, 0);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-size * 0.46, -size * 0.22, size * 0.38, size * 0.44);
    } else if (shipClass === "cruiser") {
      // Heavy Cruiser: armored wedge warship with side fins, bridge & triple thrusters
      ctx.fillStyle = engineColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(-size * 0.98, 0, size * 0.36, size * 0.16, 0, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.92, -size * 0.38, size * 0.28, size * 0.12, 0, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.92, size * 0.38, size * 0.28, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size * 1.48, 0);
      ctx.lineTo(size * 0.25, -size * 0.48);
      ctx.lineTo(-size * 0.22, -size * 0.86);
      ctx.lineTo(-size * 0.88, -size * 0.68);
      ctx.lineTo(-size * 0.72, -size * 0.26);
      ctx.lineTo(-size * 0.95, 0);
      ctx.lineTo(-size * 0.72, size * 0.26);
      ctx.lineTo(-size * 0.88, size * 0.68);
      ctx.lineTo(-size * 0.22, size * 0.86);
      ctx.lineTo(size * 0.25, size * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(size * 1.15, 0);
      ctx.lineTo(-size * 0.55, 0);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-size * 0.32, -size * 0.16, size * 0.34, size * 0.32);
    } else if (shipClass === "bomber") {
      // Heavy Bomber: twin-hull ordnance pods & amber core
      ctx.fillStyle = "#ffb838";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(-size * 0.88, -size * 0.34, size * 0.3, size * 0.14, 0, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.88, size * 0.34, size * 0.3, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = color;
      // Twin pods
      ctx.beginPath();
      ctx.ellipse(size * 0.08, -size * 0.34, size * 0.85, size * 0.26, 0, 0, Math.PI * 2);
      ctx.ellipse(size * 0.08, size * 0.34, size * 0.85, size * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      // Center bridge bar & stub wings
      ctx.fillRect(-size * 0.35, -size * 0.88, size * 0.55, size * 1.76);
      // Ordnance glow
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(size * 0.48, 0, size * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (shipClass === "interceptor") {
      // Fast Interceptor: sleek needle-nose twin-prong speed dart
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(-size * 0.85, 0, size * 0.42, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size * 1.55, -size * 0.16);
      ctx.lineTo(size * 0.55, -size * 0.12);
      ctx.lineTo(size * 0.55, size * 0.12);
      ctx.lineTo(size * 1.55, size * 0.16);
      ctx.lineTo(-size * 0.72, size * 0.74);
      ctx.lineTo(-size * 0.42, 0);
      ctx.lineTo(-size * 0.72, -size * 0.74);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(size * 0.15, 0, size * 0.28, size * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (owner === "enemy") {
      // Dominion Fighter: TIE-interceptor-inspired twin dagger wings + central pod
      ctx.fillStyle = engineColor;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.ellipse(-size * 0.65, 0, size * 0.3, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, size * 0.24);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.85);
      ctx.lineTo(0, size * 0.85);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size * 1.15, -size * 0.68);
      ctx.lineTo(-size * 0.85, -size * 0.98);
      ctx.lineTo(-size * 0.52, -size * 0.62);
      ctx.lineTo(size * 0.55, -size * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(size * 1.15, size * 0.68);
      ctx.lineTo(-size * 0.85, size * 0.98);
      ctx.lineTo(-size * 0.52, size * 0.62);
      ctx.lineTo(size * 0.55, size * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffe8ec";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(size * 0.12, 0, size * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Vanguard Starfighter: X-wing-inspired twin-wing fighter
      ctx.fillStyle = engineColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(-size * 0.92, -size * 0.28, size * 0.32, size * 0.12, 0, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.92, size * 0.28, size * 0.32, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size * 1.38, 0);
      ctx.lineTo(size * 0.2, -size * 0.24);
      ctx.lineTo(-size * 0.18, -size * 1.02);
      ctx.lineTo(-size * 0.68, -size * 0.96);
      ctx.lineTo(-size * 0.48, -size * 0.26);
      ctx.lineTo(-size * 0.86, -size * 0.22);
      ctx.lineTo(-size * 0.72, 0);
      ctx.lineTo(-size * 0.86, size * 0.22);
      ctx.lineTo(-size * 0.48, size * 0.26);
      ctx.lineTo(-size * 0.68, size * 0.96);
      ctx.lineTo(-size * 0.18, size * 1.02);
      ctx.lineTo(size * 0.2, size * 0.24);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-size * 0.18, -size * 0.98);
      ctx.lineTo(size * 0.42, -size * 0.98);
      ctx.moveTo(-size * 0.18, size * 0.98);
      ctx.lineTo(size * 0.42, size * 0.98);
      ctx.stroke();

      ctx.fillStyle = "#081426";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(size * 0.24, 0, size * 0.3, size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawRelayAuras() {
    ctx.save();
    for (const p of planets) {
      if (p.type !== "relay") continue;
      const col = p.owner === "neutral" ? PLANET_TYPES.relay.accent : FACTION[p.owner].primary;
      const pulse = (gameTime * 0.65 + p.phase) % 1;
      const rad = p.r + pulse * (p.relayRange - p.r);

      // Base boundary dashed ring
      ctx.strokeStyle = col;
      ctx.globalAlpha = p.owner === "neutral" ? 0.08 : 0.16;
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.relayRange, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Expanding pulse ring
      ctx.globalAlpha = (1 - pulse) * (p.owner === "neutral" ? 0.12 : 0.22);
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHexagon(x, y, r, rot) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Seeded pseudo-random helper for deterministic planet textures
  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Generates a realistic offscreen planet sphere texture per biome
  function buildPlanetTexture(type, seed) {
    const size = 180;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.47;
    const rand = makeRng(seed + type.length * 31);

    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.clip();

    if (type === "core") {
      // Coruscant-inspired ecumenopolis: dark metallic twilight globe + golden city grids + blue sunlit limb
      const base = g.createRadialGradient(cx + r * 0.45, cy - r * 0.35, r * 0.1, cx, cy, r * 1.15);
      base.addColorStop(0, "#8eb4dc");
      base.addColorStop(0.28, "#3a4c6e");
      base.addColorStop(0.62, "#191522");
      base.addColorStop(1, "#09070d");
      g.fillStyle = base;
      g.fillRect(0, 0, size, size);

      // Urban transit arteries & circular mega-blocks
      g.strokeStyle = "rgba(255, 165, 62, 0.34)";
      g.lineWidth = 0.8;
      for (let i = 0; i < 16; i++) {
        const y0 = cy + (rand() - 0.5) * r * 1.85;
        g.beginPath();
        g.moveTo(cx - r, y0 + (rand() - 0.5) * 18);
        g.quadraticCurveTo(cx, y0 + (rand() - 0.5) * 24, cx + r, y0 + (rand() - 0.5) * 18);
        g.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const hx = cx + (rand() - 0.55) * r * 1.25;
        const hy = cy + (rand() - 0.45) * r * 1.25;
        const hr = 6 + rand() * 14;
        g.strokeStyle = "rgba(255, 178, 72, 0.42)";
        g.beginPath();
        g.arc(hx, hy, hr, 0, Math.PI * 2);
        g.stroke();
      }

      // Hundreds of glowing city-light speckles (concentrated on the twilight/night hemisphere)
      for (let i = 0; i < 520; i++) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * r * 0.98;
        const px = cx + Math.cos(a) * d;
        const py = cy + Math.sin(a) * d;
        const lit = (px - cx) / r * 0.65 - (py - cy) / r * 0.45;
        if (lit > 0.42 && rand() > 0.25) continue;
        g.fillStyle = rand() > 0.22 ? "#ffae42" : "#ffe6a3";
        g.globalAlpha = 0.35 + rand() * 0.65;
        const sz = rand() > 0.88 ? 1.55 : 0.85;
        g.fillRect(px, py, sz, sz);
      }
      g.globalAlpha = 1;

      // Wispy blue-white day-side clouds
      for (let i = 0; i < 14; i++) {
        const px = cx + r * (0.18 + rand() * 0.72);
        const py = cy + (rand() - 0.55) * r * 1.4;
        const cg = g.createRadialGradient(px, py, 2, px, py, 14 + rand() * 22);
        cg.addColorStop(0, "rgba(215, 238, 255, 0.42)");
        cg.addColorStop(1, "rgba(215, 238, 255, 0)");
        g.fillStyle = cg;
        g.beginPath();
        g.arc(px, py, 34, 0, Math.PI * 2);
        g.fill();
      }
    } else if (type === "shipyard") {
      // Kuat-inspired lush terrestrial planet: deep teal oceans, emerald continents, bright swirling clouds
      const ocean = g.createRadialGradient(cx + r * 0.35, cy - r * 0.28, r * 0.1, cx, cy, r * 1.1);
      ocean.addColorStop(0, "#7df0db");
      ocean.addColorStop(0.45, "#197e7c");
      ocean.addColorStop(1, "#092b36");
      g.fillStyle = ocean;
      g.fillRect(0, 0, size, size);

      // Emerald & forest-green continents
      for (let i = 0; i < 24; i++) {
        const px = cx + (rand() - 0.48) * r * 1.65;
        const py = cy + (rand() - 0.5) * r * 1.65;
        const rad = 14 + rand() * 28;
        const lg = g.createRadialGradient(px, py, rad * 0.1, px, py, rad);
        lg.addColorStop(0, rand() > 0.4 ? "rgba(44, 178, 96, 0.85)" : "rgba(26, 134, 78, 0.88)");
        lg.addColorStop(0.65, "rgba(22, 112, 68, 0.45)");
        lg.addColorStop(1, "rgba(22, 112, 68, 0)");
        g.fillStyle = lg;
        g.beginPath();
        g.arc(px, py, rad, 0, Math.PI * 2);
        g.fill();
      }

      // Bright swirling white cloud layer
      for (let i = 0; i < 28; i++) {
        const px = cx + (rand() - 0.42) * r * 1.75;
        const py = cy + (rand() - 0.5) * r * 1.75;
        const rx = 12 + rand() * 26;
        const ry = 5 + rand() * 11;
        g.save();
        g.translate(px, py);
        g.rotate((rand() - 0.5) * 0.8);
        const cg = g.createRadialGradient(0, 0, 1, 0, 0, rx);
        cg.addColorStop(0, "rgba(245, 255, 252, 0.72)");
        cg.addColorStop(0.6, "rgba(225, 248, 244, 0.28)");
        cg.addColorStop(1, "rgba(225, 248, 244, 0)");
        g.fillStyle = cg;
        g.scale(1, ry / rx);
        g.beginPath();
        g.arc(0, 0, rx, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    } else if (type === "shield") {
      // Glacial fortress world: frosted silver-ice plains & sapphire crevasses
      const ice = g.createRadialGradient(cx + r * 0.35, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
      ice.addColorStop(0, "#eefcff");
      ice.addColorStop(0.5, "#6aa8c7");
      ice.addColorStop(1, "#18334d");
      g.fillStyle = ice;
      g.fillRect(0, 0, size, size);

      for (let i = 0; i < 22; i++) {
        const px = cx + (rand() - 0.5) * r * 1.7;
        const py = cy + (rand() - 0.5) * r * 1.7;
        const rad = 10 + rand() * 22;
        const fg = g.createRadialGradient(px, py, 2, px, py, rad);
        fg.addColorStop(0, rand() > 0.5 ? "rgba(235, 250, 255, 0.65)" : "rgba(38, 92, 132, 0.5)");
        fg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = fg;
        g.beginPath();
        g.arc(px, py, rad, 0, Math.PI * 2);
        g.fill();
      }
    } else if (type === "foundry") {
      // Volcanic industrial world (Mustafar vibe): dark basalt crust + glowing molten magma veins
      const rock = g.createRadialGradient(cx + r * 0.35, cy - r * 0.3, r * 0.1, cx, cy, r * 1.15);
      rock.addColorStop(0, "#5e4a52");
      rock.addColorStop(0.5, "#2a1c24");
      rock.addColorStop(1, "#110a10");
      g.fillStyle = rock;
      g.fillRect(0, 0, size, size);

      // Magma rivers
      for (let i = 0; i < 18; i++) {
        g.strokeStyle = rand() > 0.35 ? "rgba(255, 118, 36, 0.78)" : "rgba(255, 206, 92, 0.7)";
        g.lineWidth = 0.9 + rand() * 1.6;
        g.beginPath();
        let x0 = cx + (rand() - 0.5) * r * 1.6;
        let y0 = cy + (rand() - 0.5) * r * 1.6;
        g.moveTo(x0, y0);
        for (let s = 0; s < 4; s++) {
          x0 += (rand() - 0.5) * 32;
          y0 += (rand() - 0.5) * 32;
          g.lineTo(x0, y0);
        }
        g.stroke();
      }
      // Ash clouds
      for (let i = 0; i < 14; i++) {
        const px = cx + (rand() - 0.5) * r * 1.5;
        const py = cy + (rand() - 0.5) * r * 1.5;
        const ag = g.createRadialGradient(px, py, 2, px, py, 22);
        ag.addColorStop(0, "rgba(18, 12, 18, 0.55)");
        ag.addColorStop(1, "rgba(18, 12, 18, 0)");
        g.fillStyle = ag;
        g.beginPath();
        g.arc(px, py, 22, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // Relay oceanic/gas world: luminous sapphire atmospheric bands & storm swirls
      const gas = g.createRadialGradient(cx + r * 0.35, cy - r * 0.3, r * 0.1, cx, cy, r * 1.15);
      gas.addColorStop(0, "#a8e6ff");
      gas.addColorStop(0.45, "#2368a8");
      gas.addColorStop(1, "#0a1d3a");
      g.fillStyle = gas;
      g.fillRect(0, 0, size, size);

      for (let y = -r; y < r; y += 9) {
        g.fillStyle = rand() > 0.5 ? "rgba(165, 232, 255, 0.18)" : "rgba(12, 42, 88, 0.28)";
        g.fillRect(cx - r, cy + y, r * 2, 4 + rand() * 5);
      }
    }

    // Realistic directional sunlight terminator shadow (lit from top-right)
    const shadow = g.createRadialGradient(
      cx + r * 0.44,
      cy - r * 0.34,
      r * 0.28,
      cx + r * 0.18,
      cy - r * 0.12,
      r * 1.18
    );
    shadow.addColorStop(0, "rgba(255, 255, 255, 0.12)");
    shadow.addColorStop(0.55, "rgba(0, 0, 0, 0)");
    shadow.addColorStop(0.84, "rgba(2, 5, 14, 0.62)");
    shadow.addColorStop(1, "rgba(1, 3, 9, 0.94)");
    g.fillStyle = shadow;
    g.fillRect(0, 0, size, size);

    // Bright atmospheric Fresnel limb on sunlit edge
    const limb = g.createRadialGradient(cx - r * 0.08, cy + r * 0.06, r * 0.78, cx, cy, r);
    limb.addColorStop(0, "rgba(255, 255, 255, 0)");
    limb.addColorStop(
      0.88,
      type === "shipyard"
        ? "rgba(135, 255, 224, 0.24)"
        : type === "foundry"
          ? "rgba(255, 165, 105, 0.22)"
          : "rgba(160, 222, 255, 0.28)"
    );
    limb.addColorStop(1, "rgba(230, 250, 255, 0.52)");
    g.fillStyle = limb;
    g.fillRect(0, 0, size, size);

    g.restore();
    return c;
  }

  // Draws a 3D segmented metallic Kuat-style orbital shipyard ring (back pass or front pass)
  function drawShipyardRing(p, isFront) {
    const x = p.x;
    const y = p.y;
    const r = p.r * (1 + p.capturePulse * 0.08);
    const rx = r * 1.62;
    const ry = r * 0.38;
    const segments = 24;
    const rot = p.ringAngle * 0.22;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.shipyardTilt);

    for (let i = 0; i < segments; i++) {
      const a0 = rot + (i / segments) * Math.PI * 2;
      const a1 = rot + ((i + 0.92) / segments) * Math.PI * 2;
      const amid = (a0 + a1) * 0.5;
      const sinMid = Math.sin(amid);

      // Front pass draws sin(a) >= 0 (lower/front arc); back pass draws sin(a) < 0
      if (isFront ? sinMid < 0 : sinMid >= 0) continue;

      const x0 = Math.cos(a0) * rx;
      const y0 = Math.sin(a0) * ry;
      const x1 = Math.cos(a1) * rx;
      const y1 = Math.sin(a1) * ry;
      const xm = (x0 + x1) * 0.5;
      const ym = (y0 + y1) * 0.5;

      // Sunlit shading: right side brighter, left side darker
      const lit = Math.max(0, Math.min(1, 0.55 + Math.cos(amid) * 0.45));
      const thickness = (isFront ? 5.2 : 3.6) * (0.78 + Math.abs(sinMid) * 0.35);

      // Metallic superstructure underside shadow
      ctx.strokeStyle = "#0e1520";
      ctx.lineWidth = thickness + 2.2;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.moveTo(x0, y0 + 1.2);
      ctx.lineTo(x1, y1 + 1.2);
      ctx.stroke();

      // Main armored ring segment
      const shade = Math.round(52 + lit * 92);
      ctx.strokeStyle = `rgb(${shade}, ${shade + 12}, ${shade + 22})`;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      // Crisp sunlit top highlight rail
      ctx.strokeStyle = `rgba(215, 232, 248, ${0.22 + lit * 0.48})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - thickness * 0.32);
      ctx.lineTo(x1, y1 - thickness * 0.32);
      ctx.stroke();

      // Periodic docking bay spires & blinking amber/faction lights
      if (i % 3 === 0) {
        const bayH = isFront ? 5.5 : 3.5;
        ctx.fillStyle = `rgb(${shade + 18}, ${shade + 28}, ${shade + 36})`;
        ctx.fillRect(xm - 2.2, ym - bayH, 4.4, bayH * 1.45);

        const blink = Math.sin(gameTime * 4 + i * 1.7) > 0.15;
        if (blink) {
          ctx.fillStyle = p.owner === "neutral" ? "#ffb838" : FACTION[p.owner].primary;
          ctx.beginPath();
          ctx.arc(xm, ym - bayH * 0.65, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  function drawPlanet(p) {
    const f = FACTION[p.owner];
    const cfg = PLANET_TYPES[p.type];
    const isSel = selectedIds.has(p.id);
    const isHover = hoveredPlanet && hoveredPlanet.id === p.id;
    const x = p.x;
    const y = p.y;
    const r = p.r * (1 + p.capturePulse * 0.08);

    // Outer ambient faction glow
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const glowGrad = ctx.createRadialGradient(x, y, r * 0.55, x, y, r * 2.15);
    glowGrad.addColorStop(0, f.dim);
    glowGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Back half of 3D Kuat shipyard ring (behind planet)
    if (p.type === "shipyard") {
      drawShipyardRing(p, false);
    }

    // Tilted orbital track
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.orbitTilt);
    ctx.strokeStyle = f.primary;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.48, r * 0.94, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Planet class tactical rings (for non-shipyard classes; shipyard has its 3D metallic ring!)
    if (p.type === "foundry") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.ringAngle);
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.8;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, r + 10, a - 0.38, a + 0.38);
        ctx.stroke();
      }
      ctx.restore();
    } else if (p.type === "shield") {
      ctx.save();
      const shieldAlpha = p.owner === "neutral" ? 0.35 : 0.22 + (p.shieldHp / Math.max(1, p.shieldMax)) * 0.65;
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = shieldAlpha;
      drawHexagon(x, y, r + 10, p.ringAngle * 0.4);
      ctx.stroke();
      ctx.restore();
    } else if (p.type === "relay") {
      ctx.save();
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(x, y, r + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Selection / hover crisp outer ring
    if (isSel || isHover) {
      ctx.save();
      ctx.strokeStyle = isSel ? "#ffe08a" : f.primary;
      ctx.lineWidth = isSel ? 2.4 : 1.6;
      ctx.globalAlpha = isSel ? 0.95 : 0.6;
      ctx.beginPath();
      ctx.arc(x, y, r + 15 + (isSel ? Math.sin(gameTime * 7) * 1.5 : 0), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Realistic textured planet sphere
    const drawDiam = (r / 0.47) * 1.0;
    if (p.texture) {
      ctx.drawImage(p.texture, x - drawDiam * 0.5, y - drawDiam * 0.5, drawDiam, drawDiam);
    }

    // Hit flash overlay
    if (p.hitFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = p.hitFlash * 0.55;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Clear faction ownership rim (so ownership is always unmistakable at a glance)
    ctx.save();
    ctx.lineWidth = p.owner === "neutral" ? 1.4 : 2.5;
    ctx.strokeStyle = p.hitFlash > 0.1 ? "#ffffff" : f.primary;
    ctx.globalAlpha = p.owner === "neutral" ? 0.55 : 0.95;
    ctx.beginPath();
    ctx.arc(x, y, r + 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Front half of 3D Kuat shipyard ring (wraps cleanly IN FRONT of the planet!)
    if (p.type === "shipyard") {
      drawShipyardRing(p, true);
    }

    // Elite ship build progress arc
    const sp = getSpecialProduction(p.type, p.tier);
    if (sp && p.owner !== "neutral" && (p.specials[sp.shipClass] || 0) < sp.cap) {
      const progress = Math.max(0, Math.min(1, 1 - p.specTimer / sp.interval));
      ctx.save();
      ctx.strokeStyle = SHIP_CLASSES[sp.shipClass].color || cfg.accent || f.primary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, r - 5, -Math.PI * 0.5, -Math.PI * 0.5 + progress * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Tier visual crown pips & extra halo rings for Tier II / Tier III
    if (p.tier >= 2) {
      ctx.save();
      ctx.strokeStyle = p.tier === 3 ? "#ffb838" : f.primary;
      ctx.lineWidth = p.tier === 3 ? 1.8 : 1.2;
      ctx.globalAlpha = p.tier === 3 ? 0.65 : 0.4;
      ctx.beginPath();
      ctx.arc(x, y, r + 4, 0, Math.PI * 2);
      ctx.stroke();
      if (p.tier === 3) {
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(x, y, r + 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // Tier pips at top rim
      const pipCount = p.tier;
      const spread = 0.24;
      for (let i = 0; i < pipCount; i++) {
        const a = -Math.PI * 0.5 + (i - (pipCount - 1) * 0.5) * spread;
        const px = x + Math.cos(a) * (r + 5);
        const py = y + Math.sin(a) * (r + 5);
        ctx.fillStyle = p.tier === 3 ? "#ffd166" : "#ffffff";
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(px, py, p.tier === 3 ? 2.6 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Orbiting ships & trails
    for (const o of p.orbiters) {
      const sc = SHIP_CLASSES[o.shipClass] || SHIP_CLASSES.fighter;
      const shipCol = sc.color || f.core;
      if (o.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = sc.color || f.primary;
        ctx.lineWidth = o.shipClass === "dreadnought" ? 2.2 : o.shipClass === "cruiser" ? 1.7 : 1.05;
        ctx.globalAlpha = 0.34;
        ctx.beginPath();
        ctx.moveTo(o.trail[0].x, o.trail[0].y);
        for (let i = 1; i < o.trail.length; i++) ctx.lineTo(o.trail[i].x, o.trail[i].y);
        ctx.stroke();
        ctx.restore();
      }
      const last = o.trail[o.trail.length - 1];
      const prev = o.trail[Math.max(0, o.trail.length - 2)];
      if (last && prev) {
        const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
        drawShip(last.x, last.y, ang, sc.orbitSize, shipCol, o.shipClass, false, p.owner);
      }
    }

    // Ship count numeral with dark holo backing pill for readability over realistic textures
    const countText = String(Math.floor(p.ships));
    ctx.save();
    const fontSize = Math.round(Math.max(12, r * 0.42));
    ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tw = Math.max(22, ctx.measureText(countText).width + 10);
    const th = fontSize + 5;
    ctx.fillStyle = "rgba(3, 10, 20, 0.72)";
    ctx.beginPath();
    ctx.roundRect(x - tw * 0.5, y - th * 0.5, tw, th, 5);
    ctx.fill();
    ctx.strokeStyle = f.primary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(countText, x, y + 0.5);

    // Compact elite ship badge below number
    const specCount = planetSpecialCount(p);
    if (specCount > 0) {
      ctx.font = `800 10px "Segoe UI", system-ui, sans-serif`;
      ctx.fillStyle = p.specials.dreadnought > 0 ? "#ffe08a" : "#e5c7ff";
      ctx.fillText(`+${specCount}★`, x, y + r * 0.56);
    }
    ctx.restore();
  }

  function drawShips() {
    for (const s of ships) {
      const sc = SHIP_CLASSES[s.shipClass] || SHIP_CLASSES.fighter;
      const col =
        s.shipClass === "dreadnought"
          ? s.owner === "player"
            ? "#e8fcff"
            : "#ffe3e8"
          : s.shipClass === "cruiser"
            ? s.owner === "player"
              ? "#c7f7ff"
              : "#ffd1dc"
            : s.shipClass === "bomber"
              ? "#ffd166"
              : s.shipClass === "interceptor"
                ? s.owner === "player"
                  ? "#9cf2ff"
                  : "#ff8ba0"
                : FACTION[s.owner].primary;

      if (s.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = s.boosted ? "#70b8ff" : col;
        ctx.lineWidth =
          s.shipClass === "dreadnought"
            ? 3.2
            : s.shipClass === "cruiser"
              ? 2.3
              : s.boosted
                ? 1.8
                : 1.25;
        ctx.globalAlpha = s.boosted ? 0.58 : 0.36;
        ctx.beginPath();
        ctx.moveTo(s.trail[0].x, s.trail[0].y);
        for (let i = 1; i < s.trail.length; i++) ctx.lineTo(s.trail[i].x, s.trail[i].y);
        ctx.stroke();
        ctx.restore();
      }

      const ang = Math.atan2(s.vy, s.vx);
      drawShip(s.x, s.y, ang, sc.size, col, s.shipClass, s.boosted, s.owner);
    }
  }

  function drawDragArrows() {
    if (!pointer.down || selectedIds.size === 0 || mode !== "playing") return;
    const tx = hoveredPlanet ? hoveredPlanet.x : pointer.x;
    const ty = hoveredPlanet ? hoveredPlanet.y : pointer.y;

    let previewTotal = 0;
    ctx.save();
    for (const id of selectedIds) {
      const p = planets[id];
      if (!p || p.owner !== "player") continue;
      if (hoveredPlanet && hoveredPlanet.id === p.id) continue;

      const count = Math.floor(p.ships * sendRatio) + planetSpecialCount(p);
      previewTotal += count;

      const dx = tx - p.x;
      const dy = ty - p.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const sx = p.x + Math.cos(ang) * (p.r + 14);
      const sy = p.y + Math.sin(ang) * (p.r + 14);
      const ex = hoveredPlanet ? hoveredPlanet.x - Math.cos(ang) * (hoveredPlanet.r + 12) : tx;
      const ey = hoveredPlanet ? hoveredPlanet.y - Math.sin(ang) * (hoveredPlanet.r + 12) : ty;

      // Glow line
      ctx.strokeStyle = hoveredPlanet
        ? hoveredPlanet.owner === "player"
          ? "#3ef2a8"
          : "#38e8ff"
        : "rgba(56, 232, 255, 0.7)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -gameTime * 48;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Arrowhead
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - Math.cos(ang - 0.42) * 11, ey - Math.sin(ang - 0.42) * 11);
      ctx.lineTo(ex - Math.cos(ang + 0.42) * 11, ey - Math.sin(ang + 0.42) * 11);
      ctx.closePath();
      ctx.fill();

      if (len < 12) continue;
    }

    if (previewTotal > 0) {
      ctx.font = `700 11px "Inter", system-ui, sans-serif`;
      ctx.fillStyle = "#e8fbff";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(sendRatio * 100)}% • ${previewTotal}`, tx, ty - 22);
    }
    ctx.restore();
  }

  function drawFX() {
    // Shockwaves
    for (const sw of shockwaves) {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Lasers
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const l of lasers) {
      ctx.strokeStyle = l.color;
      ctx.globalAlpha = Math.max(0, l.life / 0.12);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
    }
    ctx.restore();

    // Particles
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const pt of particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (screenShake > 0.1) {
      ctx.translate(
        (Math.random() - 0.5) * screenShake,
        (Math.random() - 0.5) * screenShake
      );
    }
    drawBackground();
    drawRelayAuras();
    for (const p of planets) drawPlanet(p);
    drawShips();
    drawFX();
    drawDragArrows();
    ctx.restore();
  }

  // Hit-testing
  function planetAt(x, y, pad = 12) {
    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i];
      if (Math.hypot(x - p.x, y - p.y) <= p.r + pad) return p;
    }
    return null;
  }

  function updateTooltip() {
    if (mode !== "playing" || !hoveredPlanet || pointer.down) {
      tooltip.classList.add("hidden");
      return;
    }
    const p = hoveredPlanet;
    const cfg = PLANET_TYPES[p.type];
    const tCfg = TIER_CONFIG[p.tier];
    const color = cfg.accent || FACTION[p.owner].primary;
    const sp = getSpecialProduction(p.type, p.tier);
    const eliteParts = [];
    for (const k of SPECIAL_KEYS) {
      if (p.specials[k] > 0) eliteParts.push(`${p.specials[k]} ${SHIP_CLASSES[k].label}`);
    }
    tooltip.innerHTML =
      `<strong style="color:${color}">${cfg.label} • TIER ${tCfg.roman} (${tCfg.name})</strong>` +
      `<span>${cfg.desc}</span><br>` +
      `<span>Garrison: ${Math.floor(p.ships)} / ${p.maxShips}` +
      (p.type === "shield" && p.owner !== "neutral"
        ? ` • Shield ${Math.round((p.shieldHp / Math.max(1, p.shieldMax)) * 100)}%`
        : "") +
      `</span>` +
      (sp ? `<br><span style="color:#ffd166">Builds: ${SHIP_CLASSES[sp.shipClass].label}</span>` : "") +
      (eliteParts.length ? `<br><span>Orbiting: ${eliteParts.join(", ")}</span>` : "");
    tooltip.style.left = `${Math.min(width - 230, pointer.x)}px`;
    tooltip.style.top = `${Math.max(54, pointer.y - 10)}px`;
    tooltip.classList.remove("hidden");
  }

  // Pointer & keyboard events
  canvas.addEventListener("pointerdown", (e) => {
    window.soundEngine.unlock();
    if (mode !== "playing") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.down = true;
    pointer.button = e.button;

    const p = planetAt(e.clientX, e.clientY);
    if (e.button === 2) {
      // Right click sends selected planets to target
      if (p && selectedIds.size > 0) {
        for (const id of selectedIds) launchFleet(planets[id], p, sendRatio);
        selectedIds.clear();
      }
      pointer.down = false;
      return;
    }

    if (p && p.owner === "player") {
      const now = performance.now();
      if (now - lastClickTime < 310 && lastClickPlanetId === p.id) {
        // Double click selects all friendly planets
        selectedIds.clear();
        for (const pl of planets) {
          if (pl.owner === "player") selectedIds.add(pl.id);
        }
        window.soundEngine.select();
      } else {
        if (!selectedIds.has(p.id)) {
          selectedIds.clear();
          selectedIds.add(p.id);
          window.soundEngine.select();
        }
      }
      lastClickTime = now;
      lastClickPlanetId = p.id;
      pointer.dragOrigin = p;
    } else if (p && selectedIds.size > 0) {
      // Click-to-attack if already selected
      for (const id of selectedIds) launchFleet(planets[id], p, sendRatio);
      selectedIds.clear();
      pointer.down = false;
    } else {
      selectedIds.clear();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    hoveredPlanet = planetAt(e.clientX, e.clientY);

    // Chain-select friendly planets while dragging across them
    if (mode === "playing" && pointer.down && pointer.button === 0 && hoveredPlanet) {
      if (hoveredPlanet.owner === "player" && !selectedIds.has(hoveredPlanet.id)) {
        selectedIds.add(hoveredPlanet.id);
        window.soundEngine.select();
      }
    }
    updateTooltip();
  });

  window.addEventListener("pointerup", (e) => {
    if (!pointer.down) return;
    pointer.down = false;
    if (mode !== "playing") return;

    const target = planetAt(e.clientX, e.clientY, 18);
    if (target && selectedIds.size > 0) {
      let launched = false;
      for (const id of selectedIds) {
        const src = planets[id];
        if (src && src.owner === "player" && src.id !== target.id) {
          if (launchFleet(src, target, sendRatio) > 0) launched = true;
        }
      }
      if (launched) selectedIds.clear();
    }
    pointer.dragOrigin = null;
    updateTooltip();
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Mouse wheel adjusts dispatch ratio
  window.addEventListener(
    "wheel",
    (e) => {
      if (mode !== "playing") return;
      const ratios = [0.25, 0.5, 0.75, 1];
      let idx = ratios.indexOf(sendRatio);
      if (e.deltaY < 0) idx = Math.min(ratios.length - 1, idx + 1);
      else idx = Math.max(0, idx - 1);
      setRatio(ratios[idx]);
    },
    { passive: true }
  );

  function setRatio(val) {
    sendRatio = val;
    document.querySelectorAll(".ratio-btn").forEach((btn) => {
      btn.classList.toggle("active", Math.abs(parseFloat(btn.dataset.ratio) - val) < 0.01);
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "1") setRatio(0.25);
    else if (e.key === "2") setRatio(0.5);
    else if (e.key === "3") setRatio(0.75);
    else if (e.key === "4") setRatio(1);
    else if (e.key === "r" || e.key === "R") {
      if (mode === "playing" || mode === "ended") startMatch(selectedMapKey);
    } else if (e.key === "m" || e.key === "M") {
      toggleAudio();
    } else if (e.key === "Escape") {
      if (mode === "playing") showMenu();
    } else if (e.key === " ") {
      if (mode === "playing") {
        e.preventDefault();
        togglePause();
      }
    } else if (e.key === "Tab") {
      if (mode === "playing") {
        e.preventDefault();
        toggleSpeed();
      }
    } else if (e.key === "u" || e.key === "U") {
      if (mode === "playing") upgradeSelectedPlanets();
    } else if (e.key === "a" || e.key === "A") {
      if (mode === "playing") {
        selectedIds.clear();
        for (const p of planets) if (p.owner === "player") selectedIds.add(p.id);
        window.soundEngine.select();
      }
    }
  });

  function upgradeSelectedPlanets() {
    let upgraded = false;
    for (const id of selectedIds) {
      const p = planets[id];
      if (p && p.owner === "player" && upgradePlanet(p)) upgraded = true;
    }
    return upgraded;
  }

  function togglePause() {
    paused = !paused;
    btnPause.textContent = paused ? "RESUME" : "PAUSE";
    btnPause.classList.toggle("active", paused);
    window.soundEngine.select();
  }

  function toggleSpeed() {
    gameSpeed = gameSpeed === 1 ? 2 : 1;
    btnSpeed.textContent = `${gameSpeed}×`;
    btnSpeed.classList.toggle("active", gameSpeed > 1);
    window.soundEngine.select();
  }

  function toggleAudio() {
    const muted = window.soundEngine.toggleMute();
    const btn = document.getElementById("btnAudio");
    btn.classList.toggle("muted", muted);
    document.getElementById("audioWave1").style.display = muted ? "none" : "";
    document.getElementById("audioWave2").style.display = muted ? "none" : "";
  }

  // Bind UI buttons
  document.querySelectorAll(".ratio-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setRatio(parseFloat(btn.dataset.ratio));
      window.soundEngine.unlock();
      window.soundEngine.select();
    });
  });

  document.querySelectorAll("#difficultyGroup .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      difficulty = btn.dataset.diff;
      document
        .querySelectorAll("#difficultyGroup .pill")
        .forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("#sectorGroup .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedMapKey = btn.dataset.map;
      document
        .querySelectorAll("#sectorGroup .pill")
        .forEach((b) => b.classList.toggle("active", b === btn));
      loadMap(selectedMapKey);
    });
  });

  document.getElementById("btnPlay").addEventListener("click", () => startMatch(selectedMapKey));
  document.getElementById("btnRestart").addEventListener("click", () => startMatch(selectedMapKey));
  document.getElementById("btnRetry").addEventListener("click", () => startMatch(selectedMapKey));
  document.getElementById("btnMenu").addEventListener("click", showMenu);
  document.getElementById("btnEndMenu").addEventListener("click", showMenu);
  document.getElementById("btnAudio").addEventListener("click", toggleAudio);
  btnPause.addEventListener("click", togglePause);
  btnSpeed.addEventListener("click", toggleSpeed);
  document.getElementById("btnSelectAll").addEventListener("click", () => {
    if (mode !== "playing") return;
    selectedIds.clear();
    for (const p of planets) if (p.owner === "player") selectedIds.add(p.id);
    window.soundEngine.select();
  });
  btnUpgrade.addEventListener("click", () => {
    if (mode !== "playing") return;
    upgradeSelectedPlanets();
  });
  document.getElementById("btnNextSector").addEventListener("click", () => {
    if (selectedMapKey === "random") {
      startMatch("random");
    } else {
      const next = (currentMapIndex + 1) % window.SECTOR_MAPS.length;
      selectedMapKey = String(next);
      startMatch(selectedMapKey);
    }
  });

  window.addEventListener("resize", resize);

  // Boot
  resize();
  loadMap("0");

  let lastFrame = performance.now();
  function loop(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const dt = mode === "playing" && !paused ? rawDt * gameSpeed : rawDt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
