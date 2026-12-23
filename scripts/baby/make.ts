// Makes the model files: `bun make.ts` for every week, `bun make.ts 30 31` for some.
// Each is the baby's formulas (shape.glsl, posed by pose.js) turned into an ordinary mesh with a texture, a skeleton and an idle movement.
import { Accessor, type Node as Bone, Document, NodeIO } from "@gltf-transform/core";
import { EXTTextureWebP, KHRDracoMeshCompression } from "@gltf-transform/extensions";
import draco3d from "draco3dgltf";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { Api } from "xatlasjs/dist/node/api.mjs";
import createXAtlas from "xatlasjs/dist/node/xatlas.js";
// Playwright is the app's own; it's only here for a browser with a graphics chip.
import { chromium } from "../../node_modules/playwright/index.mjs";
import { cordPoints, HALF, joints, poseAt } from "./pose.js";

const here = import.meta.dir;
const CELL = 0.012;
const TRIANGLES = 22000;
const TEXTURE = 2048;
const LAST = 42;
const b64 = (a: ArrayBufferView) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64");
const floats = (s: string) => new Float32Array(new Uint8Array(Buffer.from(s, "base64")).buffer);

type V3 = [number, number, number];
/** A capsule a bone moves, and for a limb the directions it's turned in. */
type Part = { ends: number[][]; turn: number[][] | null };

/** A surface through a grid of distances: a point in each cell the skin passes through, joined to its neighbours (surface nets). */
function surfaceOf(d: Float32Array, lo: V3, [nx, ny, nz]: V3) {
  const at = new Int32Array(nx * ny * nz).fill(-1),
    points: number[] = [],
    index: number[] = [];
  const I = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        let sx = 0,
          sy = 0,
          sz = 0,
          n = 0,
          inside = 0;
        for (let c = 0; c < 8; c++) if (d[I(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))] < 0) inside++;
        if (inside === 0 || inside === 8) continue;
        for (let c = 0; c < 8; c++)
          for (const bit of [1, 2, 4]) {
            if (c & bit) continue;
            const e = c | bit,
              a = [c & 1, (c >> 1) & 1, c >> 2],
              b = [e & 1, (e >> 1) & 1, e >> 2];
            const u = d[I(x + a[0], y + a[1], z + a[2])],
              v = d[I(x + b[0], y + b[1], z + b[2])];
            if (u < 0 === v < 0) continue;
            const t = u / (u - v);
            sx += a[0] + (b[0] - a[0]) * t;
            sy += a[1] + (b[1] - a[1]) * t;
            sz += a[2] + (b[2] - a[2]) * t;
            n++;
          }
        at[I(x, y, z)] = points.length / 3;
        points.push(lo[0] + (x + sx / n) * CELL, lo[1] + (y + sy / n) * CELL, lo[2] + (z + sz / n) * CELL);
      }
  const quad = (a: number, b: number, c: number, e: number, flip: boolean) => {
    if (flip) index.push(a, c, b, a, e, c);
    else index.push(a, b, c, a, c, e);
  };
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const inside = d[I(x, y, z)] < 0;
        if (inside !== d[I(x + 1, y, z)] < 0) quad(at[I(x, y - 1, z - 1)], at[I(x, y, z - 1)], at[I(x, y, z)], at[I(x, y - 1, z)], !inside);
        if (inside !== d[I(x, y + 1, z)] < 0) quad(at[I(x - 1, y, z - 1)], at[I(x - 1, y, z)], at[I(x, y, z)], at[I(x, y, z - 1)], !inside);
        if (inside !== d[I(x, y, z + 1)] < 0) quad(at[I(x - 1, y - 1, z)], at[I(x, y - 1, z)], at[I(x, y, z)], at[I(x - 1, y, z)], !inside);
      }
  return { points: new Float32Array(points), index: new Uint32Array(index) };
}

/** Spread the texture's edges outwards, so no gap shows where its pieces meet. */
function bleed(px: Uint8Array, size: number, times: number) {
  for (let t = 0; t < times; t++) {
    const was = px.slice();
    for (let y = 1; y < size - 1; y++)
      for (let x = 1; x < size - 1; x++) {
        const i = (y * size + x) * 4;
        if (was[i + 3]) continue;
        for (const o of [-4, 4, -size * 4, size * 4])
          if (was[i + o + 3]) {
            px.set(was.subarray(i + o, i + o + 4), i);
            break;
          }
      }
  }
}

