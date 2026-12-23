import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { type GLTF, GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ink } from "./ink";
import { modelUrl } from "./models";
import { MODELLED, stepFrom, travel } from "./travel";

// Draws the baby with three.js: a model a week (../models), growing from one
// to the next. Loaded only when there's a baby to draw (../hooks/useBaby.ts),
// so three.js is never in the app's first load. Nothing here knows React.

// Half the picture's height, in the models' units, before a week's own zoom.
const HALF = 1.72;
// What a mesh is, by its name in the file. Anything else is drawn as the baby.
const KIND: Record<string, number> = { cord: 2, "yolk-sac": 3, "yolk-stalk": 3 };
// For a model that doesn't say (its scene's "extras").
export type Look = { yaw: number; roll: number; zoom: number; middle: number; placenta: number; seeThrough: number; red: number };
const DEFAULTS: Look = { yaw: 0.72, roll: -0.16, zoom: 1, middle: 0, placenta: 1, seeThrough: 0, red: 0 };
// How many weeks either side stay loaded.
const NEAR = 4;

const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader());
const blank = new THREE.DataTexture(new Uint8Array([0, 128, 0, 255]), 1, 1);
blank.needsUpdate = true;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** First pass: which way each bit of surface faces, how deep it is, and what's painted on it. `t` is how far it is to next week. */
const surface = (kind: number, marks: THREE.Texture | null, next: THREE.Texture | null, morphs: boolean, twists: boolean) =>
  new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    defines: { ...(morphs && { MORPHS: 1 }), ...(twists && { TWISTS: 1 }) },
    uniforms: {
      kind: { value: kind },
      marks: { value: marks ?? blank },
      next: { value: next ?? marks ?? blank },
      zoom: { value: 1 },
      thick: { value: 0 },
      t: { value: 0 },
      viewA: { value: new THREE.Matrix4() },
      viewB: { value: new THREE.Matrix4() },
      zooms: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      out vec3 facing; out vec2 at; out float deep; uniform float zoom, t, thick; uniform mat4 viewA, viewB; uniform vec2 zooms;
      #ifdef MORPHS
        in vec3 _next; in vec3 _next_normal;
      #endif
      #ifdef TWISTS
        in vec2 _next_uv;
      #endif
      void main() {
        at = uv;
        #include <beginnormal_vertex>
        #include <begin_vertex>
        #ifdef TWISTS
          // The cord is held by the wall as well as the baby, so it goes from where it's seen now to where it will be.
          at = mix(uv, _next_uv, t);
          facing = normalize(mix(mat3(viewA) * normal, mat3(viewB) * _next_normal, t) + 1e-4);
          // Its middle moves, and its thickness stays, so it never pinches as it swings round.
          vec3 a = (viewA * vec4(position - normal * thick, 1.0)).xyz * zooms.x, b = (viewB * vec4(_next - _next_normal * thick, 1.0)).xyz * zooms.y;
          vec4 view = vec4(mix(a, b, t) / zoom + facing * thick, 1.0);
        #else
          #ifdef MORPHS
            transformed = mix(position, _next, t); objectNormal = mix(normal, _next_normal, t);
          #endif
          #include <skinbase_vertex>
          #include <skinnormal_vertex>
          #include <skinning_vertex>
          facing = normalMatrix * objectNormal;
          vec4 view = modelViewMatrix * vec4(transformed, 1.0);
        #endif
        deep = -view.z * zoom;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      in vec3 facing; in vec2 at; in float deep; uniform float kind, t; uniform sampler2D marks, next;
      layout(location = 0) out vec4 shape; layout(location = 1) out vec4 drawn;
      void main() {
        // Lines change over quickly, so an eye shuts like a blink; colour takes the whole way.
        vec4 a = texture(marks, at), b = texture(next, at), m = mix(a, b, t);
        m.r = mix(a.r, b.r, smoothstep(0.47, 0.53, t));
        shape = vec4(normalize(facing), deep);
        drawn = vec4(kind, m.r, kind < 1.5 ? (m.g - 0.502) * 2.0 : 0.0, kind < 1.5 ? m.b : 0.0);
      }`,
  });

/** How thick the cord is, from the ring of points at its middle. They come in any order. */
function thickness({ attributes }: THREE.BufferGeometry): number {
  const { position, uv } = attributes;
  if (!position || !uv) return 0;
  let long = 0;
  for (let i = 0; i < uv.count; i++) long = Math.max(long, uv.getX(i));
  let middle = 0;
  for (let i = 0; i < uv.count; i++) if (Math.abs(uv.getX(i) - long / 2) < Math.abs(middle - long / 2)) middle = uv.getX(i);
  const ring: THREE.Vector3[] = [];
  for (let i = 0; i < uv.count; i++) if (Math.abs(uv.getX(i) - middle) < long * 0.002) ring.push(new THREE.Vector3().fromBufferAttribute(position, i));
  let across = 0;
  for (const a of ring) for (const b of ring) across = Math.max(across, a.distanceTo(b));
  return across / 2;
}

function set(material: THREE.ShaderMaterial, name: string, value: unknown) {
  const uniform = material.uniforms[name];
  if (uniform) uniform.value = value;
}

/** One week's file, ready to draw. */
type Placed = { node: THREE.Object3D; position: THREE.Vector3; turn: THREE.Quaternion; scale: THREE.Vector3 };
class Model {
  readonly scene: THREE.Scene;
  readonly look: Look;
  readonly materials: THREE.ShaderMaterial[] = [];
  /** Whether it knows the way to next week. */
  morphs = false;
  private readonly nodes = new Map<string, Placed>();
  private readonly mixer: THREE.AnimationMixer;
  private skeleton: THREE.Skeleton | null = null;
  /** Each bone's bind, as the file has it. */
  private binds: THREE.Matrix4[] = [];

  constructor(file: GLTF, renderer: THREE.WebGLRenderer) {
    this.scene = new THREE.Scene().add(file.scene);
    this.look = { ...DEFAULTS, ...file.scene.userData };
    file.scene.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) this.skeleton = o.skeleton;
      if (!(o instanceof THREE.Mesh)) {
        // Where it rests, and where the idle movement last had it.
        this.nodes.set(o.name, { node: o, position: o.position.clone(), turn: o.quaternion.clone(), scale: o.scale.clone() });
        return;
      }
      o.frustumCulled = false;
      const { map, emissiveMap } = o.material as THREE.MeshStandardMaterial,
        morphs = "_next" in o.geometry.attributes,
        kind = KIND[o.name] ?? 1;
      if (morphs && kind === 1) this.morphs = true;
      // Its textures hold amounts, not colours, so they're read as they are.
      for (const t of [map, emissiveMap]) {
        if (!t) continue;
        t.colorSpace = THREE.NoColorSpace;
        renderer.initTexture(t);
      }
      const material = surface(kind, map, emissiveMap, morphs, "_next_uv" in o.geometry.attributes);
      if (o.name === "cord" && "_next_uv" in o.geometry.attributes) {
        set(material, "thick", thickness(o.geometry));
      }
      this.materials.push(material);
      o.material = material;
    });
    this.binds = this.skeleton?.boneInverses.map((m: THREE.Matrix4) => m.clone()) ?? [];
    this.mixer = new THREE.AnimationMixer(file.scene);
    const idle = THREE.AnimationClip.findByName(file.animations, "idle");
    if (idle) this.mixer.clipAction(idle).play();
  }

  /** The idle movement, at a time. */
  idle(seconds: number) {
    // Put back what a blend changed: the mixer only writes what it thinks is different.
    for (const n of this.nodes.values()) {
      n.node.position.copy(n.position);
      n.node.quaternion.copy(n.turn);
      n.node.scale.copy(n.scale);
    }
    this.mixer.setTime(seconds);
    for (const n of this.nodes.values()) {
      n.position.copy(n.node.position);
      n.turn.copy(n.node.quaternion);
      n.scale.copy(n.node.scale);
    }
  }

  /** The skeleton, part of the way to next week's: its bones where they'll rest, moving as they'll move. */
  towards(next: Model | null, t: number) {
    for (const [name, n] of this.nodes) {
      const to = next?.nodes.get(name);
      if (!to) continue;
      n.node.position.lerp(to.position, t);
      n.node.quaternion.slerp(to.turn, t);
      n.node.scale.lerp(to.scale, t);
    }
    // The mesh is moving to next week's rest too, so each bone turns it about where that bone rests now.
    this.skeleton?.bones.forEach((bone, i) => {
      const from = this.binds[i];
      if (!from) return;
      const to = next?.bindOf(bone.name) ?? from,
        at = (k: number) => mix(from.elements[k] ?? 0, to.elements[k] ?? 0, t);
      this.skeleton?.boneInverses[i]?.copy(from).setPosition(at(12), at(13), at(14));
    });
  }

  private bindOf(name: string): THREE.Matrix4 | undefined {
    return this.binds[this.skeleton?.bones.findIndex((b) => b.name === name) ?? -1];
  }

  dispose() {
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    for (const m of this.materials) {
      for (const name of ["marks", "next"]) {
        const texture: unknown = m.uniforms[name]?.value;
        if (texture instanceof THREE.Texture && texture !== blank) texture.dispose();
      }
      m.dispose();
    }
  }
}

/** What the page is told as it's drawn. */
export type Drawn = { at: number; placenta: number };

export class Viewer {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 0.1, 20);
  private readonly target: THREE.WebGLRenderTarget;
  private readonly ink: THREE.ShaderMaterial;
  private readonly flat: THREE.Scene;
  private readonly loading = new Map<number, Promise<unknown>>();
  private readonly ready = new Map<number, Model>();
  /** Weeks whose file didn't come. */
  private readonly missing = new Set<number>();
  /** Where it is, in weeks and parts of one; where it's going; and how fast. */
  private at: number | null = null;
  private to = 0;
  private speed = 0;
  private gone = false;

  /** Throws where there's no WebGL 2. `onMissing`: the week it was asked for can't be loaded. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onMissing: () => void
  ) {
    const context = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!context) throw new Error("No WebGL 2");
    this.renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, premultipliedAlpha: true, antialias: false });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.target = new THREE.WebGLRenderTarget(16, 16, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    // Second pass: the lines and the colour, from what the first pass found.
    this.ink = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      transparent: true,
      blending: THREE.NoBlending,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: ink,
      uniforms: {
        N: { value: this.target.textures[0] },
        M: { value: this.target.textures[1] },
        res: { value: new THREE.Vector2() },
        lw: { value: 1 },
        E: { value: new THREE.Vector4() },
        K: { value: new THREE.Vector4() },
      },
    });
    this.flat = new THREE.Scene().add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ink));
  }

  /** On its way to another week. */
  get travelling(): boolean {
    return this.at !== null && this.at !== this.to;
  }

  /** Go to a week: through every week between, or `straight` there. */
  go(week: number, straight = false) {
    this.missing.clear();
    this.to = week;
    if (this.at === null || straight) {
      this.at = week;
      this.speed = 0;
    }
    this.fetch();
  }

  private load(week: number) {
    if (week < MODELLED.first || week > MODELLED.last || this.loading.has(week) || this.missing.has(week)) return;
    const url = modelUrl(week);
    const coming: Promise<unknown> = (url ? loader.loadAsync(url) : Promise.reject(new Error(`No model for week ${week}`))).then(
      (file) => {
        const model = new Model(file, this.renderer);
        // Passed by, or the page gone, while it loaded.
        if (!this.gone && this.loading.get(week) === coming) this.ready.set(week, model);
        else model.dispose();
      },
      () => {
        this.loading.delete(week);
        this.missing.add(week);
        if (this.gone) return;
        if (week === this.to) this.onMissing();
        // One it was only passing through: go straight there.
        else if (this.travelling) this.go(this.to, true);
      }
    );
    this.loading.set(week, coming);
  }

  /** Load what's coming, in the order it's needed, and let go of what's well behind. */
  private fetch() {
    if (this.at === null) return;
    const here = Math.floor(this.at),
      ahead = Math.sign(this.to - this.at) || 1,
      // At rest, only the week itself and one either side: a step either way starts at once, and no more is downloaded than that.
      want = this.travelling ? [here, here + 1, here + ahead, here + 2 * ahead, here + 3 * ahead, here - ahead] : [here, here + 1, here - 1];
    for (const week of want) this.load(week);
    for (const week of [...this.loading.keys()]) {
      if (Math.abs(week - here) <= NEAR) continue;
      this.ready.get(week)?.dispose();
      this.ready.delete(week);
      this.loading.delete(week);
    }
  }

  /** Move on by this many seconds. */
  step(seconds: number) {
    if (this.at === null || this.at === this.to) return;
    const from = stepFrom(this.at, this.to),
      a = this.ready.get(from),
      b = this.ready.get(from + 1);
    // Nothing moves until both ends of the step are here.
    if (!a || !b) {
      this.speed = 0;
      this.fetch();
      return;
    }
    const was = Math.floor(this.at);
    ({ at: this.at, speed: this.speed } = travel({ at: this.at, to: this.to, speed: this.speed }, seconds, Math.abs(b.look.roll - a.look.roll)));
    if (Math.floor(this.at) !== was || this.at === this.to) this.fetch();
  }

  resize(size: number) {
    this.renderer.setSize(size, size, false);
    this.target.setSize(size, size);
    set(this.ink, "res", new THREE.Vector2(size, size));
    set(this.ink, "lw", size / 400);
  }

  /** The camera, looking as a week asks. */
  private aim(look: Look): THREE.Matrix4 {
    const right = new THREE.Vector3(Math.cos(look.yaw), 0, Math.sin(look.yaw)),
      into = new THREE.Vector3(Math.sin(look.yaw), -0.06, -Math.cos(look.yaw)).normalize(),
      up = right.clone().cross(into);
    this.camera.position.set(0, look.middle, 0).addScaledVector(into, -6);
    this.camera.up.copy(right.multiplyScalar(Math.sin(look.roll)).addScaledVector(up, Math.cos(look.roll)));
    this.camera.lookAt(0, look.middle, 0);
    this.camera.zoom = look.zoom;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    return this.camera.matrixWorldInverse;
  }

  /** Draw it as it is `seconds` into its idle movement, and say where it is; null when what it needs isn't here yet. */
  draw(seconds: number): Drawn | null {
    if (this.at === null) return null;
    let week = Math.floor(this.at),
      t = this.at - week,
      model = this.ready.get(week),
      next = t ? (this.ready.get(week + 1) ?? null) : null;
    if (!model || (t && !next)) return null;
    let fade = 1;
    if (t && next && !model.morphs) {
      // A model that doesn't know the way to next week: fade it out, and the next one in.
      fade = Math.abs(2 * t - 1);
      if (t > 0.5) {
        week += 1;
        model = next;
      }
      t = 0;
      next = null;
    }
    this.canvas.style.opacity = String(fade);
    model.idle(seconds);
    next?.idle(seconds);
    model.towards(next, t);

    const a = model.look,
      b = next?.look ?? a,
      look = { ...a };
    for (const k of Object.keys(DEFAULTS) as (keyof Look)[]) look[k] = mix(a[k], b[k], t);
    const viewA = this.aim(a).clone(),
      viewB = this.aim(b).clone();
    this.aim(look);
    for (const m of model.materials) {
      set(m, "t", t);
      set(m, "zoom", look.zoom);
      set(m, "viewA", viewA);
      set(m, "viewB", viewB);
      set(m, "zooms", new THREE.Vector2(a.zoom, b.zoom));
    }
    set(this.ink, "E", new THREE.Vector4(0, 0, 0, look.seeThrough));
    set(this.ink, "K", new THREE.Vector4(0, 0, 0, look.red));
    this.renderer.setRenderTarget(this.target);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    // "Nothing here" is a depth of 99.
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 99]);
    this.renderer.render(model.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.flat, this.camera);
    return { at: this.at, placenta: look.placenta };
  }

  dispose() {
    this.gone = true;
    for (const model of this.ready.values()) model.dispose();
    this.ready.clear();
    this.loading.clear();
    this.target.dispose();
    this.ink.dispose();
    this.renderer.dispose();
  }
}
