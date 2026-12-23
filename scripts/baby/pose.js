export const HALF = 1.72;
// What the picture shows, when, and which article says so. Each track is [week, amount] pairs, blended between.
// `says`: the entries (content/items/) or weeks (content/weeks/) it comes from. Without one it's ours: the notes don't say.
const TRACKS = {
  tail: {
    what: "A tail",
    weeks: "6 to 9",
    says: ["week 6", "week 8", "week 10"],
    at: [
      [5, 1],
      [6, 1],
      [7, 0.85],
      [8, 0.5],
      [9, 0.2],
      [10, 0],
    ],
  },
  spine: {
    what: "The bones of the back",
    weeks: "6 to 7",
    says: ["week 6"],
    at: [
      [6, 1],
      [7, 0.7],
      [8, 0],
    ],
  },
  reach: {
    what: "Arms and legs: buds, then short, then in proportion",
    weeks: "from 6",
    says: ["week 6", "week 8", "week 12", "week 21"],
    at: [
      [5, 0],
      [6, 0.2],
      [7, 0.34],
      [8, 0.52],
      [9, 0.68],
      [10, 0.74],
      [12, 0.84],
      [16, 0.94],
      [21, 1.06],
      [42, 1.06],
    ],
  },
  head: {
    what: "The head: as long as the body, then half of it, then in proportion",
    weeks: "all",
    says: ["week 5", "week 11", "week 12", "week 15"],
    at: [
      [5, 0.6],
      [8, 0.68],
      [11, 0.72],
      [12, 0.69],
      [16, 0.64],
      [21, 0.6],
      [30, 0.61],
      [42, 0.63],
    ],
  },
  body: {
    at: [
      [5, 0.74],
      [8, 0.8],
      [11, 0.84],
      [12, 0.9],
      [16, 1.0],
      [21, 1.06],
      [42, 1.06],
    ],
  },
  fingers: {
    what: "Fingers: starting, then tiny, then separate",
    weeks: "from 8",
    says: ["week 8", "week 10", "week 11"],
    at: [
      [7, 0],
      [8, 0.12],
      [9, 0.25],
      [10, 0.38],
      [11, 0.55],
      [42, 0.55],
    ],
  },
  toes: {
    what: "Toes",
    weeks: "from 10",
    says: ["week 10", "week 11"],
    at: [
      [8, 0.1],
      [9, 0.3],
      [10, 0.7],
      [11, 1],
      [42, 1],
    ],
  },
  yolk: {
    what: "The yolk sac, until the placenta takes over",
    weeks: "5 to 10",
    says: ["week 8"],
    at: [
      [5, 1],
      [8, 1],
      [9, 0.8],
      [10, 0.5],
      [11, 0],
    ],
  },
  placenta: {
    what: "The placenta, building and then taking over",
    weeks: "from 8",
    says: ["week 8", "the-umbilical-cord"],
    at: [
      [7, 0],
      [8, 0.3],
      [10, 0.6],
      [16, 0.85],
      [24, 1],
      [42, 1],
    ],
  },
  eyeSide: {
    what: "Eyes at the sides of the head, then at the front",
    weeks: "front by 16",
    says: ["week 16"],
    at: [
      [5, 1.3],
      [8, 1.15],
      [12, 0.75],
      [16, 0.43],
      [42, 0.43],
    ],
  },
  ear: {
    what: "Ears: buds, then in the right place",
    weeks: "buds at 7, placed by 16",
    says: ["week 7", "week 16"],
    at: [
      [6, 0],
      [7, 0.4],
      [10, 0.7],
      [16, 1],
      [42, 1],
    ],
  },
  earY: {
    at: [
      [7, -0.52],
      [12, -0.34],
      [16, -0.16],
      [42, -0.16],
    ],
  },
  nose: {
    what: "A nose and lips",
    weeks: "from 7",
    says: ["week 7", "week 8"],
    at: [
      [6, 0],
      [7, 0.4],
      [9, 0.7],
      [12, 1],
      [42, 1],
    ],
  },
  neck: {
    what: "A longer neck",
    weeks: "from 14",
    says: ["week 14"],
    at: [
      [13, 0],
      [14, 1],
      [27, 1],
      [34, 0],
      [42, 0],
    ],
  },
  clear: {
    what: "See-through skin",
    weeks: "9 to 26",
    says: ["week 9", "week 27"],
    at: [
      [5, 0.8],
      [9, 1],
      [18, 0.8],
      [26, 0.5],
      [27, 0],
    ],
  },
  brow: {
    what: "Eyebrows: soft hair, then clear, then coloured",
    weeks: "from 13",
    says: ["week 13", "week 18", "week 23"],
    at: [
      [12, 0],
      [13, 0.35],
      [18, 0.65],
      [23, 1],
      [42, 1],
    ],
  },
  hair: {
    what: "Hair on the head",
    weeks: "from 13, more from 30",
    says: ["week 13", "week 18", "week 23", "week 30"],
    at: [
      [12, 0],
      [13, 0.08],
      [18, 0.25],
      [23, 0.42],
      [29, 0.45],
      [30, 0.65],
      [38, 1],
      [42, 1],
    ],
  },
  lanugo: {
    what: "Lanugo, the fine hair all over",
    weeks: "15 to 37, darker from 23",
    says: ["week 15", "term-lanugo", "card-baby-is-furry"],
    at: [
      [14, 0],
      [15, 0.35],
      [22, 0.55],
      [23, 0.9],
      [29, 0.85],
      [30, 0.6],
      [38, 0],
    ],
  },
  fnail: {
    what: "Fingernails",
    weeks: "from 14, to the fingertips by 22",
    says: ["week 14", "week 22"],
    at: [
      [13, 0],
      [14, 0.35],
      [18, 0.7],
      [22, 1],
      [42, 1],
    ],
  },
  tnail: {
    what: "Toenails",
    weeks: "from 14, formed by 30",
    says: ["week 14", "week 30"],
    at: [
      [13, 0],
      [14, 0.2],
      [29, 0.5],
      [30, 1],
      [42, 1],
    ],
  },
  twist: {
    what: "The cord, fully formed",
    weeks: "by 16",
    says: ["week 16", "the-umbilical-cord"],
    at: [
      [8, 0],
      [15, 0.5],
      [16, 1],
      [42, 1],
    ],
  },
  vernix: {
    what: "Vernix, the white coating",
    weeks: "from 19, much less past the date",
    says: ["week 19", "term-vernix"],
    at: [
      [18, 0],
      [19, 0.55],
      [22, 0.9],
      [40, 0.9],
      [41, 0.4],
      [42, 0.15],
    ],
  },
  lash: {
    what: "Eyelashes",
    weeks: "from 22",
    says: ["week 22"],
    at: [
      [21, 0],
      [22, 1],
      [42, 1],
    ],
  },
  plump: {
    what: "Thin, then filling out",
    weeks: "thin until 27, plumper from 30",
    says: ["week 26", "week 27", "week 30"],
    at: [
      [5, 0.74],
      [9, 0.72],
      [12, 0.74],
      [20, 0.76],
      [27, 0.76],
      [30, 0.86],
      [34, 0.92],
      [40, 0.97],
      [42, 0.97],
    ],
  },
  cheek: {
    at: [
      [5, 0],
      [9, 0.35],
      [12, 0.6],
      [27, 0.62],
      [30, 0.9],
      [36, 1.1],
      [42, 1.1],
    ],
  },
  wrinkle: {
    what: "Red, very wrinkly skin",
    weeks: "27, smoothing out by 30",
    says: ["week 27", "week 30"],
    at: [
      [26, 0],
      [27, 1],
      [28, 0.8],
      [29, 0.5],
      [30, 0.12],
      [32, 0],
    ],
  },
  red: {
    at: [
      [25, 0],
      [27, 0.75],
      [29, 0.45],
      [31, 0],
    ],
  },
  tuck: {
    what: "Legs bent up into the chest, tightly curled",
    weeks: "from 35",
    says: ["week 35", "week 36"],
    at: [
      [31, 0],
      [35, 0.85],
      [36, 1],
      [42, 1],
    ],
  },
  zoom: {
    what: "Room to move, then squashed",
    weeks: "fills the womb at 12; squashed from 32",
    says: ["week 12", "week 32", "week 35"],
    at: [
      [5, 0.5],
      [6, 0.62],
      [8, 0.74],
      [10, 0.88],
      [12, 1.03],
      [16, 0.98],
      [24, 1.03],
      [31, 1.1],
      [32, 1.13],
      [42, 1.17],
    ],
  },
};
// What belongs to a week rather than growing over several.
const MOMENTS = {
  eyes: { what: "Eyes: dark and uncovered, then shut", weeks: "uncovered to 8, shut from 9", says: ["week 7", "week 9", "week 14"] },
  open: { what: "Eyes open", weeks: "25 to 26 and 31; asleep otherwise", says: ["week 25", "week 31", "week 19"], in: [25, 26, 31] },
  thumb: { what: "A thumb to suck", weeks: "13 and 30", says: ["week 13", "week 30"], in: [13, 30] },
  yawn: { what: "A yawn", weeks: "18", says: ["week 18"], in: [18] },
  headDown: { what: "Head down", weeks: "from 32", says: ["week 32", "the-babys-position"], from: 32 },
  soft: { what: "The soft spots in the skull", weeks: "34", says: ["week 34", "term-fontanelles"], in: [34] },
};
const has = (name, w) => {
  const m = MOMENTS[name];
  return m.in ? m.in.includes(w) : w >= m.from;
};
// The labels: two things from that week's note you can see. [words, where]
const LABELS = {
  6: [
    ["Large head", "crown"],
    ["A tail", "tail"],
    ["Buds for arms", "hand"],
  ],
  7: [
    ["Large, dark eyes", "eye"],
    ["Ear buds", "ear"],
  ],
  8: [
    ["The tail, shorter", "tail"],
    ["Fingers starting", "hand"],
    ["Yolk sac", "yolk"],
  ],
  9: [
    ["Closed eyes", "eye"],
    ["Arms bent, like a hug", "hand"],
  ],
  10: [
    ["No tail now", "bum"],
    ["Tiny fingers", "hand"],
  ],
  11: [
    ["Head as long as the body", "crown"],
    ["Separate toes", "foot"],
  ],
  12: [
    ["Fully formed", "crown"],
    ["Legs still short", "foot"],
  ],
  13: [
    ["Soft hair", "hair"],
    ["A thumb to suck", "hand"],
  ],
  14: [
    ["Eyelids, shut", "eye"],
    ["A longer neck", "neck"],
  ],
  15: [
    ["Starting to hear", "ear"],
    ["Fine hair all over", "back"],
  ],
  16: [
    ["Eyes at the front", "eye"],
    ["Ears in place", "ear"],
    ["The cord, complete", "cord"],
  ],
  17: [["Fat starting to form", "back"]],
  18: [
    ["Yawning", "mouth"],
    ["Eyebrows and hair", "hair"],
  ],
  19: [["A white coat of vernix", "back"]],
  20: [["Cartilage turning to bone", "knee"]],
  21: [["Legs in proportion", "knee"]],
  22: [
    ["Eyelashes", "eye"],
    ["Nails to the fingertips", "hand"],
  ],
  23: [
    ["Colour in the hair", "hair"],
    ["Lanugo, darker", "back"],
  ],
  24: [["Eyes respond to light", "eye"]],
  25: [["Eyes open", "eye"]],
  26: [["Starting to fill out", "back"]],
  27: [
    ["Red, very wrinkly", "back"],
    ["Still very thin", "knee"],
  ],
  28: [["Moving regularly", "foot"]],
  29: [["Practising breathing", "chest"]],
  30: [
    ["More hair", "hair"],
    ["Wrinkles smoothing out", "back"],
    ["Toenails", "foot"],
  ],
  31: [["Eyes that focus", "eye"]],
  32: [
    ["Head down", "crown"],
    ["Quite squashed", "back"],
  ],
  33: [["Gaining weight", "back"]],
  34: [["Soft spots, where the skull hasn't joined", "soft"]],
  35: [["Legs up to the chest", "knee"]],
  36: [
    ["Tightly curled", "back"],
    ["Head moving down", "crown"],
  ],
  37: [["A firm grip", "hand"]],
  38: [["Lanugo mostly gone", "back"]],
  39: [["A third of the weight", "crown"]],
  40: [["Every part developed", "back"]],
  41: [["Less vernix now", "back"]],
  42: [["Less vernix now", "back"]],
};
const track = (name, w) => {
  const a = TRACKS[name].at;
  if (w <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++)
    if (w <= a[i][0]) {
      const [x, u] = a[i - 1],
        [y, v] = a[i];
      return u + ((v - u) * (w - x)) / (y - x);
    }
  return a[a.length - 1][1];
};
const poses = {};
function poseAt(w) {
  if (poses[w]) return poses[w];
  const t = Object.fromEntries(Object.keys(TRACKS).map((k) => [k, track(k, w)]));
  const k = t.plump,
    b = t.body,
    curl = Math.max(0, Math.min(1, (10 - w) / 4)),
    mix = (a, c, u) => a.map((x, i) => x + (c[i] - x) * u);
  const y = (v) => 0.1 + (v - 0.1) * b,
    by = ([x, v, z]) => [x * b, y(v), z];
  // An embryo is a comma; by 10 weeks, a baby sitting curled.
  const head = [...mix([-0.1, 0.56 + 0.05 * t.neck + (0.72 - t.head) * -0.5, 0], [-0.3, 0.38, 0], curl), t.head];
  const chest = [...mix(by([0.18, -0.2, 0]), [0.24, 0.02, 0], curl), 0.43 * k * b * (1 - 0.12 * curl)],
    belly = [...mix(by([0.1, -0.5, 0]), [0.3, -0.36, 0], curl), 0.52 * k * b * (1 - 0.28 * curl)],
    bum = [...mix(by([0.14, -0.8, 0]), [0.1, -0.66, 0], curl), 0.45 * k * b * (1 - 0.42 * curl)];
  const from = (a, c, r) => a.map((x, i) => x + (c[i] - x) * r),
    r = t.reach;
  const sh = [chest[0] - 0.08 - 0.06 * curl, chest[1] + 0.1 - 0.22 * curl, 0.34 * k * (1 + 0.12 * curl)],
    hip = [bum[0] - 0.08, bum[1] + 0.02, 0.28 * k * (1 - 0.3 * curl)];
  const off = (a, c) => a.map((x, i) => x + c[i] * r),
    lt = k * 0.94 * Math.min(1, 0.42 + 0.72 * r); // a bud is small all over
  // As the knees come up, the hands go up to the chin, clear of them.
  const lift = Math.min(1, t.tuck * 2.2);
  let elbow = off(sh, mix([-0.26, -0.3, 0.24 * k], [-0.26, -0.22, 0.31], lift)),
    hand = off(sh, mix([-0.72, -0.02, 0.06 * k], [-0.6, 0.18, 0.15], lift));
  if (has("thumb", w)) {
    elbow = [sh[0] - 0.34, sh[1] - 0.2, sh[2] + 0.18];
    hand = [head[0] - 0.86 * t.head, head[1] - 0.6 * t.head, 0.17];
  }
  const u = t.tuck,
    knee = off(hip, mix([-0.7, 0.34, 0.16 * k], [-0.7, 0.54, 0.14 * k], u)),
    ankle = off(hip, mix([-0.48, -0.2, 0.06 * k], [-0.66, 0.06, 0.02], u)),
    toe = off(hip, mix([-0.76, -0.3, 0.1 * k], [-0.92, -0.1, 0.04], u));
  const T = t.tail,
    end = [bum[0] - 0.1, bum[1] - 0.1, 0];
  const top = head[1] + t.head,
    bottom = bum[1] - bum[3];
  poses[w] = {
    ...t,
    w,
    tilt: 0.1 + 0.5 * curl,
    headAt: head,
    neckAt: [0.1, 0.5 * (head[1] + chest[1]) - 0.12, 0, (0.36 - 0.07 * t.neck) * k],
    chest,
    belly,
    bum,
    mid: (top + bottom) / 2,
    tailAt: [
      [...bum.slice(0, 3), bum[3] * 0.8],
      [end[0] - 0.34 * T, end[1] - 0.16 * T, 0, 0.1 * T + 0.04],
      [end[0] - 0.74 * T, end[1] + 0.1 * T, 0, 0.02 * T + 0.02],
    ],
    arm: [
      [...sh, 0.165 * lt],
      [...elbow, 0.145 * lt],
      [...hand, 0.115 * lt],
    ],
    leg: [
      [...hip, 0.27 * lt],
      [...knee, 0.185 * lt],
      [...ankle, 0.125 * lt],
      [...toe, 0.115 * lt],
    ],
    yaw: 0.72 - 0.5 * curl,
    roll: has("headDown", w) ? Math.PI - 0.42 : -0.16,
    u: {
      H: [0.1 + 0.5 * curl, t.cheek, t.nose, t.fingers],
      B: [t.eyeSide, w < 9 ? 0 : has("open", w) ? 2 : 1, t.earY, t.ear],
      D: [t.brow, t.hair, t.lash, +has("yawn", w)],
      E: [t.lanugo, t.vernix, t.wrinkle, t.clear],
      G: [t.spine, +has("soft", w), t.fnail, t.tnail],
      K: [t.toes, t.yolk, t.twist, t.red],
    },
  };
  return poses[w];
}