/** The skeleton: each bone's name, its parent, where it turns, and the capsules it moves. The baby faces −x, so +z is its left. */
function bonesOf(J: number[][]) {
  const mid = (a: number[], b: number[]) => a.map((v, i) => (v + b[i]) / 2),
    [chest, belly, bum, head, neck] = J;
  const list: [string, string | null, number[], number[][][]][] = [
    ["hips", null, bum, [[mid(belly, bum), bum]]],
    ["belly", "hips", mid(belly, bum), [[mid(chest, belly), mid(belly, bum)]]],
    ["chest", "belly", mid(chest, belly), [[neck, mid(chest, belly)]]],
    ["head", "chest", neck, [[head, head]]],
    [
      "tail",
      "hips",
      J[21],
      [
        [J[21], J[22]],
        [J[22], J[23]],
      ],
    ],
  ];
  for (const [side, a, l] of [
    ["left", 5, 11],
    ["right", 8, 15],
  ] as const)
    list.push(
      [`arm_${side}`, "chest", J[a], [[J[a], J[a + 1]]]],
      [
        `forearm_${side}`,
        `arm_${side}`,
        J[a + 1],
        [
          [J[a + 1], J[a + 2]],
          [J[a + 2], J[a + 2]],
        ],
      ],
      [`thigh_${side}`, "hips", J[l], [[J[l], J[l + 1]]]],
      [
        `shin_${side}`,
        `thigh_${side}`,
        J[l + 1],
        [
          [J[l + 1], J[l + 2]],
          [J[l + 2], J[l + 3]],
        ],
      ]
    );
  return list.map(([name, parent, at, parts]) => {
    const side = name.endsWith("_left") ? 1 : -1,
      out = /arm/.test(name) ? [0.25, 0, side] : /thigh|shin/.test(name) ? [0, 0.25, side] : null;
    let way = [0, 0, 0];
    return {
      name,
      parent,
      at: at.slice(0, 3) as V3,
      // Which part of the shape it's in: 0 the body and head, 1 and 2 the arms, 3 and 4 the legs.
      of: !out ? 0 : (/arm/.test(name) ? 1 : 3) + (side < 0 ? 1 : 0),
      parts: parts.map((ends): Part => {
        // A hand is a point: it's turned as the forearm is.
        const along = [0, 1, 2].map((i) => ends[1][i] - ends[0][i]);
        if (Math.hypot(...along) > 1e-4) way = along;
        return { ends, turn: out && !name.startsWith("arm") ? frame(way, out) : null };
      }),
    };
  });
}
function reach(p: number[], a: number[], b: number[]) {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]],
    L = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2;
  const h = L ? Math.max(0, Math.min(1, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / L)) : 0;
  return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (a[3] + (b[3] - a[3]) * h);
}

const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("console", (m: { text(): string }) => console.log(m.text()));
await page.goto(`file://${here}/page.html`);
await page.addScriptTag({ path: `${here}/gpu.js`, type: "module" });
await page.waitForFunction("globalThis.setup");
await page.evaluate(
  ([s, m]: string[]) => (globalThis as any).setup(s, m),
  [await Bun.file(`${here}/shape.glsl`).text(), await Bun.file(`${here}/marks.glsl`).text()]
);
const xatlas: any = await new Promise((done) => {
  const a = new (Api(createXAtlas) as any)(
    () => done(a),
    () => `${here}/node_modules/xatlasjs/dist/node/xatlas.wasm`
  );
});
await MeshoptSimplifier.ready;
const io = new NodeIO()
  .registerExtensions([EXTTextureWebP, KHRDracoMeshCompression])
  .registerDependencies({ "draco3d.encoder": await draco3d.createEncoderModule(), "draco3d.decoder": await draco3d.createDecoderModule() });

/** A week's pose, and what the formulas need to draw it. */
function lookOf(week: number) {
  const pose = poseAt(week),
    J: number[][] = joints(pose).map((j: number[]) => [...j, 0, 0, 0, 0].slice(0, 4));
  while (J.length < 24) J.push([0, 0, 0, 0]);
  const cord: number[][] = cordPoints(pose);
  return { pose, J, cord, look: { J: J.flat(), C: cord.flat(), u: pose.u } };
}

