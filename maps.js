// Sector map definitions for SOLARIS // COMMAND
// Coordinates are normalized in [-1, 1] x [-0.62, 0.62] space around center (0, 0).
// Types: 'core' | 'shipyard' | 'shield' | 'foundry' | 'relay'

(function () {
  const MAPS = [
    {
      name: "SECTOR I // TWIN GATE",
      short: "SECTOR I",
      planets: [
        { x: -0.76, y: 0.0, r: 44, owner: "player", type: "core", ships: 26 },
        { x: 0.76, y: 0.0, r: 44, owner: "enemy", type: "core", ships: 26 },

        { x: -0.44, y: -0.32, r: 30, owner: "neutral", type: "core", ships: 8 },
        { x: -0.44, y: 0.32, r: 30, owner: "neutral", type: "relay", ships: 10 },
        { x: 0.44, y: 0.32, r: 30, owner: "neutral", type: "core", ships: 8 },
        { x: 0.44, y: -0.32, r: 30, owner: "neutral", type: "relay", ships: 10 },

        { x: 0.0, y: 0.0, r: 38, owner: "neutral", type: "shipyard", ships: 16, tier: 2 },
        { x: 0.0, y: -0.42, r: 28, owner: "neutral", type: "shield", ships: 12 },
        { x: 0.0, y: 0.42, r: 28, owner: "neutral", type: "foundry", ships: 14 },
      ],
    },
    {
      name: "SECTOR II // IRON BASTION",
      short: "SECTOR II",
      planets: [
        { x: -0.78, y: -0.26, r: 42, owner: "player", type: "core", ships: 28 },
        { x: -0.64, y: 0.30, r: 30, owner: "player", type: "shipyard", ships: 12 },
        { x: 0.78, y: 0.26, r: 42, owner: "enemy", type: "core", ships: 28 },
        { x: 0.64, y: -0.30, r: 30, owner: "enemy", type: "shipyard", ships: 12 },

        { x: -0.28, y: -0.06, r: 36, owner: "neutral", type: "shield", ships: 15 },
        { x: 0.28, y: 0.06, r: 36, owner: "neutral", type: "shield", ships: 15 },

        { x: 0.0, y: -0.42, r: 30, owner: "neutral", type: "relay", ships: 10 },
        { x: 0.0, y: 0.42, r: 30, owner: "neutral", type: "relay", ships: 10 },
        { x: -0.18, y: 0.34, r: 26, owner: "neutral", type: "core", ships: 7 },
        { x: 0.18, y: -0.34, r: 26, owner: "neutral", type: "core", ships: 7 },
        { x: 0.0, y: 0.0, r: 34, owner: "neutral", type: "foundry", ships: 20, tier: 2 },
      ],
    },
    {
      name: "SECTOR III // CROSSFIRE",
      short: "SECTOR III",
      planets: [
        { x: -0.78, y: 0.0, r: 42, owner: "player", type: "core", ships: 24 },
        { x: 0.78, y: 0.0, r: 42, owner: "enemy", type: "core", ships: 24 },

        { x: -0.48, y: -0.38, r: 32, owner: "neutral", type: "shipyard", ships: 12 },
        { x: 0.48, y: 0.38, r: 32, owner: "neutral", type: "shipyard", ships: 12 },
        { x: -0.48, y: 0.38, r: 30, owner: "neutral", type: "foundry", ships: 14 },
        { x: 0.48, y: -0.38, r: 30, owner: "neutral", type: "foundry", ships: 14 },

        { x: -0.32, y: 0.0, r: 26, owner: "neutral", type: "relay", ships: 9 },
        { x: 0.32, y: 0.0, r: 26, owner: "neutral", type: "relay", ships: 9 },

        { x: 0.0, y: -0.26, r: 32, owner: "neutral", type: "shield", ships: 13 },
        { x: 0.0, y: 0.26, r: 32, owner: "neutral", type: "shield", ships: 13 },
        { x: 0.0, y: 0.0, r: 28, owner: "neutral", type: "shipyard", ships: 18, tier: 2 },
      ],
    },
    {
      name: "SECTOR IV // CRUCIBLE",
      short: "SECTOR IV",
      planets: [
        { x: -0.78, y: 0.30, r: 44, owner: "player", type: "foundry", ships: 22, tier: 2 },
        { x: 0.78, y: -0.30, r: 44, owner: "enemy", type: "foundry", ships: 22, tier: 2 },

        { x: -0.70, y: -0.28, r: 28, owner: "neutral", type: "relay", ships: 8 },
        { x: 0.70, y: 0.28, r: 28, owner: "neutral", type: "relay", ships: 8 },

        { x: -0.36, y: -0.38, r: 32, owner: "neutral", type: "shipyard", ships: 14 },
        { x: 0.36, y: 0.38, r: 32, owner: "neutral", type: "shipyard", ships: 14 },

        { x: -0.26, y: 0.26, r: 34, owner: "neutral", type: "shield", ships: 12 },
        { x: 0.26, y: -0.26, r: 34, owner: "neutral", type: "shield", ships: 12 },

        { x: -0.44, y: 0.04, r: 26, owner: "neutral", type: "core", ships: 6 },
        { x: 0.44, y: -0.04, r: 26, owner: "neutral", type: "core", ships: 6 },

        { x: 0.0, y: -0.44, r: 28, owner: "neutral", type: "core", ships: 10 },
        { x: 0.0, y: 0.44, r: 28, owner: "neutral", type: "core", ships: 10 },
      ],
    },
    {
      name: "SECTOR V // CORE COLLAPSE",
      short: "SECTOR V",
      planets: [
        { x: -0.80, y: 0.0, r: 42, owner: "player", type: "core", ships: 30, tier: 2 },
        { x: -0.60, y: -0.36, r: 28, owner: "player", type: "relay", ships: 10 },
        { x: 0.80, y: 0.0, r: 42, owner: "enemy", type: "core", ships: 30, tier: 2 },
        { x: 0.60, y: 0.36, r: 28, owner: "enemy", type: "relay", ships: 10 },

        { x: -0.52, y: 0.28, r: 30, owner: "neutral", type: "shield", ships: 12 },
        { x: 0.52, y: -0.28, r: 30, owner: "neutral", type: "shield", ships: 12 },

        { x: -0.26, y: -0.38, r: 32, owner: "neutral", type: "foundry", ships: 15 },
        { x: 0.26, y: 0.38, r: 32, owner: "neutral", type: "foundry", ships: 15 },

        { x: -0.28, y: 0.08, r: 26, owner: "neutral", type: "shipyard", ships: 11 },
        { x: 0.28, y: -0.08, r: 26, owner: "neutral", type: "shipyard", ships: 11 },

        { x: 0.0, y: -0.24, r: 26, owner: "neutral", type: "core", ships: 9 },
        { x: 0.0, y: 0.24, r: 26, owner: "neutral", type: "core", ships: 9 },
        { x: 0.0, y: 0.0, r: 40, owner: "neutral", type: "shipyard", ships: 24, tier: 3 },
      ],
    },
  ];

  // Generates a balanced, point-symmetric random sector
  function generateRandomMap() {
    const typesPool = ["core", "shipyard", "shield", "foundry", "relay"];
    const planets = [
      { x: -0.78, y: (Math.random() - 0.5) * 0.44, r: 43, owner: "player", type: "core", ships: 26 },
    ];
    planets.push({
      x: -planets[0].x,
      y: -planets[0].y,
      r: 43,
      owner: "enemy",
      type: "core",
      ships: 26,
    });

    // Optional central prize planet
    if (Math.random() > 0.25) {
      const centerType = ["shipyard", "foundry", "shield"][Math.floor(Math.random() * 3)];
      planets.push({
        x: 0,
        y: 0,
        r: 36 + Math.random() * 6,
        owner: "neutral",
        type: centerType,
        ships: 16 + Math.floor(Math.random() * 8),
        tier: Math.random() > 0.5 ? 2 : 3,
      });
    }

    const pairs = 4 + Math.floor(Math.random() * 2); // 4 or 5 mirrored pairs
    for (let p = 0; p < pairs; p++) {
      let placed = false;
      for (let attempt = 0; attempt < 60 && !placed; attempt++) {
        const x = -0.64 + Math.random() * 0.56;
        const y = (Math.random() - 0.5) * 0.86;
        const r = 26 + Math.random() * 10;
        const minGap = 0.24;
        const ok = planets.every((pl) => {
          const d1 = Math.hypot(pl.x - x, pl.y - y);
          const d2 = Math.hypot(pl.x + x, pl.y + y);
          return d1 > minGap && d2 > minGap;
        });
        const selfOk = Math.hypot(x * 2, y * 2) > minGap;
        if (ok && selfOk) {
          const type = typesPool[p < 4 ? p + 1 : Math.floor(Math.random() * typesPool.length)];
          const ships = 7 + Math.floor(Math.random() * 10);
          planets.push({ x, y, r, owner: "neutral", type, ships });
          planets.push({ x: -x, y: -y, r, owner: "neutral", type, ships });
          placed = true;
        }
      }
    }

    return {
      name: "PROCEDURAL SECTOR",
      short: "SKIRMISH",
      planets,
    };
  }

  window.SECTOR_MAPS = MAPS;
  window.generateRandomMap = generateRandomMap;
})();