// A place on the picture (−1.72 to 1.72, y up) and how far towards you, as a place in the baby's own space, and back.
function toWorld(p, [x, y, d]) {
  x /= p.zoom;
  y /= p.zoom;
  d /= p.zoom;
  const c = Math.cos(p.roll),
    n = Math.sin(p.roll),
    a = Math.cos(p.yaw),
    b = Math.sin(p.yaw),
    u = c * x + n * y,
    v = -n * x + c * y;
  return [a * u - b * d, p.mid + v, b * u + a * d];
}
function toPicture(p, [x, y, z], yaw) {
  const u = x * Math.cos(yaw) + z * Math.sin(yaw),
    v = y - p.mid,
    c = Math.cos(p.roll),
    n = Math.sin(p.roll);
  return [250 + (((c * u - n * v) * p.zoom) / HALF) * 250, 250 - (((n * u + c * v) * p.zoom) / HALF) * 250];
}
function joints(p) {
  const far = (j, dx, dy, k = 1) => [j[0] + dx, j[1] + dy, -j[2] * k, j[3]];
  const [s, e, h] = p.arm,
    [hp, kn, an, to] = p.leg,
    thumb = has("thumb", p.w),
    r = Math.min(1, p.reach);
  const other = thumb ? [p.chest[0] - 0.74, p.chest[1] + 0.06, -0.35, h[3]] : far(h, -0.02, 0.04, 0.9),
    otherE = thumb ? [p.chest[0] - 0.3, p.chest[1] - 0.2, -0.5, e[3]] : far(e, 0, 0);
  return [
    p.chest,
    p.belly,
    p.bum,
    p.headAt,
    p.neckAt,
    s,
    e,
    h,
    far(s, 0, 0),
    otherE,
    other,
    hp,
    kn,
    an,
    to,
    far(hp, 0, 0),
    far(kn, 0, 0.05 * r),
    far(an, -0.02 * r, 0.06 * r),
    far(to, -0.02 * r, 0.08 * r),
    [...toWorld(p, [-1.0, -0.22, -0.2]), 0.22 / p.zoom],
    [0, 0, 0, (p.w < 12 ? 0.032 : 0.044) / Math.sqrt(p.zoom)],
    ...p.tailAt,
  ];
}
function cordPoints(p) {
  const b = p.belly,
    w = (x, y, d) => toWorld(p, [x, y, d]),
    r = b[3];
  // From the tummy, behind the legs, round the bottom of the womb and up to the placenta on the wall.
  const belly = [b[0] - r * 0.85, b[1] + 0.04, -0.02],
    start =
      p.w < 8
        ? // While there's a tail, in front of it: from behind, it looks as if it comes out of the tail.
          [belly, w(-0.32, -0.5, 0.5), w(-0.5, -0.84, 0.2)]
        : p.w < 11
          ? [belly, [b[0] - r * 1.05, b[1] - 0.1, (-0.3 * r) / 0.52], w(-0.52, -0.92, -0.6)]
          : [
              [b[0], b[1], 0],
              [b[0] + 0.02, b[1] - 0.08, -r * 1.2],
            ];
  const k = [
    ...start,
    ...(p.w < 11
      ? [w(-0.3, -1.34, -0.6), w(0.34, -1.42, -0.5), w(0.98, -1.1, -0.5), w(1.2, -0.66, -0.5), w(1.5, -0.44, -0.5)]
      : p.w >= 32
        ? [w(1.12, 0.5, -0.9), w(1.2, 0.05, -0.9), w(1.32, -0.24, -0.8), w(1.5, -0.44, -0.7)]
        : [
            w(-0.98, -0.52, -0.75),
            w(-1.02, -0.94, -0.75),
            w(-0.52, -1.34, -0.6),
            w(0.28, -1.42, -0.5),
            w(0.98, -1.1, -0.5),
            w(1.2, -0.66, -0.5),
            w(1.5, -0.44, -0.5),
          ]),
  ];
  const out = [],
    n = 32;
  let len = 0;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * (k.length - 1),
      a = Math.min(Math.floor(u), k.length - 2),
      t = u - a,
      g = (j) => k[Math.max(0, Math.min(k.length - 1, j))];
    const q = [0, 1, 2].map((c) => {
      const [A, B, C, D] = [g(a - 1)[c], g(a)[c], g(a + 1)[c], g(a + 2)[c]];
      return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t);
    });
    if (i) len += Math.hypot(...q.map((x, c) => x - out[i - 1][c]));
    out.push([...q, len * p.zoom]);
  }
  return out;
}

export { cordPoints, joints, MOMENTS, poseAt, TRACKS, toWorld, track };