/** The same baby with its arms and legs spread, so nothing touches: what the mesh is made from, before it's folded into its pose. */
function spread(J: number[][]) {
  const out = J.map((j) => [...j]);
  const chain = (at: number, ways: V3[]) =>
    ways.forEach((w, i) => {
      const long = Math.hypot(...[0, 1, 2].map((k) => J[at + i + 1][k] - J[at + i][k])),
        size = Math.hypot(...w);
      for (let k = 0; k < 3; k++) out[at + i + 1][k] = out[at + i][k] + (w[k] / size) * long;
    });
  for (const [side, arm, leg] of [
    [1, 5, 11],
    [-1, 8, 15],
  ]) {
    chain(arm, [
      [-0.2, -0.5, side],
      [-1, -0.25, 0.5 * side],
    ]);
    chain(leg, [
      [-0.25, -0.8, 0.6 * side],
      [0, -1, 0.25 * side],
      [-1, -0.1, 0.1 * side],
    ]);
  }
  return out;
}

const dot = (x: number[], y: number[]) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
const cross = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
const unit = (x: number[]) => {
  const l = Math.hypot(...x) || 1;
  return x.map((v) => v / l);
};
/** A limb's own directions: along it, across it, and out from it, as the formulas turn a hand or a foot. */
function frame(way: number[], out: number[]) {
  const f = unit(way),
    d = dot(out, f),
    z = unit(out.map((v, i) => v - f[i] * d));
  return [f, cross(z, f), z];
}

/** Where a point beside one capsule goes when that capsule becomes another: as far along it, and as far out for its thickness. */
function carry(p: number[], from: Part, to: Part, tilt: number): V3 {
  const [a, b] = from.ends,
    [c, d] = to.ends,
    u = [0, 1, 2].map((i) => b[i] - a[i]),
    v = [0, 1, 2].map((i) => d[i] - c[i]),
    L = Math.hypot(...u),
    M = Math.hypot(...v);
  const h = L ? Math.max(0, Math.min(1, dot([p[0] - a[0], p[1] - a[1], p[2] - a[2]], u) / L ** 2)) : 0;
  let o = [0, 1, 2].map((i) => p[i] - a[i] - u[i] * h);
  if (from.turn && to.turn) {
    const A = from.turn,
      B = to.turn,
      q = A.map((axis) => dot(o, axis));
    o = [0, 1, 2].map((i) => B[0][i] * q[0] + B[1][i] * q[1] + B[2][i] * q[2]);
  } else if (L > 1e-4 && M > 1e-4) {
    // The turn from one direction to the other.
    const x = unit(u),
      y = unit(v),
      k = cross(x, y),
      cos = dot(x, y),
      kxo = cross(k, o),
      ko = dot(k, o) / Math.max(0.05, 1 + cos);
    o = o.map((w, i) => w * cos + kxo[i] + k[i] * ko);
  } else if (tilt) o = [o[0] * Math.cos(tilt) - o[1] * Math.sin(tilt), o[0] * Math.sin(tilt) + o[1] * Math.cos(tilt), o[2]];
  const grow = (c[3] + (d[3] - c[3]) * h) / Math.max(1e-3, a[3] + (b[3] - a[3]) * h);
  return [0, 1, 2].map((i) => c[i] + v[i] * h + o[i] * grow) as V3;
}

/** A point on the head, moved as the eyes and ears move between two weeks, so the skin they're drawn on goes with them. */
function face(v: number[], from: ReturnType<typeof poseAt>, to: ReturnType<typeof poseAt>): number[] {
  const [x, y, z, r] = from.headAt,
    c = Math.cos(from.tilt),
    s = Math.sin(from.tilt),
    a = (v[0] - x) / r,
    b = (v[1] - y) / r,
    q = [c * a + s * b, c * b - s * a, (v[2] - z) / r],
    out = Math.hypot(q[0], q[2]),
    side = Math.atan2(Math.abs(q[2]), -q[0]),
    near = (angle: number, height: number, wide: number) => Math.exp(-((side - angle) ** 2 + (q[1] - height) ** 2) / wide ** 2),
    // Nothing on the middle line moves: it's the same point for both sides.
    turned = side + (to.eyeSide - from.eyeSide) * near(from.eyeSide, -0.13, 0.45) * Math.min(1, side / 0.25),
    forward = -Math.cos(turned) * out,
    up = q[1] + (to.earY - from.earY) * near(1.7, from.earY, 0.35);
  return [x + (c * forward - s * up) * r, y + (s * forward + c * up) * r, z + Math.sign(q[2]) * Math.sin(turned) * out * r];
}

