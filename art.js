// GALACTIC TAKEOVER — baked artwork: sphere-mapped planets, ship & station sprites, nebula backdrop.
// Everything is generated once into offscreen canvases, then blitted by game.js each frame.

(function () {
  "use strict";

  // Planet radius as a fraction of its texture size (the margin holds the atmosphere halo)
  const PLANET_RATIO = 0.4;
  const PLANET_TEX = 256;

  // Shared sun direction: upper right, towards the viewer (screen space, y down)
  const SUN = normalize([0.58, -0.5, 0.64]);

  const TRIM = {
    player: { trim: "#22b8ee", glow: "90, 225, 255", lite: "#dbe6ee", mid: "#a9bac8", dark: "#6b7d8e", deep: "#33414f" },
    enemy: { trim: "#ff3350", glow: "255, 112, 84", lite: "#b4b6c0", mid: "#83858f", dark: "#50525d", deep: "#24252d" },
    neutral: { trim: "#a08c62", glow: "190, 205, 225", lite: "#b9bec4", mid: "#8d949c", dark: "#5c636b", deep: "#2c3137" },
  };

  // 24x24 class insignia, shared by the canvas nameplates and the HTML legend
  const ICONS = {
    core: "M12 2l8.7 5v10L12 22l-8.7-5V7zM12 6.6L7.3 9.3v5.4l4.7 2.7 4.7-2.7V9.3z",
    shipyard: "M12 1.5l3.2 8 6.8 5v3l-7-1.8v3.4l2.4 2.4H6.600l2.400-2.400v-3.400L2 17.500v-3l6.800-5z",
    shield: "M12 1.500l9 3.300v7c0 5.200-3.700 8.900-9 10.700-5.300-1.800-9-5.500-9-10.700v-7zM12 5.800L7 7.700v4.100c0 3 1.900 5.200 5 6.500z",
    foundry: "M2 21.500V10l5.500 3.600V10l5.500 3.600V3h4l1 9.500 4 2.500v6.500z",
    relay: "M10.500 11h3l2.500 11H8zM12 5.500a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM5.800 2L7.300 3.500a6.300 6.300 0 0 0 0 8.600L5.800 13.600A8.400 8.400 0 0 1 5.800 2zM18.200 2a8.400 8.400 0 0 1 0 11.600L16.700 12.100a6.300 6.300 0 0 0 0-8.600z",
  };

  function normalize(v) {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  function makeRng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (a, b, v) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  // Seeded 3D value noise + fractal sums, all returning roughly 0..1
  function makeNoise(seed) {
    const rand = makeRng(seed);
    const perm = new Uint8Array(512);
    const val = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      perm[i] = i;
      val[i] = rand();
    }
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = perm[i];
      perm[i] = perm[j];
      perm[j] = t;
    }
    for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];

    function noise(x, y, z) {
      const xf = Math.floor(x);
      const yf = Math.floor(y);
      const zf = Math.floor(z);
      let u = x - xf;
      let v = y - yf;
      let w = z - zf;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      w = w * w * (3 - 2 * w);
      const X = xf & 255;
      const Y = yf & 255;
      const Z = zf & 255;
      const A = perm[X] + Y;
      const B = perm[X + 1] + Y;
      const A0 = perm[A & 255] + Z;
      const A1 = perm[(A + 1) & 255] + Z;
      const B0 = perm[B & 255] + Z;
      const B1 = perm[(B + 1) & 255] + Z;
      const at = (h) => val[perm[h & 255]];
      const x00 = at(A0) + (at(B0) - at(A0)) * u;
      const x10 = at(A1) + (at(B1) - at(A1)) * u;
      const x01 = at(A0 + 1) + (at(B0 + 1) - at(A0 + 1)) * u;
      const x11 = at(A1 + 1) + (at(B1 + 1) - at(A1 + 1)) * u;
      const y0 = x00 + (x10 - x00) * v;
      const y1 = x01 + (x11 - x01) * v;
      return y0 + (y1 - y0) * w;
    }

    function fbm(x, y, z, oct) {
      let sum = 0;
      let amp = 0.5;
      let norm = 0;
      for (let i = 0; i < oct; i++) {
        sum += noise(x, y, z) * amp;
        norm += amp;
        amp *= 0.5;
        x = x * 2.03 + 17.1;
        y = y * 2.03 + 5.7;
        z = z * 2.03 + 11.3;
      }
      return sum / norm;
    }

    // 1 along thin noise creases, falling to 0 away from them
    function ridge(x, y, z, oct) {
      return 1 - Math.abs(fbm(x, y, z, oct) * 2 - 1);
    }

    return { noise, fbm, ridge };
  }

  // ---------------------------------------------------------------- Planets
  // Each biome maps a point on the unit sphere to { c: rgb, e: emissive rgb, s: gloss, cloud }.
  // `height` is split out so relief shading can sample it twice without redoing the colour work
  const BIOMES = {
    // Ecumenopolis: angular steel city plates under a lattice of golden streets
    core: {
      air: [120, 185, 255],
      airPower: 0.95,
      bump: 1.1,
      height: (n, x, y, z) => n.fbm(x * 2.1, y * 2.1, z * 2.1, 4),
      surface(n, x, y, z, h) {
        const cell = (f, o) => n.noise(Math.floor(x * f) + o, Math.floor(y * f), Math.floor(z * f));
        const plate = cell(9, 0);
        const block = cell(24, 50);
        const district = smooth(0.36, 0.6, h);
        let c = mix([34, 44, 64], [124, 136, 156], plate * 0.55 + block * 0.3 + (h - 0.5) * 0.8);
        c = mix([26, 38, 62], c, 0.35 + district * 0.65);
        const artery = smooth(0.95, 0.992, n.ridge(x * 3.4 + 9, y * 3.4, z * 3.4, 2));
        const spark = smooth(0.6, 0.85, n.noise(x * 38, y * 38, z * 38));
        const lights = spark * (0.3 + district * (0.5 + block * 0.7)) + artery;
        return {
          c: mix(c, [214, 164, 96], artery * 0.6),
          e: [255 * lights, 172 * lights, 78 * lights],
          s: 0.3,
          cloud: smooth(0.62, 0.84, n.fbm(x * 2.4 + 31, y * 4.6, z * 2.4, 4)) * 0.4,
        };
      },
    },
    // Temperate garden world: oceans, forests, ice caps and weather
    shipyard: {
      air: [110, 200, 255],
      airPower: 0.95,
      bump: 2.4,
      height: (n, x, y, z) => n.fbm(x * 1.75, y * 1.75, z * 1.75, 6),
      seaLevel: 0.5,
      surface(n, x, y, z, h) {
        const land = smooth(0.495, 0.515, h);
        const sea = mix([8, 38, 82], [28, 118, 150], smooth(0.36, 0.5, h));
        let soil = mix([44, 104, 52], [120, 122, 66], smooth(0.51, 0.6, h));
        soil = mix(soil, [128, 108, 86], smooth(0.6, 0.7, h));
        const cap = smooth(0.8, 0.9, Math.abs(y) + (h - 0.5) * 0.5);
        const warp = n.fbm(x * 1.6 + 7, y * 1.6, z * 1.6, 3) * 1.6;
        return {
          c: mix(mix(sea, soil, land), [232, 242, 248], cap),
          e: null,
          s: (1 - land) * (1 - cap) * 0.85,
          cloud: smooth(0.53, 0.72, n.fbm(x * 2 + warp, y * 3.6 + warp, z * 2 + 40, 6)) * 0.92,
        };
      },
    },
    // Glacial fortress: pale ice sheets split by deep blue crevasses
    shield: {
      air: [165, 232, 255],
      airPower: 0.85,
      bump: 2.6,
      height: (n, x, y, z) => n.fbm(x * 2, y * 2, z * 2, 5),
      surface(n, x, y, z, h) {
        const crack = smooth(0.93, 0.995, n.ridge(x * 2.7 + 4, y * 2.7, z * 2.7, 4));
        let c = mix([92, 142, 176], [226, 240, 248], smooth(0.36, 0.6, h));
        c = mix(c, [22, 74, 118], crack * 0.85);
        return {
          c,
          e: null,
          s: 0.4,
          cloud: smooth(0.62, 0.84, n.fbm(x * 2.2 + 12, y * 4.4, z * 2.2, 4)) * 0.4,
        };
      },
    },
    // Volcanic foundry: basalt crust with molten seams
    foundry: {
      air: [255, 128, 66],
      airPower: 0.7,
      bump: 3,
      height: (n, x, y, z) => n.fbm(x * 2.3, y * 2.3, z * 2.3, 5),
      surface(n, x, y, z, h) {
        const heat = smooth(0.38, 0.62, n.fbm(x * 1.4 + 20, y * 1.4, z * 1.4, 3));
        const seam = n.ridge(x * 2.4 + 3, y * 2.4, z * 2.4, 5);
        const glow = smooth(0.86, 0.985, seam) * heat;
        const hot = smooth(0.955, 0.998, seam) * heat;
        return {
          c: mix([30, 25, 29], [88, 72, 70], smooth(0.34, 0.68, h)),
          e: [255 * (glow * 0.75 + hot), 84 * glow + 150 * hot, 18 * glow + 70 * hot],
          s: 0.05,
          cloud: 0,
        };
      },
    },
    // Relay gas giant: sheared sapphire bands and storm ovals
    relay: {
      air: [120, 180, 255],
      airPower: 1,
      surface(n, x, y, z) {
        const w = n.fbm(x * 2.2, y * 2.2, z * 2.2, 4) - 0.5;
        const lat = y + w * 0.13;
        const band = n.noise(3.7, lat * 6.5 + 20, 1.3) * 0.7 + n.noise(8.1, lat * 19 + 20, 4.4) * 0.3;
        const streak = n.fbm(x * 3 + w * 3, lat * 22, z * 3, 3);
        let c = mix([24, 62, 128], [96, 164, 218], smooth(0.25, 0.68, band));
        c = mix(c, [214, 234, 246], smooth(0.62, 0.86, band * 0.75 + streak * 0.35) * 0.85);
        const sx = x - 0.45;
        const sy = (y - 0.3) * 2.1;
        const storm = z > 0 ? 1 - smooth(0.1, 0.24, Math.hypot(sx, sy)) : 0;
        c = mix(c, [236, 246, 255], storm * 0.75);
        return { c, e: null, s: 0.1, cloud: 0 };
      },
    },
  };

  const planetCache = new Map();

  function planetTexture(type, seed) {
    const key = type + ":" + seed;
    if (planetCache.has(key)) return planetCache.get(key);

    const biome = BIOMES[type] || BIOMES.core;
    const size = PLANET_TEX;
    const cv = makeCanvas(size, size);
    const g = cv.getContext("2d");
    const img = g.createImageData(size, size);
    const px = img.data;
    const R = size * PLANET_RATIO;
    const mid = size / 2;
    const n = makeNoise(seed * 7 + type.length * 131 + 3);
    const rand = makeRng(seed + 91);

    // Axial tilt and spin; the light is rotated along so relief can be sampled in surface space
    const tilt = (rand() - 0.5) * 0.8;
    const spin = type === "relay" ? 0 : rand() * Math.PI * 2;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const cs = Math.cos(spin);
    const ss = Math.sin(spin);
    const toSurface = (x, y, z) => {
      const x1 = x * ct + y * st;
      const y1 = -x * st + y * ct;
      return [x1 * cs + z * ss, y1, -x1 * ss + z * cs];
    };
    const sunS = toSurface(SUN[0], SUN[1], SUN[2]);
    const air = biome.air;
    const EPS = 0.03;

    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5 - mid) / R;
        const y = (j + 0.5 - mid) / R;
        const d = Math.hypot(x, y);
        const o = (j * size + i) * 4;

        if (d >= 1) {
          // Atmosphere halo, strongest on the sunward limb and faded out before the texture edge
          if (d > 1.24) continue;
          const lit = clamp01(((x * SUN[0] + y * SUN[1]) / d) * 0.95 + 0.38);
          const a = Math.exp(-(d - 1) / 0.055) * lit * biome.airPower * (1 - smooth(1.12, 1.24, d));
          px[o] = air[0];
          px[o + 1] = air[1];
          px[o + 2] = air[2];
          px[o + 3] = a * 215;
          continue;
        }

        const z = Math.sqrt(1 - d * d);
        const s = toSurface(x, y, z);
        let h = 0;
        let relief = 0;
        if (biome.height) {
          // Relief: compare height with a point one step towards the sun
          h = biome.height(n, s[0], s[1], s[2]);
          const h2 = biome.height(n, s[0] + sunS[0] * EPS, s[1] + sunS[1] * EPS, s[2] + sunS[2] * EPS);
          const floor = biome.seaLevel || 0;
          relief = (Math.max(floor, h) - Math.max(floor, h2)) * biome.bump;
        }
        const m = biome.surface(n, s[0], s[1], s[2], h);

        const ndl = x * SUN[0] + y * SUN[1] + z * SUN[2];
        const day = smooth(-0.14, 0.5, ndl);
        const light = 0.035 + day * clamp01(0.42 + ndl * 0.72) * (1 + Math.max(-0.5, Math.min(0.5, relief))) * 1.12;

        const col = mix(m.c, [240, 246, 252], m.cloud);
        const spec = m.s * (1 - m.cloud) * Math.pow(clamp01(2 * ndl * z - SUN[2]), 22) * 150;
        const fres = Math.pow(1 - z, 2.6) * biome.airPower;
        const airLit = fres * (0.06 + day * 0.95);
        // Warm band where sunset crosses the terminator
        const dusk = Math.exp(-Math.pow((ndl - 0.06) / 0.11, 2)) * 13;
        const night = m.e ? (0.32 + (1 - day) * 0.8) * (1 - m.cloud) : 0;

        let r = col[0] * light + spec + air[0] * airLit + dusk * 1.5;
        let gr = col[1] * light + spec + air[1] * airLit + dusk * 0.7;
        let b = col[2] * light + spec + air[2] * airLit;
        if (m.e) {
          r += m.e[0] * night;
          gr += m.e[1] * night;
          b += m.e[2] * night;
        }
        px[o] = r;
        px[o + 1] = gr;
        px[o + 2] = b;
        px[o + 3] = 255 * clamp01((1 - d) * R + 0.35);
      }
    }
    g.putImageData(img, 0, 0);

    if (planetCache.size > 90) planetCache.delete(planetCache.keys().next().value);
    planetCache.set(key, cv);
    return cv;
  }

  // Citadel deflector: a hex lattice wrapped on a sphere, bright only near the limb
  let shieldCanvas = null;
  function shieldTexture() {
    if (shieldCanvas) return shieldCanvas;
    const size = 256;
    shieldCanvas = makeCanvas(size, size);
    const g = shieldCanvas.getContext("2d");
    const img = g.createImageData(size, size);
    const R = size / 2 - 1;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5 - size / 2) / R;
        const y = (j + 0.5 - size / 2) / R;
        const d = Math.hypot(x, y);
        if (d >= 1) continue;
        const z = Math.sqrt(1 - d * d);
        const k = (Math.acos(z) / Math.max(1e-4, d)) * 4.4;
        // Distance to the nearest hex cell border
        const u = x * k;
        const v = y * k;
        const W = 1.7320508;
        const ax = u - Math.round(u);
        const ay = v - Math.round(v / W) * W;
        const bx = u - 0.5 - Math.round(u - 0.5);
        const by = v - W / 2 - Math.round((v - W / 2) / W) * W;
        const useA = ax * ax + ay * ay < bx * bx + by * by;
        const hx = Math.abs(useA ? ax : bx);
        const hy = Math.abs(useA ? ay : by);
        const edge = 0.5 - Math.max(hx, hx * 0.5 + hy * 0.8660254);
        const line = 1 - smooth(0.02, 0.075, edge);
        const rim = Math.pow(d, 5);
        const a = line * (0.05 + rim * 0.6) + Math.pow(d, 12) * 0.6;
        const o = (j * size + i) * 4;
        img.data[o] = 96;
        img.data[o + 1] = 250;
        img.data[o + 2] = 196;
        img.data[o + 3] = 255 * clamp01(a) * clamp01((1 - d) * R);
      }
    }
    g.putImageData(img, 0, 0);
    return shieldCanvas;
  }

  // ---------------------------------------------------------------- Ships
  // Drawn top-down in unit space, nose at +x. `half` outlines run nose to tail along the port side
  // and are mirrored, with a lit port face and a shaded starboard face for a faceted hull.
  function shipKit(g, t) {
    const path = (pts, sign) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y * sign) : g.moveTo(x, y * sign)));
      g.closePath();
    };
    const kit = {
      half(pts, lite = t.lite, dark = t.dark, outline = true) {
        for (const sign of [1, -1]) {
          path(pts, sign);
          g.fillStyle = sign === 1 ? lite : dark;
          g.fill();
          if (outline) {
            g.strokeStyle = "rgba(6, 10, 18, 0.85)";
            g.lineWidth = 0.035;
            g.stroke();
          }
        }
      },
      line(pts, color, w) {
        g.strokeStyle = color;
        g.lineWidth = w;
        for (const sign of [1, -1]) {
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y * sign) : g.moveTo(x, y * sign)));
          g.stroke();
        }
      },
      oval(x, y, rx, ry, color) {
        g.fillStyle = color;
        for (const sign of y ? [1, -1] : [1]) {
          g.beginPath();
          g.ellipse(x, y * sign, rx, ry, 0, 0, Math.PI * 2);
          g.fill();
        }
      },
      // Engine plume: soft faction-coloured flare with a white-hot throat
      engine(x, y, r, len) {
        g.save();
        g.globalCompositeOperation = "lighter";
        for (const sign of y ? [1, -1] : [1]) {
          g.save();
          g.translate(x, y * sign);
          g.scale(len, r);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
          gr.addColorStop(0, "rgba(255, 255, 255, 1)");
          gr.addColorStop(0.25, `rgba(${t.glow}, 0.95)`);
          gr.addColorStop(1, `rgba(${t.glow}, 0)`);
          g.fillStyle = gr;
          g.fillRect(-1, -1, 2, 2);
          g.restore();
        }
        g.restore();
      },
      windows(list, color = "#ffe2a0", s = 0.03) {
        g.fillStyle = color;
        for (const [x, y] of list) {
          g.fillRect(x, y - s / 2, s * 1.5, s);
          g.fillRect(x, -y - s / 2, s * 1.5, s);
        }
      },
    };
    return kit;
  }

  const rebel = {
    // Cross-winged starfighter
    fighter(k, t, b) {
      k.engine(-0.82, 0.24, 0.17, 0.42 * b);
      k.half([[0.12, -0.12], [-0.16, -0.94], [-0.5, -0.94], [-0.66, -0.12]], t.lite, t.mid);
      k.half([[-0.02, -0.52], [-0.07, -0.7], [-0.55, -0.7], [-0.58, -0.52]], t.trim, t.trim, false);
      k.line([[-0.4, -0.95], [0.5, -0.95]], t.lite, 0.075);
      k.half([[-0.02, -0.15], [-0.02, -0.35], [-0.78, -0.35], [-0.78, -0.15]], t.mid, t.dark);
      k.half([[1.05, 0], [0.98, -0.08], [0.2, -0.17], [-0.7, -0.15], [-0.7, 0]]);
      k.half([[0.98, 0], [0.92, -0.08], [0.66, -0.115], [0.66, 0]], t.trim, t.trim, false);
      k.oval(0.08, 0, 0.2, 0.085, "#0b1a28");
    },
    // Broad arrowhead racer
    interceptor(k, t, b) {
      k.engine(-0.74, 0.27, 0.19, 0.6 * b);
      k.line([[-0.3, -0.62], [0.32, -0.62]], t.mid, 0.08);
      k.half([[1.05, 0], [0.96, -0.12], [0.25, -0.3], [-0.45, -0.66], [-0.72, -0.6], [-0.6, -0.14], [-0.66, 0]]);
      k.half([[0.82, -0.05], [0.8, -0.13], [0.1, -0.3], [-0.05, -0.2]], t.trim, t.trim, false);
      k.half([[-0.18, -0.16], [-0.22, -0.4], [-0.78, -0.4], [-0.78, -0.16]], t.mid, t.dark);
      k.oval(0.08, 0, 0.26, 0.11, "#0b1a28");
    },
    // Long-nacelle ordnance bomber
    bomber(k, t, b) {
      k.engine(-1.0, 0.62, 0.2, 0.42 * b);
      k.half([[0.05, 0], [0.05, -0.62], [-0.32, -0.62], [-0.32, 0]], t.mid, t.dark);
      k.half([[0.42, -0.47], [0.52, -0.62], [0.42, -0.77], [-0.95, -0.74], [-0.95, -0.5]], t.lite, t.mid);
      k.half([[0.3, -0.47], [0.3, -0.77], [0.08, -0.77], [0.08, -0.47]], t.trim, t.trim, false);
      k.half([[0.5, 0], [0.45, -0.11], [-0.75, -0.13], [-0.75, 0]], t.mid, t.dark);
      k.half([[1.05, 0], [0.96, -0.2], [0.5, -0.28], [0.36, -0.12], [0.36, 0]]);
      k.oval(0.68, 0, 0.17, 0.1, "#0b1a28");
      k.oval(-0.34, 0, 0.12, 0.12, "#ffc04a");
    },
    // Hammerhead frigate
    cruiser(k, t, b) {
      k.engine(-1.0, 0.13, 0.13, 0.38 * b);
      k.engine(-0.96, 0.34, 0.13, 0.34 * b);
      k.half([[0.68, 0], [0.62, -0.13], [0.08, -0.17], [-0.12, -0.4], [-0.78, -0.48], [-0.94, -0.36], [-0.94, 0]]);
      k.half([[-0.18, -0.4], [-0.3, -0.62], [-0.72, -0.64], [-0.72, -0.47]], t.mid, t.dark);
      k.half([[1.05, 0], [1.02, -0.26], [0.76, -0.34], [0.6, -0.2], [0.6, 0]]);
      k.half([[0.98, -0.06], [0.96, -0.24], [0.86, -0.28], [0.86, -0.06]], t.trim, t.trim, false);
      k.half([[-0.2, -0.16], [-0.24, -0.42], [-0.36, -0.44], [-0.36, -0.16]], t.trim, t.trim, false);
      k.half([[0.12, 0], [0.04, -0.08], [-0.7, -0.14], [-0.8, 0]], t.mid, t.deep);
      k.line([[-0.42, -0.24], [-0.86, -0.26]], "rgba(20, 30, 42, 0.7)", 0.025);
      k.windows([[0.5, 0.08], [0.36, 0.09], [0.22, 0.1], [-0.46, 0.33], [-0.58, 0.34], [-0.7, 0.34]]);
      k.half([[-0.4, 0], [-0.43, -0.09], [-0.58, -0.09], [-0.58, 0]], "#f2f7fb", t.mid);
    },
    // Organic star cruiser with blister hull
    dreadnought(k, t, b) {
      for (const [x, y, r] of [[-1.0, 0, 0.13], [-0.98, 0.17, 0.12], [-0.9, 0.34, 0.1]]) k.engine(x, y, r, 0.32 * b);
      k.half([[0.2, -0.24], [0.02, -0.5], [-0.42, -0.58], [-0.72, -0.5], [-0.66, -0.28]], t.mid, t.dark);
      k.half([
        [1.06, 0], [1.02, -0.07], [0.86, -0.14], [0.56, -0.2], [0.28, -0.29], [-0.08, -0.34],
        [-0.45, -0.36], [-0.76, -0.4], [-0.93, -0.32], [-0.97, -0.14], [-0.97, 0],
      ]);
      k.half([[0.74, -0.1], [0.7, -0.17], [0.3, -0.28], [0.22, -0.2]], t.trim, t.trim, false);
      k.half([[-0.52, -0.2], [-0.52, -0.365], [-0.62, -0.38], [-0.62, -0.2]], t.trim, t.trim, false);
      k.half([[0.66, 0], [0.5, -0.07], [-0.1, -0.15], [-0.74, -0.16], [-0.82, 0]], t.mid, t.dark);
      for (const [x, y, r] of [[0.02, 0.24, 0.07], [-0.24, 0.26, 0.085], [-0.76, 0.27, 0.07], [-0.34, 0.47, 0.06]]) {
        k.oval(x, y, r * 1.5, r, t.deep);
        k.oval(x + 0.012, y, r * 1.25, r * 0.74, t.lite);
      }
      k.half([[-0.18, 0], [-0.24, -0.08], [-0.5, -0.09], [-0.56, 0]], "#f4f9fc", t.mid);
      k.windows([[0.82, 0.05], [0.68, 0.08], [0.54, 0.11], [0.4, 0.14], [0.14, 0.14], [0, 0.15], [-0.14, 0.17], [-0.62, 0.12], [-0.7, 0.12], [-0.08, 0.44], [-0.2, 0.46]], "#ffe2a0", 0.022);
    },
  };

  const imperial = {
    // Dagger-winged fighter around a ball cockpit
    fighter(k, t, b) {
      k.engine(-0.42, 0.1, 0.13, 0.4 * b);
      k.half([[0.1, 0], [0.06, -0.72], [-0.2, -0.72], [-0.14, 0]], t.mid, t.dark);
      k.half([[1.0, -0.62], [0.1, -0.9], [-0.85, -0.76], [-0.42, -0.62], [0.16, -0.6]], t.deep, "#16171d");
      k.line([[1.0, -0.62], [0.1, -0.88], [-0.85, -0.76]], t.trim, 0.1);
      k.oval(0, 0, 0.36, 0.36, "#0a0c12");
      k.oval(0.01, 0, 0.31, 0.31, t.lite);
      k.oval(0.12, 0, 0.17, 0.17, "#2b0a12");
      k.oval(0.13, 0, 0.09, 0.09, t.trim);
    },
    // Forward-swept blade wings
    interceptor(k, t, b) {
      k.engine(-0.8, 0.09, 0.15, 0.62 * b);
      k.half([[-0.02, -0.1], [-0.16, -0.46], [0.86, -0.72], [-0.2, -0.86], [-0.62, -0.6], [-0.66, -0.12]], t.mid, t.dark);
      k.line([[0.86, -0.72], [-0.2, -0.84], [-0.6, -0.59]], t.trim, 0.09);
      k.half([[1.06, 0], [0.4, -0.1], [-0.1, -0.2], [-0.76, -0.18], [-0.84, 0]]);
      k.oval(0.2, 0, 0.22, 0.075, "#2b0a12");
      k.line([[-0.2, -0.1], [-0.7, -0.1]], t.trim, 0.05);
    },
    // Twin-hull bomber between bent solar panels
    bomber(k, t, b) {
      k.engine(-0.74, 0.22, 0.19, 0.4 * b);
      k.half([[0.1, 0], [0.1, -0.8], [-0.2, -0.8], [-0.2, 0]], t.mid, t.dark);
      k.half([[0.66, -0.7], [0.5, -0.88], [-0.6, -0.88], [-0.76, -0.7]], t.deep, "#16171d");
      k.line([[0.66, -0.7], [0.5, -0.88], [-0.6, -0.88], [-0.76, -0.7]], t.trim, 0.075);
      k.half([[0.64, -0.24], [0.54, -0.42], [-0.62, -0.42], [-0.72, -0.24], [-0.62, -0.06], [0.54, -0.06]], t.lite, t.mid);
      k.half([[0.22, -0.06], [0.22, -0.42], [0.06, -0.42], [0.06, -0.06]], t.trim, t.trim, false);
      k.oval(0.46, 0.24, 0.1, 0.1, "#2b0a12");
      k.oval(-0.32, 0.24, 0.08, 0.08, "#ffc04a");
    },
    // Armoured wedge
    cruiser(k, t, b) {
      k.engine(-0.94, 0, 0.17, 0.36 * b);
      k.engine(-0.92, 0.32, 0.14, 0.32 * b);
      k.half([[1.08, 0], [-0.78, -0.66], [-0.92, -0.56], [-0.86, 0]]);
      k.line([[1.0, -0.03], [-0.78, -0.6]], t.trim, 0.05);
      k.half([[0.46, 0], [-0.5, -0.34], [-0.72, -0.34], [-0.72, 0]], t.mid, t.deep);
      k.half([[0.12, 0], [-0.44, -0.2], [-0.66, -0.2], [-0.66, 0]], t.lite, t.dark);
      k.line([[0.6, -0.08], [-0.6, -0.48]], "rgba(12, 14, 22, 0.55)", 0.025);
      k.windows([[0.5, 0.1], [0.34, 0.15], [0.16, 0.21], [-0.02, 0.27], [-0.2, 0.33], [-0.4, 0.4], [-0.6, 0.45]]);
      k.half([[-0.4, 0], [-0.44, -0.24], [-0.56, -0.24], [-0.56, 0]], "#d8dae2", t.mid);
    },
    // Dagger super-capital with a city-like spine
    dreadnought(k, t, b) {
      for (const [x, y, r] of [[-0.98, 0, 0.13], [-0.96, 0.2, 0.12], [-0.93, 0.4, 0.1]]) k.engine(x, y, r, 0.3 * b);
      k.half([[1.12, 0], [0.5, -0.17], [-0.3, -0.46], [-0.78, -0.62], [-0.95, -0.52], [-0.82, -0.3], [-0.92, 0]]);
      k.line([[1.02, -0.02], [0.5, -0.13], [-0.3, -0.41], [-0.8, -0.57]], t.trim, 0.04);
      k.half([[0.66, 0], [0.3, -0.12], [-0.4, -0.32], [-0.74, -0.38], [-0.74, 0]], t.mid, t.deep);
      k.half([[0.36, 0], [0.12, -0.1], [-0.38, -0.2], [-0.7, -0.22], [-0.7, 0]], t.lite, t.dark);
      k.half([[0.08, 0], [0, -0.055], [-0.4, -0.08], [-0.4, 0]], t.deep, "#16171d");
      k.line([[0.8, -0.05], [-0.62, -0.5]], "rgba(12, 14, 22, 0.5)", 0.018);
      k.windows([
        [0.78, 0.06], [0.64, 0.09], [0.5, 0.11], [0.36, 0.15], [0.22, 0.2], [0.08, 0.25], [-0.08, 0.31], [-0.24, 0.36], [-0.42, 0.42], [-0.6, 0.47],
        [0.2, 0.05], [0.04, 0.09], [-0.12, 0.12], [-0.28, 0.15], [-0.56, 0.16], [-0.5, 0.28], [-0.34, 0.25],
      ], "#ffe2a0", 0.022);
      k.half([[-0.44, 0], [-0.47, -0.17], [-0.58, -0.17], [-0.6, 0]], "#e2e4ec", t.mid);
      k.oval(-0.53, 0.12, 0.035, 0.035, t.trim);
    },
  };

  const spriteCache = new Map();

  // Returns { canvas, half }: draw centred, `half` CSS pixels to each side
  function shipSprite(shipClass, owner, size, boosted, dpr) {
    const key = `${shipClass}|${owner}|${size}|${boosted ? 1 : 0}|${dpr}`;
    let sp = spriteCache.get(key);
    if (sp) return sp;
    const t = TRIM[owner] || TRIM.neutral;
    const half = size * 1.75;
    const res = dpr * 2;
    const canvas = makeCanvas(half * 2 * res, half * 2 * res);
    const g = canvas.getContext("2d");
    g.translate(canvas.width / 2, canvas.height / 2);
    g.scale(size * res, size * res);
    g.lineJoin = "round";
    const set = owner === "enemy" ? imperial : rebel;
    (set[shipClass] || set.fighter)(shipKit(g, t), t, boosted ? 1.7 : 1);
    sp = { canvas, half };
    spriteCache.set(key, sp);
    return sp;
  }

  // Orbital platforms: "base" command station, "forge" smelter, "relay" comm satellite
  function stationSprite(kind, owner, size, dpr) {
    const key = `st:${kind}|${owner}|${size}|${dpr}`;
    let sp = spriteCache.get(key);
    if (sp) return sp;
    const t = TRIM[owner] || TRIM.neutral;
    const half = size * 1.5;
    const res = dpr * 2;
    const canvas = makeCanvas(half * 2 * res, half * 2 * res);
    const g = canvas.getContext("2d");
    g.translate(canvas.width / 2, canvas.height / 2);
    g.scale(size * res, size * res);
    g.lineJoin = "round";
    const k = shipKit(g, t);
    const box = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
      g.strokeStyle = "rgba(6, 10, 18, 0.85)";
      g.lineWidth = 0.05;
      g.strokeRect(x, y, w, h);
    };
    if (kind === "relay") {
      for (const s of [-1, 1]) {
        box(s > 0 ? 0.3 : -1.1, -0.26, 0.8, 0.52, "#1c4f8c");
        g.strokeStyle = "rgba(150, 215, 255, 0.7)";
        g.lineWidth = 0.05;
        g.beginPath();
        for (let i = 1; i < 4; i++) {
          g.moveTo(s * (0.3 + i * 0.2), -0.26);
          g.lineTo(s * (0.3 + i * 0.2), 0.26);
        }
        g.stroke();
      }
      box(-0.24, -0.36, 0.48, 0.72, t.mid);
      k.oval(0, -0.48, 0.34, 0.15, t.lite);
      k.oval(0, -0.5, 0.09, 0.05, t.trim);
    } else {
      // Saucer over a central spire, seen side-on
      box(-0.09, -1, 0.18, 0.7, t.mid);
      box(-0.17, 0.1, 0.34, 0.75, t.dark);
      box(-0.42, 0.4, 0.84, 0.16, t.mid);
      g.beginPath();
      g.moveTo(-1, 0);
      g.lineTo(-0.5, -0.3);
      g.lineTo(0.5, -0.3);
      g.lineTo(1, 0);
      g.lineTo(0.5, 0.2);
      g.lineTo(-0.5, 0.2);
      g.closePath();
      const gr = g.createLinearGradient(-0.6, 0.2, 0.6, -0.3);
      gr.addColorStop(0, t.deep);
      gr.addColorStop(1, t.lite);
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = "rgba(6, 10, 18, 0.85)";
      g.lineWidth = 0.05;
      g.stroke();
      g.fillStyle = t.trim;
      g.fillRect(-0.8, -0.03, 1.6, 0.08);
      if (kind === "forge") {
        g.save();
        g.globalCompositeOperation = "lighter";
        const f = g.createRadialGradient(0, 0.85, 0, 0, 0.85, 0.6);
        f.addColorStop(0, "rgba(255, 220, 150, 1)");
        f.addColorStop(0.35, "rgba(255, 130, 40, 0.8)");
        f.addColorStop(1, "rgba(255, 90, 20, 0)");
        g.fillStyle = f;
        g.fillRect(-0.7, 0.2, 1.4, 1.3);
        g.restore();
      } else {
        g.fillStyle = "#ffe2a0";
        for (let i = -2; i <= 2; i++) g.fillRect(i * 0.18 - 0.03, -0.2, 0.07, 0.07);
      }
    }
    sp = { canvas, half };
    spriteCache.set(key, sp);
    return sp;
  }

  // ---------------------------------------------------------------- Backdrop
  let backdrop = null;
  function nebula() {
    if (backdrop) return backdrop;
    const w = 400;
    const h = 250;
    backdrop = makeCanvas(w, h);
    const g = backdrop.getContext("2d");
    const img = g.createImageData(w, h);
    const n = makeNoise(4021);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = i / 100;
        const y = j / 100;
        const warp = n.fbm(x * 0.9, y * 0.9, 2.2, 3);
        // A dust lane running lower left to upper right
        const lane = Math.exp(-Math.pow((y - 2.1 + x * 0.42 + (warp - 0.5) * 1.7) / 0.72, 2));
        const gas = smooth(0.38, 0.8, n.fbm(x * 1.5 + warp, y * 1.5 + warp, 7.7, 5));
        const dust = smooth(0.5, 0.75, n.fbm(x * 2.6 + 9, y * 2.6 + warp * 2, 3.1, 5));
        const a = lane * gas * (1 - dust * 0.7);
        const warm = smooth(0.45, 0.7, n.fbm(x * 0.8 + 30, y * 0.8, 1.1, 3));
        const o = (j * w + i) * 4;
        const jitter = ((i * 73 + j * 151) % 7) / 7;
        img.data[o] = 3 + a * (18 + warm * 40) + jitter;
        img.data[o + 1] = 6 + a * (52 - warm * 14) + jitter;
        img.data[o + 2] = 13 + a * (84 - warm * 10) + jitter;
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return backdrop;
  }

  // ---------------------------------------------------------------- HTML hooks
  // <i data-icon="relay"> gets the class insignia, <i data-planet="relay"> a rendered globe
  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${ICONS[el.dataset.icon]}"/></svg>`;
  });
  document.querySelectorAll("[data-planet]").forEach((el) => {
    const src = planetTexture(el.dataset.planet, 12);
    const c = makeCanvas(src.width, src.height);
    c.getContext("2d").drawImage(src, 0, 0);
    el.appendChild(c);
  });

  const iconPaths = {};
  for (const k of Object.keys(ICONS)) iconPaths[k] = new Path2D(ICONS[k]);

  window.GameArt = { PLANET_RATIO, planetTexture, shieldTexture, shipSprite, stationSprite, nebula, iconPaths };
})();