async function make(week: number) {
  const { pose, J, cord, look } = lookOf(week),
    after = week < LAST ? lookOf(week + 1) : null,
    open = spread(J),
    openLook = { ...look, J: open.flat() };
  // The box the baby fits in.
  const body = open.slice(0, 19).concat(open.slice(21, 24)),
    lo = [0, 1, 2].map((i) => Math.min(...body.map((j) => j[i] - j[3] * 1.15)) - 0.12) as V3,
    hi = [0, 1, 2].map((i) => Math.max(...body.map((j) => j[i] + j[3] * 1.15)) + 0.12);
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / CELL)) as V3;
  const grid = floats(await page.evaluate(([l, a, c, s]: any) => (globalThis as any).sample(l, a, c, s), [openLook, lo, CELL, n]));
  const raw = surfaceOf(grid, lo, n);
  const [index] = MeshoptSimplifier.simplify(raw.index, raw.points, 3, TRIANGLES * 3, 0.01);
  // Only the points still in use.
  const to = new Map<number, number>(),
    kept: number[] = [];
  const small = Uint16Array.from(index, (i) => {
    let j = to.get(i);
    if (j === undefined) {
      j = to.size;
      to.set(i, j);
      kept.push(raw.points[i * 3], raw.points[i * 3 + 1], raw.points[i * 3 + 2]);
    }
    return j;
  });
  if (to.size > 65000) throw new Error(`week ${week}: ${to.size} points is too many`);
  const [p, q] = await page.evaluate(([l, a]: any) => (globalThis as any).settle(l, a), [openLook, b64(new Float32Array(kept))]);
  xatlas.createAtlas();
  xatlas.addMesh(small, floats(p), floats(q), null, "baby", true);
  const atlas = xatlas.generateAtlas({ maxCost: 4 }, { resolution: TEXTURE, padding: 6, bilinear: true }),
    m = atlas.meshes[0];
  const { vertices: spreadOut, coords1 } = m.vertex,
    most = Math.max(...coords1);
  const uv = most > 1.01 ? Float32Array.from(coords1 as Float32Array, (v, i) => v / (i % 2 ? atlas.height : atlas.width)) : (coords1 as Float32Array);
  xatlas.destroyAtlas();
  // Which bones move each point, read while nothing touches.
  const bones = bonesOf(J),
    openBones = bonesOf(open),
    count = spreadOut.length / 3,
    joint = new Uint8Array(count * 4),
    weight = new Float32Array(count * 4),
    ids = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const v = [spreadOut[i * 3], spreadOut[i * 3 + 1], spreadOut[i * 3 + 2]],
      d = openBones.map((b) => Math.min(...b.parts.map((part) => reach(v, part.ends[0], part.ends[1])))),
      near = Math.min(...d);
    ids[i] = openBones[d.indexOf(near)].of;
    const top = d
        .map((x, k) => [k, Math.max(0, 1 - (x - near) / 0.11) ** 2])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4),
      sum = top.reduce((s, t) => s + t[1], 0);
    top.forEach(([k, w], c) => {
      joint[i * 4 + c] = w ? k : 0;
      weight[i * 4 + c] = w / sum;
    });
  }
  // The atlas cuts the mesh along its seams. `one` is each point as it was before that, and `beside` what it's joined to.
  const whole = new Map<string, number>(),
    one = Array.from({ length: count }, (_, i) => {
      const key = `${spreadOut[i * 3]} ${spreadOut[i * 3 + 1]} ${spreadOut[i * 3 + 2]}`;
      if (!whole.has(key)) whole.set(key, i);
      return whole.get(key)!;
    }),
    beside = Array.from({ length: count }, () => new Set<number>());
  for (let i = 0; i < m.index.length; i += 3) {
    const t = [0, 1, 2].map((k) => one[m.index[i + k]]);
    for (const a of t) for (const b of t) if (a !== b) beside[a].add(b);
  }
  const corners = Array.from({ length: m.index.length / 3 }, (_, i) => [0, 1, 2].map((k) => one[m.index[i * 3 + k]])),
    settled = async (of: ReturnType<typeof lookOf>["look"], at: Float32Array, which: Float32Array) =>
      (await page.evaluate(([l, a, d]: any) => (globalThis as any).settle(l, a, d), [of, b64(at), b64(which)])).map(floats) as Float32Array[],
    cornerIds = Float32Array.from(corners, ([a]) => ids[a]);
  /** How far the middle of each triangle is off the skin its corners are on. */
  const gaps = async (of: ReturnType<typeof lookOf>["look"], p: Float32Array) => {
    const middles = new Float32Array(corners.flatMap((t) => [0, 1, 2].map((k) => (p[t[0] * 3 + k] + p[t[1] * 3 + k] + p[t[2] * 3 + k]) / 3))),
      [on] = await settled(of, middles, cornerIds);
    return corners.map((_, i) => Math.hypot(...[0, 1, 2].map((k) => on[i * 3 + k] - middles[i * 3 + k])));
  };
  const usual = await gaps(openLook, spreadOut as Float32Array);
  /** The spread-out mesh folded into a week's pose: each point carried by its bones, then set on that week's skin. */
  const fold = async (of: ReturnType<typeof lookOf>) => {
    const to = bonesOf(of.J),
      moved = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const point = [spreadOut[i * 3], spreadOut[i * 3 + 1], spreadOut[i * 3 + 2]];
      for (let c = 0; c < 4; c++) {
        const w = weight[i * 4 + c],
          k = joint[i * 4 + c];
        if (!w) continue;
        const v = openBones[k].name === "head" ? face(point, pose, of.pose) : point,
          parts = openBones[k].parts,
          away = parts.map((part) => reach(v, part.ends[0], part.ends[1])),
          near = away.indexOf(Math.min(...away)),
          at = carry(v, parts[near], to[k].parts[near], openBones[k].name === "head" ? of.pose.tilt - pose.tilt : 0);
        for (let x = 0; x < 3; x++) moved[i * 3 + x] += at[x] * w;
      }
    }
    let [p, n] = await settled(of.look, moved, ids);
    // Where a limb folded a long way, a triangle can end up cutting through the body instead of lying on it, and shows as a stray
    // mark. Ease only those along the skin, and keep the best it gets to: easing more than it needs would wear down knees and fingertips.
    const cutting = async (at: Float32Array) => {
      const off = await gaps(of.look, at);
      return corners.filter((_, i) => off[i] > usual[i] * 1.5 + 0.004);
    };
    let bad = await cutting(p),
      best = { p, n, left: bad.length };
    const first = bad.length;
    for (let go = 0; go < 8 && bad.length; go++) {
      const near = new Set(bad.flat().flatMap((i) => [i, ...beside[i]])),
        next = p.slice();
      for (let pass = 0; pass < 2; pass++) {
        const was = next.slice();
        for (const i of near)
          for (let k = 0; k < 3; k++) next[i * 3 + k] = (was[i * 3 + k] + [...beside[i]].reduce((s, j) => s + was[j * 3 + k], 0) / beside[i].size) / 2;
      }
      for (let i = 0; i < count; i++) if (one[i] !== i) next.set(next.slice(one[i] * 3, one[i] * 3 + 3), i * 3);
      [p, n] = await settled(of.look, next, ids);
      bad = await cutting(p);
      if (bad.length < best.left) best = { p, n, left: bad.length };
    }
    ({ p, n } = best);
    console.log(`  week ${week}'s mesh as week ${of.pose.w}: ${first} triangles cut through the skin, ${best.left} left`);
    return [p, n];
  };
  const now = { pose, J, cord, look },
    [vertices, normals] = await fold(now);
  /** A week's marks, painted for this mesh. */
  const marksOf = async (of: ReturnType<typeof lookOf>, at: Float32Array, facing: Float32Array, size: number) => {
    const pixels = new Uint8Array(
      Buffer.from(
        await page.evaluate(
          ([l, a, b, c, i, d, s, x]: any) => (globalThis as any).bake(l, a, b, c, i, d, s, x),
          [of.look, b64(at), b64(facing), b64(uv), b64(ids), b64(Uint32Array.from(m.index as Uint16Array)), size, (2 * HALF) / of.pose.zoom / 1300]
        ),
        "base64"
      )
    );
    bleed(pixels, size, 6);
    for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;
    return sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
      .removeAlpha()
      .webp({ lossless: true, effort: 4 })
      .toBuffer();
  };
  const image = await marksOf(now, vertices, normals, TEXTURE);

  // ---- the file
  const doc = new Document(),
    buffer = doc.createBuffer(),
    scene = doc.createScene(`week-${week}`);
  const acc = (type: string, array: any) =>
    doc
      .createAccessor()
      .setType(type as any)
      .setArray(array)
      .setBuffer(buffer);
  // What the app needs to know that isn't a shape. Missing ones have defaults (src/pillars/home/features/baby/model/viewer.ts).
  scene.setExtras({
    week,
    yaw: pose.yaw,
    roll: pose.roll,
    zoom: pose.zoom,
    middle: pose.mid,
    placenta: pose.placenta,
    seeThrough: pose.u.E[3],
    red: pose.u.K[3],
  });
  const root = doc.createNode("baby-root");
  scene.addChild(root);
  const nodes = new Map<string, Bone>(),
    place = new Map(bones.map((b) => [b.name, b.at]));
  for (const b of bones) {
    const from = b.parent ? place.get(b.parent)! : [0, 0, 0];
    const node = doc.createNode(b.name).setTranslation(b.at.map((v, i) => v - from[i]) as V3);
    nodes.set(b.name, node);
    (b.parent ? nodes.get(b.parent)! : root).addChild(node);
  }
  const skin = doc
    .createSkin("skeleton")
    .setSkeleton(nodes.get("hips")!)
    .setInverseBindMatrices(
      acc(Accessor.Type.MAT4, new Float32Array(bones.flatMap((b) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -b.at[0], -b.at[1], -b.at[2], 1])))
    );
  for (const b of bones) skin.addJoint(nodes.get(b.name)!);
  const paint = doc.createMaterial("skin").setBaseColorTexture(doc.createTexture("marks").setImage(image).setMimeType("image/webp")).setRoughnessFactor(1);
  const prim = doc
    .createPrimitive()
    .setMaterial(paint)
    .setIndices(acc("SCALAR", m.index))
    .setAttribute("POSITION", acc("VEC3", vertices))
    .setAttribute("NORMAL", acc("VEC3", normals))
    .setAttribute("TEXCOORD_0", acc("VEC2", uv))
    .setAttribute("JOINTS_0", acc("VEC4", joint))
    .setAttribute("WEIGHTS_0", acc("VEC4", weight));
  if (after) {
    // The way to next week: the same points on next week's skin, and next week's marks painted for them.
    const [p, q] = await fold(after);
    prim.setAttribute("_NEXT", acc("VEC3", p)).setAttribute("_NEXT_NORMAL", acc("VEC3", q));
    paint.setEmissiveTexture(
      doc
        .createTexture("marks-next")
        .setImage(await marksOf(after, p, q, TEXTURE / 2))
        .setMimeType("image/webp")
    );
  }
  scene.addChild(doc.createNode("baby").setMesh(doc.createMesh("baby").addPrimitive(prim)).setSkin(skin));

  // The cord, a tube along its curve; and the yolk sac.
  const tube = (path: number[][], r: number, sides: number, run = 0.1208) => {
    const P: number[] = [],
      N: number[] = [],
      U: number[] = [],
      X: number[] = [];
    let len = 0,
      side = [0, 0, 1];
    path.forEach((c, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        t = [0, 1, 2].map((k) => b[k] - a[k]),
        tl = Math.hypot(...t);
      t.forEach((v, k) => {
        t[k] = v / tl;
      });
      if (i) len += Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / (i === path.length - 1 ? 1 : 1);
      const dot = side[0] * t[0] + side[1] * t[1] + side[2] * t[2];
      side = side.map((v, k) => v - t[k] * dot);
      const sl = Math.hypot(...side);
      side = side.map((v) => v / sl);
      const up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]];
      const end = i === 0 || i === path.length - 1 ? 0.55 : 1;
      for (let s = 0; s <= sides; s++) {
        const w = (s / sides) * 2 * Math.PI,
          d = [0, 1, 2].map((k) => side[k] * Math.cos(w) + up[k] * Math.sin(w));
        P.push(...d.map((v, k) => c[k] + v * r * end));
        N.push(...d);
        U.push(len / run, s / sides);
      }
      if (i)
        for (let s = 0; s < sides; s++) {
          const o = i * (sides + 1) + s,
            w = o - sides - 1;
          X.push(w, w + 1, o, o, w + 1, o + 1);
        }
    });
    const cap = P.length / 3,
      last = path[path.length - 1];
    P.push(last[0], last[1], last[2]);
    N.push(0, 0, 1);
    U.push(len / run, 0);
    for (let s = 0; s < sides; s++) X.push(cap - sides - 1 + s, cap - sides + s, cap);
    return [P, N, U, X];
  };
  const smooth = (pts: number[][], times: number) => {
    let out = pts;
    for (let t = 0; t < times; t++)
      out = out.flatMap((c, i) =>
        i === out.length - 1
          ? [c]
          : i === 0
            ? [c, c.map((v, k) => (v + out[1][k]) / 2)]
            : [c.map((v, k) => v * 0.75 + (out[i - 1][k] + out[i + 1][k]) * 0.125), c.map((v, k) => (v + out[i + 1][k]) / 2)]
      );
    return out;
  };
  const add = (name: string, [P, N, U, X]: number[][], next: number[][] | null, material = doc.createMaterial(name).setRoughnessFactor(1)) => {
    const shape = doc
      .createPrimitive()
      .setMaterial(material)
      .setIndices(acc("SCALAR", new Uint16Array(X)))
      .setAttribute("POSITION", acc("VEC3", new Float32Array(P)))
      .setAttribute("NORMAL", acc("VEC3", new Float32Array(N)))
      .setAttribute("TEXCOORD_0", acc("VEC2", new Float32Array(U)));
    if (next)
      shape
        .setAttribute("_NEXT", acc("VEC3", new Float32Array(next[0])))
        .setAttribute("_NEXT_NORMAL", acc("VEC3", new Float32Array(next[1])))
        .setAttribute("_NEXT_UV", acc("VEC2", new Float32Array(next[2])));
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(shape)));
  };
  const twist = Buffer.alloc(64 * 64 * 3); // one turn of the cord's twist, repeated along it
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const s = Math.abs((((x + y) / 64) % 1) - 0.5) * 2,
        i = (y * 64 + x) * 3;
      twist[i] = Math.round(255 * 0.5 * pose.twist * Math.max(0, Math.min(1, (s - 0.84) / 0.1)));
      twist[i + 1] = 128;
    }
  const strands = doc
    .createMaterial("cord")
    .setRoughnessFactor(1)
    .setBaseColorTexture(
      doc
        .createTexture("twist")
        .setImage(
          await sharp(twist, { raw: { width: 64, height: 64, channels: 3 } })
            .png()
            .toBuffer()
        )
        .setMimeType("image/png")
    );
  const cordOf = (of: ReturnType<typeof lookOf>) =>
    tube(
      smooth(
        of.cord.map((c) => c.slice(0, 3)),
        2
      ),
      of.J[20][3],
      12
    );
  add("cord", cordOf(now), after && cordOf(after), strands);
  const ball = (of: ReturnType<typeof lookOf>) => {
    const [x, y, z, r] = of.J[19],
      R = r * of.pose.yolk,
      P: number[] = [],
      N: number[] = [],
      U: number[] = [],
      X: number[] = [],
      a = 24,
      b = 32;
    for (let i = 0; i <= a; i++)
      for (let j = 0; j <= b; j++) {
        const u = (i / a) * Math.PI,
          v = (j / b) * 2 * Math.PI,
          d = [Math.sin(u) * Math.cos(v), Math.cos(u), -Math.sin(u) * Math.sin(v)];
        P.push(x + d[0] * R, y + d[1] * R, z + d[2] * R);
        N.push(...d);
        U.push(0, 0);
        if (i < a && j < b) {
          const o = i * (b + 1) + j;
          X.push(o, o + b + 1, o + 1, o + 1, o + b + 1, o + b + 2);
        }
      }
    return [P, N, U, X];
  };
  // Shrinks to nothing as the placenta takes over.
  const stalk = (of: ReturnType<typeof lookOf>) => {
    // A little slack, so it's a thread and not a stick.
    const a = of.J[19],
      b = of.cord[1],
      path = Array.from({ length: 13 }, (_, i) => [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * i) / 12 + (k === 1 ? 0.09 * Math.sin((i / 6) * Math.PI) : 0)));
    return tube(path, of.pose.yolk > 0.02 ? 0.018 : 0, 8);
  };
  if (pose.yolk > 0.02) {
    add("yolk-sac", ball(now), after && ball(after));
    add("yolk-stalk", stalk(now), after && stalk(after));
  }

  // The idle movement: breathing, a slow drift, and now and then a small kick. It loops.
  const clip = doc.createAnimation("idle"),
    LONG = 12,
    STEPS = 48,
    times = acc(
      "SCALAR",
      Float32Array.from({ length: STEPS + 1 }, (_, i) => (i / STEPS) * LONG)
    );
  const move = (node: Bone, path: "rotation" | "translation" | "scale", at: (t: number) => number[]) => {
    const s = doc
      .createAnimationSampler()
      .setInput(times)
      .setOutput(
        acc(path === "rotation" ? "VEC4" : "VEC3", new Float32Array(Array.from({ length: STEPS + 1 }, (_, i) => at((i / STEPS) * 2 * Math.PI)).flat()))
      )
      .setInterpolation("LINEAR");
    clip.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(path).setSampler(s));
  };
  const turn = (a: number) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)],
    room = week >= 32 ? 0.4 : 1,
    bone = (name: string) => nodes.get(name)!;
  const kick = (t: number, when: number) => Math.exp(-(((t - when) / 0.22) ** 2));
  move(root, "translation", (t) => [0.012 * Math.sin(t) * room, 0.026 * Math.sin(t * 2) * room, 0]);
  move(bone("chest"), "scale", (t) => [1 + 0.011 * Math.sin(t * 4), 1 + 0.004 * Math.sin(t * 4), 1 + 0.011 * Math.sin(t * 4)]);
  move(bone("head"), "rotation", (t) => turn(0.03 * Math.sin(t + 0.6)));
  move(bone("belly"), "rotation", (t) => turn(0.014 * Math.sin(t)));
  if (week >= 9) {
    move(bone("forearm_left"), "rotation", (t) => turn(0.05 * Math.sin(t * 2 + 1)));
    move(bone("forearm_right"), "rotation", (t) => turn(0.06 * Math.sin(t + 2)));
    move(bone("thigh_left"), "rotation", (t) => turn(0.022 * Math.sin(t + 1)));
    move(bone("thigh_right"), "rotation", (t) => turn(0.03 * Math.sin(t * 2) + 0.05 * kick(t, 4)));
    move(bone("shin_left"), "rotation", (t) => turn(0.03 * Math.sin(t + 2)));
    move(bone("shin_right"), "rotation", (t) => turn(0.03 * Math.sin(t) - 0.3 * room * kick(t, 4)));
  }
  doc.createExtension(EXTTextureWebP).setRequired(true);
  doc
    .createExtension(KHRDracoMeshCompression)
    .setRequired(true)
    .setEncoderOptions({ quantizationBits: { POSITION: 14, NORMAL: 10, TEX_COORD: 13, GENERIC: 14 } } as any);
  const file = `${here}/../../src/pillars/home/features/baby/models/week-${String(week).padStart(2, "0")}.glb`;
  await io.write(file, doc);
  console.log(`week ${week}: ${m.index.length / 3} triangles, ${count} points, ${Math.round(Bun.file(file).size / 1024)} KB`);
}
const asked = process.argv.slice(2).map(Number),
  weeks = asked.length ? asked : Array.from({ length: LAST - 5 }, (_, i) => i + 6);
for (const w of weeks) await make(w);
await browser.close();
