/* Lumen Softworks 3D scenes.
   A blocky avatar built from rounded boxes, animated in code (no model files),
   and three scenes that use it. Any element with data-3d="hero", "story" or
   "squad" gets a scene; its parent gets the class "is-3d" once it renders, so
   CSS can hide the still fallback inside it. Games come from config.js.
   Three.js is loaded from a CDN through the import map in each page. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const D = window.LUMEN;
const ROOT = document.body.dataset.root || "";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const GOLD = 0xe8b64a;
// The page's own ground colour, read from the page so the fog melts into it.
const GROUND = new THREE.Color(getComputedStyle(document.body).backgroundColor || "#1c1c1c").getHex();
const loader = new THREE.TextureLoader();
const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const redraw = (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); t.needsUpdate = true; };
  redraw();
  return { texture: t, redraw };
}
function loadTexture(src) {
  const t = loader.load(ROOT + src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const box = (w, h, d, r = 0.14) => new RoundedBoxGeometry(w, h, d, 4, r);
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

/* ---------- The avatar ---------- */
// Poses are plain numbers; each action adds to the idle pose for its time.
const ACTIONS = {
  wave(P, p, e) {
    const k = smooth(clamp01(p / 0.15)) * smooth(clamp01((1 - p) / 0.15));
    P.aRz = lerp(P.aRz, 2.75 + Math.sin(e * 13) * 0.35, k);
    P.hz += 0.12 * k; P.hy += 0.2 * k;
  },
  dance(P, p, e) {
    const k = smooth(clamp01(p / 0.08)) * smooth(clamp01((1 - p) / 0.08));
    const b = e * Math.PI * 4;
    P.y += Math.abs(Math.sin(b)) * 0.4 * k;
    P.aLx += (Math.sin(b) * 1.5 - 0.5) * k; P.aRx += (-Math.sin(b) * 1.5 - 0.5) * k;
    P.aLz -= 0.5 * k; P.aRz += 0.5 * k;
    P.tRy += Math.sin(b / 2) * 0.45 * k;
    P.lLx -= Math.max(0, Math.sin(b)) * 0.7 * k; P.lRx -= Math.max(0, -Math.sin(b)) * 0.7 * k;
    P.hz += Math.sin(b) * 0.14 * k;
  },
  jump(P, p) {
    if (p < 0.15) { P.sq = 1 - 0.2 * Math.sin((p / 0.15) * Math.PI / 2); return; }
    if (p < 0.8) {
      const s = (p - 0.15) / 0.65, arc = Math.sin(s * Math.PI);
      P.y += 4 * s * (1 - s) * 2.8; P.sq = 1 + 0.08 * (1 - s);
      P.aLz -= 2.5 * arc; P.aRz += 2.5 * arc; P.lLx -= 0.7 * arc; P.lRx -= 0.7 * arc;
      return;
    }
    P.sq = 1 - 0.16 * Math.sin(((p - 0.8) / 0.2) * Math.PI);
  },
  spin(P, p) {
    const arc = Math.sin(p * Math.PI);
    P.ry += smooth(p) * Math.PI * 2; P.y += arc * 0.9;
    P.aLz -= 1.3 * arc; P.aRz += 1.3 * arc;
  },
  think(P, p, e) {
    P.aRx = -2.15; P.aRz = 0.45; P.aLx = -0.7; P.aLz = 0.55;
    P.hx += 0.14 + Math.sin(e * 1.4) * 0.05; P.hz += 0.12; P.hy += Math.sin(e * 0.7) * 0.3;
  },
  build(P, p, e) {
    const hit = Math.max(0, Math.sin(e * 7));
    P.aRx = -1.5 - hit * 1.2; P.aLx = -0.6; P.tRy -= 0.35; P.hx += 0.3; P.hy -= 0.3;
    P.y -= hit * 0.04;
  },
  hop(P, p, e) {
    const c = (e % 1.1) / 1.1;
    ACTIONS.jump(P, c);
    P.aLz = -2.6; P.aRz = 2.6;
  },
  type(P, p, e) {
    P.aLx = -1.25 + Math.sin(e * 18) * 0.07; P.aRx = -1.25 - Math.sin(e * 18) * 0.07;
    P.aLz = 0.12; P.aRz = -0.12; P.hx += 0.28;
  },
  paint(P, p, e) {
    P.aRx = -1.7 + Math.sin(e * 3) * 0.35; P.aRz = 0.35 + Math.cos(e * 3) * 0.3;
    P.hy += 0.25; P.hx += 0.1; P.tRy += 0.15;
  },
  cheer(P, p, e) {
    P.aRz = 2.7 + Math.sin(e * 9) * 0.3; P.aLz = -0.15;
    P.y += Math.abs(Math.sin(e * 4.5)) * 0.18;
  }
};

class Avatar {
  constructor({ skin = 0xf5cd30, shirt = 0x1c1c1c, pants = 0x3b4150, logo = true, hat = null } = {}) {
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const mSkin = mat(skin), mShirt = mat(shirt), mPants = mat(pants);
    const limb = (m, x, y, len) => {
      const g = new THREE.Group();
      g.position.set(x, y, 0);
      const mesh = shadowed(new THREE.Mesh(box(0.98, len, 0.98), m));
      mesh.position.y = -len / 2 + 0.15;
      g.add(mesh);
      return g;
    };
    this.legL = limb(mPants, -0.5, 2, 2.15); this.legR = limb(mPants, 0.5, 2, 2.15);
    this.torso = new THREE.Group();
    this.torso.position.y = 2;
    const t = shadowed(new THREE.Mesh(box(2, 2, 1), mShirt));
    t.position.y = 1;
    this.torso.add(t);
    if (logo) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05),
        new THREE.MeshStandardMaterial({ map: loadTexture("assets/img/logo.png"), transparent: true, roughness: 0.35, metalness: 0.4 }));
      decal.position.set(0, 1.08, 0.505);
      this.torso.add(decal);
    }
    this.armL = limb(mSkin, -1.5, 1.85, 2); this.armR = limb(mSkin, 1.5, 1.85, 2);
    this.torso.add(this.armL, this.armR);
    this.head = new THREE.Group();
    this.head.position.y = 2;
    const h = shadowed(new THREE.Mesh(box(1.28, 1.22, 1.22, 0.3), mSkin));
    h.position.y = 0.66;
    this.face = canvasTexture(256, 256, (g, w, hgt, blink) => {
      g.fillStyle = "#1c1c1c";
      if (blink) { g.fillRect(72, 104, 32, 9); g.fillRect(152, 104, 32, 9); }
      else { g.beginPath(); g.roundRect(76, 80, 26, 46, 13); g.roundRect(154, 80, 26, 46, 13); g.fill(); }
      g.lineWidth = 13; g.lineCap = "round"; g.strokeStyle = "#1c1c1c";
      g.beginPath(); g.arc(128, 122, 64, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshStandardMaterial({ map: this.face.texture, transparent: true, roughness: 0.6 }));
    face.position.set(0, 0.66, 0.615);
    this.head.add(h, face);
    if (hat) {
      const mHat = mat(hat.color);
      const crown = shadowed(new THREE.Mesh(box(1.36, 0.42, 1.3, 0.16), mHat));
      crown.position.y = 1.36;
      this.head.add(crown);
      if (hat.brim) {
        const brim = shadowed(new THREE.Mesh(box(1.3, 0.12, 0.7, 0.05), mHat));
        brim.position.set(0, 1.2, 0.8);
        this.head.add(brim);
      }
      if (hat.phones) {
        const band = shadowed(new THREE.Mesh(box(1.5, 0.16, 0.3, 0.06), mat(0x111111)));
        band.position.y = 1.36; crown.visible = false;
        const cupL = shadowed(new THREE.Mesh(box(0.22, 0.6, 0.6, 0.08), mat(0x111111)));
        cupL.position.set(-0.72, 0.7, 0); const cupR = cupL.clone(); cupR.position.x = 0.72;
        this.head.add(band, cupL, cupR);
      }
    }
    this.torso.add(this.head);
    this.body.add(this.legL, this.legR, this.torso);
    this.action = null;
    this.loop = null;
    this.look = { x: 0, y: 0 };
    this.lookNow = { x: 0, y: 0 };
    this.nextBlink = 2;
    this.offset = Math.random() * 10;
    this.meshes = [];
    this.root.traverse((o) => { if (o.isMesh) { o.userData.avatar = this; this.meshes.push(o); } });
  }
  play(name, dur = { wave: 1.9, dance: 3.2, jump: 1.0, spin: 1.1 }[name] || 1.5, time) {
    this.action = { name, dur, t0: time ?? this.time ?? 0 };
  }
  setLoop(name) { this.loop = name ? { name, t0: this.time ?? 0 } : null; }
  update(time) {
    this.time = time;
    const t = time + this.offset;
    const b = reduce ? 0 : 1;
    const P = { y: 0, ry: 0, rx: 0, sq: 1, aLx: 0, aRx: 0, aLz: -0.06 - Math.sin(t * 2) * 0.03 * b, aRz: 0.06 + Math.sin(t * 2) * 0.03 * b,
      lLx: 0, lRx: 0, hx: 0, hy: 0, hz: 0, tRy: 0 };
    P.y += Math.sin(t * 2) * 0.03 * b;
    if (this.loop && !this.action) ACTIONS[this.loop.name](P, 0, time - this.loop.t0);
    if (this.action) {
      const e = time - this.action.t0, p = e / this.action.dur;
      if (p >= 1) this.action = null;
      else ACTIONS[this.action.name](P, p, e);
    }
    // Blink every few seconds.
    if (time > this.nextBlink) {
      this.face.redraw(true);
      setTimeout(() => this.face.redraw(false), 120);
      this.nextBlink = time + 2 + Math.random() * 3.5;
    }
    // The head and shoulders follow the pointer.
    this.lookNow.x = lerp(this.lookNow.x, this.look.x, 0.08);
    this.lookNow.y = lerp(this.lookNow.y, this.look.y, 0.08);
    P.hy += this.lookNow.x * 0.65; P.hx -= this.lookNow.y * 0.28; P.ry += this.lookNow.x * 0.22;
    const s = this.body;
    s.position.y = P.y; s.rotation.set(P.rx, P.ry, 0);
    s.scale.set(1 + (1 - P.sq) * 0.5, P.sq, 1 + (1 - P.sq) * 0.5);
    this.torso.rotation.y = P.tRy;
    this.armL.rotation.set(P.aLx, 0, P.aLz); this.armR.rotation.set(P.aRx, 0, P.aRz);
    this.legL.rotation.x = P.lLx; this.legR.rotation.x = P.lRx;
    this.head.rotation.set(P.hx, P.hy, P.hz);
  }
}

/* ---------- Shared stage: renderer, lights, baseplate, spawn pad ---------- */
function studTexture() {
  return canvasTexture(128, 128, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#9a9a9a"; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#b4b4b4"; g.beginPath(); g.arc(58, 58, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8c8c8c"; g.beginPath(); g.arc(68, 68, 22, 0, Math.PI * 2); g.fill();
  }).texture;
}
function spawnPad() {
  const g = new THREE.Group();
  const base = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 0.3, 64), mat(GOLD, { metalness: 0.55, roughness: 0.3 })));
  base.position.y = 0.15;
  const top = new THREE.Mesh(new THREE.CircleGeometry(2.25, 64), mat(0x2a2a2a, { roughness: 0.7 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.305; top.receiveShadow = true;
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: loadTexture("assets/img/logo.png"), transparent: true, opacity: 0.55, roughness: 0.4, metalness: 0.5 }));
  mark.rotation.x = -Math.PI / 2; mark.position.y = 0.31;
  g.add(base, top, mark);
  return g;
}

function makeStage(el, { fov = 32, plate: withPlate = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(GROUND, 20, 46);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);

  scene.add(new THREE.HemisphereLight(0xfff2dc, 0x222222, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(6, 12, 9); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight(GOLD, 4); rim.position.set(-7, 6, -9);
  const glow = new THREE.PointLight(GOLD, 40, 14, 2); glow.position.set(0, 1.2, 2.5);
  scene.add(key, rim, glow);

  if (withPlate) {
    const studs = studTexture();
    studs.wrapS = studs.wrapT = THREE.RepeatWrapping; studs.repeat.set(60, 60);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, map: studs, bumpMap: studs, bumpScale: 0.6, roughness: 0.85 }));
    plate.rotation.x = -Math.PI / 2; plate.receiveShadow = true;
    scene.add(plate);
  }

  const stage = { renderer, scene, camera, el, w: 1, h: 1, running: false, visible: true, onFrame: null, pick: [], onResize: null };
  const resize = () => {
    const r = el.getBoundingClientRect();
    stage.w = Math.max(1, r.width); stage.h = Math.max(1, r.height);
    renderer.setSize(stage.w, stage.h, false);
    renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
    camera.aspect = stage.w / stage.h; camera.updateProjectionMatrix();
    stage.onResize && stage.onResize(stage);
  };
  new ResizeObserver(resize).observe(el);

  // Pointer: normalised position for looking, and a ray for hover and clicks.
  const ndc = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
  stage.pointer = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    stage.pointer.x = (e.clientX / innerWidth) * 2 - 1;
    stage.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }, { passive: true });
  stage.hit = () => {
    if (!stage.pick.length) return null;
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(stage.pick, false)[0];
    return h ? h.object : null;
  };
  el.addEventListener("pointerleave", () => ndc.set(9, 9));
  el.addEventListener("click", () => { const o = stage.hit(); o && o.userData.onClick && o.userData.onClick(); });

  const clock = new THREE.Clock();
  const frame = () => {
    if (!stage.running) return;
    requestAnimationFrame(frame);
    if (!stage.visible || document.hidden) return;
    const t = clock.getElapsedTime();
    stage.onFrame && stage.onFrame(t);
    const over = stage.hit();
    el.style.cursor = over && over.userData.onClick ? "pointer" : "";
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => { stage.visible = e.isIntersecting; }, { rootMargin: "100px" }).observe(el);
  stage.start = () => { resize(); stage.running = true; frame(); el.parentElement.classList.add("is-3d"); };
  return stage;
}

/* ---------- Floating gold bricks ---------- */
function bricks(scene, n, spread, minX = -Infinity) {
  const geo = box(0.5, 0.5, 0.5, 0.08), m = mat(GOLD, { metalness: 0.6, roughness: 0.28 });
  const list = [];
  for (let i = 0; i < n; i++) {
    const b = shadowed(new THREE.Mesh(geo, m));
    const a = (i / n) * Math.PI * 2 + Math.random();
    b.userData = { a, r: spread * (0.55 + Math.random() * 0.6), y: 1 + Math.random() * 6, s: 0.4 + Math.random() * 0.9, sp: 0.2 + Math.random() * 0.5 };
    b.scale.setScalar(b.userData.s);
    scene.add(b); list.push(b);
  }
  return (t) => list.forEach((b, i) => {
    const u = b.userData, k = reduce ? 0 : 1;
    let x = Math.cos(u.a + t * 0.05 * k) * u.r;
    if (x < minX) x = minX + (minX - x) * 0.4; // fold back anything that strays into the text column
    b.position.set(x, u.y + Math.sin(t * u.sp + i) * 0.4 * k, Math.sin(u.a + t * 0.05 * k) * u.r - 2);
    b.rotation.set(t * u.sp * k, t * u.sp * 0.7 * k, 0);
  });
}

/* ---------- Scene: hero. The avatar on its spawn pad, the games orbiting it ---------- */
function heroScene(el) {
  // data-plate="off" leaves out the studded floor, so the avatar floats on its pad.
  const st = makeStage(el, { plate: el.dataset.plate !== "off" });
  const world = new THREE.Group();
  st.scene.add(world);
  const pad = spawnPad(); world.add(pad);
  const av = new Avatar(); av.root.position.y = 0.3; world.add(av.root);
  st.pick.push(...av.meshes);
  av.meshes.forEach((m) => { m.userData.onClick = () => av.play(["jump", "spin", "wave", "dance"][Math.floor(Math.random() * 4)]); });

  // The games as floating screens, each one a link to the game.
  const games = D.games.slice().sort((a, b) => b.visits - a.visits);
  const ring = new THREE.Group(); world.add(ring);
  const panels = games.map((g, i) => {
    const frame = new THREE.Group();
    const back = new THREE.Mesh(box(3.36, 1.98, 0.14, 0.06), mat(0x111111, { roughness: 0.4 }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: loadTexture(g.image), toneMapped: false }));
    scr.position.z = 0.075;
    frame.add(back, scr);
    frame.userData = { a: (i / games.length) * Math.PI * 2, hover: 0 };
    [back, scr].forEach((m) => { m.userData.onClick = () => open(g.url, "_blank", "noopener"); m.userData.frame = frame; st.pick.push(m); });
    ring.add(frame);
    return frame;
  });
  const floaters = bricks(world, 12, 9, -1.5);

  let radius = 7.2, wideNow = true;
  st.onResize = ({ w, h }) => {
    // Wide: the text owns the left of the screen, so the scene stands to the right.
    const wide = wideNow = w / h > 1.15 && w > 900;
    world.position.x = wide ? 6.2 : 0;
    radius = wide ? 7.4 : 5.8;
    st.camera.position.set(0, wide ? 4.6 : 5.2, wide ? 18 : w / h > 1.1 ? 17 : 23);
    st.camera.lookAt(wide ? 2.4 : 0, 3.1, 0);
  };
  st.onFrame = (t) => {
    av.look.x = st.pointer.x; av.look.y = st.pointer.y;
    av.update(t);
    const over = st.hit(), hoverFrame = over && over.userData.frame;
    // The screens travel along a curved wall behind the avatar and fade in and
    // out at its two ends, so none of them ever passes in front of it.
    // On wide screens the wall keeps clear of the text on the left.
    const start = wideNow ? 4.45 : Math.PI - 0.45, span = wideNow ? 2.2 : Math.PI + 0.9;
    panels.forEach((p, i) => {
      const u = p.userData, f = (i / panels.length + (reduce ? 0 : t * 0.018)) % 1, a = start + f * span;
      const edge = smooth(clamp01(Math.min(f, 1 - f) / 0.09));
      p.position.set(Math.cos(a) * radius, 3.6 + Math.sin(t * 0.8 + i) * (reduce ? 0 : 0.3), Math.sin(a) * radius * 0.8 - 1);
      p.lookAt(st.camera.position.x, p.position.y, st.camera.position.z);
      u.hover = lerp(u.hover, p === hoverFrame ? 1 : 0, 0.15);
      p.scale.setScalar(Math.max(0.001, edge * (1 + u.hover * 0.14)));
    });
    floaters(t);
  };
  st.start();
  // Wave hello once the page has settled.
  setTimeout(() => av.play("wave"), reduce ? 0 : 1600);
  return av;
}

/* ---------- Scene: the scroll story. One avatar, one stage per step ---------- */
function storyScene(el) {
  // data-pose holds one stage still (think, build, hop or dance) instead of following the scroll.
  const fixed = el.dataset.pose;
  const st = makeStage(el, { fov: 30, plate: el.dataset.plate !== "off" });
  st.scene.fog.near = 16;
  const pad = spawnPad(); st.scene.add(pad);
  const av = new Avatar(); av.root.position.y = 0.3; st.scene.add(av.root);

  // Spark: an idea above the head.
  const idea = new THREE.Mesh(box(0.8, 0.8, 0.8, 0.14), mat(GOLD, { emissive: GOLD, emissiveIntensity: 1.6, metalness: 0.3 }));
  const ideaLight = new THREE.PointLight(GOLD, 30, 8, 2);
  idea.add(ideaLight);
  st.scene.add(idea);
  // Shape: the Lumen L, laid brick by brick beside the avatar.
  const L = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0], [2, 0], [3, 0]];
  const brickGeo = box(0.9, 0.9, 0.9, 0.1), brickMat = mat(GOLD, { metalness: 0.55, roughness: 0.3 });
  const built = L.map(([x, y]) => {
    const b = shadowed(new THREE.Mesh(brickGeo, brickMat));
    b.position.set(2.6 + x * 0.92, 0.45 + y * 0.92, -0.6);
    st.scene.add(b);
    return b;
  });
  // Launch: bricks burst upwards with each jump.
  const burst = Array.from({ length: 16 }, (_, i) => {
    const b = shadowed(new THREE.Mesh(box(0.34, 0.34, 0.34, 0.06), brickMat));
    b.userData = { a: (i / 16) * Math.PI * 2, v: 2 + Math.random() * 2.5 };
    st.scene.add(b);
    return b;
  });
  // Sustain: the games keep circling.
  const games = D.games.slice().sort((a, b) => b.visits - a.visits).slice(0, 5);
  const orbit = games.map((g) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), new THREE.MeshBasicMaterial({ map: loadTexture(g.image), toneMapped: false, transparent: true, opacity: 0 }));
    st.scene.add(m);
    return m;
  });

  const POSES = ["think", "build", "hop", "dance"];
  let step = 0, stepT = 0, mix = [1, 0, 0, 0];
  const setStep = (i) => { if (i === step) return; step = i; stepT = av.time || 0; av.setLoop(POSES[i]); };
  av.setLoop("think");
  el.setStep = setStep;
  if (fixed && POSES.includes(fixed)) setTimeout(() => setStep(POSES.indexOf(fixed)));

  // Wide: the camera looks to the left of the avatar so it stands on the right,
  // clear of the text. Narrow: the stage is a band above the text, centred.
  st.onResize = ({ w, h }) => {
    const narrow = w / h < 1, x = narrow || fixed ? 1.2 : -3.4;
    st.camera.position.set(x, narrow ? 5.6 : 5, narrow ? 21 : 19);
    st.camera.lookAt(x, 2.9, 0);
  };
  st.onFrame = (t) => {
    av.look.x = st.pointer.x * 0.6; av.look.y = st.pointer.y * 0.6;
    av.update(t);
    mix = mix.map((m, i) => lerp(m, i === step ? 1 : 0, 0.08));
    // Spark
    idea.visible = mix[0] > 0.02;
    idea.scale.setScalar(mix[0] * (1 + Math.sin(t * 4) * 0.08));
    idea.position.set(0.2, 6.9 + Math.sin(t * 2) * 0.15, 0);
    idea.rotation.set(t * 0.8, t, 0);
    ideaLight.intensity = 30 * mix[0];
    // Shape: bricks appear in order, then the wall resets
    const since = t - stepT, laid = step === 1 ? (since * 1.6) % (built.length + 4) : built.length;
    built.forEach((b, i) => {
      const k = step === 1 ? smooth(clamp01(laid - i)) : mix[1];
      b.scale.setScalar(Math.max(0.0001, k * mix[1]));
    });
    // Launch
    const c = ((t - stepT) % 1.1) / 1.1;
    burst.forEach((b) => {
      const u = b.userData, s = clamp01((c - 0.15) / 0.85);
      b.visible = mix[2] > 0.05;
      b.position.set(Math.cos(u.a) * s * 4, 0.6 + u.v * s * 3 - 4.9 * s * s * 1.6, Math.sin(u.a) * s * 2);
      b.scale.setScalar(mix[2] * (1 - s * 0.6));
      b.rotation.set(s * 6, s * 4, 0);
    });
    // Sustain
    orbit.forEach((m, i) => {
      const a = (i / orbit.length) * Math.PI * 2 + t * 0.35;
      // An oval pushed back, so the screens always pass behind the avatar.
      m.position.set(Math.cos(a) * 5.4, 3.6 + Math.sin(t + i) * 0.4, Math.sin(a) * 3 - 3.6);
      m.lookAt(st.camera.position.x, m.position.y, st.camera.position.z);
      m.material.opacity = mix[3];
      m.visible = mix[3] > 0.02;
    });
  };
  st.start();
}

/* ---------- Scene: the crew (careers) ---------- */
function squadScene(el) {
  const st = makeStage(el, { fov: 30, plate: el.dataset.plate !== "off" });
  st.scene.fog.near = 18;
  const crew = [
    { x: -3.6, loop: "type", outfit: { shirt: 0x2d5bd1, pants: 0x1f2533, logo: false, hat: { color: 0x111111, phones: true } } },
    { x: 0, loop: "cheer", outfit: { shirt: 0x1c1c1c, pants: 0x3b4150 } },
    { x: 3.6, loop: "paint", outfit: { shirt: 0xd8442c, pants: 0x2b2b2b, logo: false, hat: { color: 0x2b2b2b, brim: true } } }
  ].map((c) => {
    const a = new Avatar(c.outfit);
    a.root.position.set(c.x, 0.3, 0);
    a.setLoop(c.loop);
    const pad = spawnPad(); pad.scale.setScalar(0.62); pad.position.x = c.x;
    st.scene.add(pad, a.root);
    st.pick.push(...a.meshes);
    a.meshes.forEach((m) => { m.userData.onClick = () => a.play("jump"); });
    return a;
  });
  // The developer's laptop and the artist's easel.
  const laptop = new THREE.Group();
  const lid = shadowed(new THREE.Mesh(box(1.6, 1.05, 0.08, 0.03), mat(0x222222)));
  lid.position.set(0, 0.55, -0.2); lid.rotation.x = -0.2;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.9), new THREE.MeshBasicMaterial({ map: loadTexture(D.games[0].image), toneMapped: false }));
  screen.position.z = 0.045; lid.add(screen);
  const baseK = shadowed(new THREE.Mesh(box(1.6, 0.08, 1.0, 0.03), mat(0x333333)));
  const stand = shadowed(new THREE.Mesh(box(1.8, 2.3, 1.2, 0.05), mat(0x3a2d22, { roughness: 0.8 })));
  stand.position.y = -1.2;
  laptop.add(lid, baseK, stand);
  laptop.position.set(-3.6, 2.6, 1.4); laptop.rotation.y = Math.PI;
  const easel = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2), new THREE.MeshStandardMaterial({ map: loadTexture(D.games[1].image), roughness: 0.9 }));
  board.position.y = 3.6;
  const legsM = mat(0x6b4a2e, { roughness: 0.8 });
  [-0.8, 0.8].forEach((x) => { const l = shadowed(new THREE.Mesh(box(0.12, 4.2, 0.12, 0.04), legsM)); l.position.set(x, 2.1, -0.05); l.rotation.z = x > 0 ? -0.12 : 0.12; easel.add(l); });
  easel.add(board);
  easel.position.set(5.6, 0, 0.9); easel.rotation.y = -0.9;
  st.scene.add(laptop, easel);
  crew[0].root.rotation.y = 0; crew[2].root.rotation.y = 0.7;
  const floaters = bricks(st.scene, 8, 9);

  st.onResize = ({ w, h }) => {
    const narrow = w / h < 1.1;
    const a = w / h;
    st.camera.position.set(0, narrow ? 5.6 : 5, narrow ? 26 : a < 1.6 ? 23 : 18);
    st.camera.lookAt(0.6, 2.8, 0);
  };
  st.onFrame = (t) => {
    crew.forEach((a) => { a.look.x = st.pointer.x * 0.7; a.look.y = st.pointer.y * 0.7; a.update(t); });
    floaters(t);
  };
  st.start();
}

/* ---------- Mount ---------- */
const ok = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } })();
if (ok) {
  document.querySelectorAll("[data-3d]").forEach((el) => {
    try {
      const kind = el.getAttribute("data-3d");
      if (kind === "hero") {
        const av = heroScene(el);
        document.querySelectorAll("[data-emote]").forEach((b) => {
          b.hidden = false;
          b.addEventListener("click", () => av.play(b.dataset.emote));
        });
        const bar = document.querySelector(".emotes");
        bar && (bar.hidden = false);
      } else if (kind === "story") storyScene(el);
      else if (kind === "squad") squadScene(el);
    } catch (err) { console.warn("3D scene skipped:", err); }
  });
  // The story steps tell the stage which pose to show.
  const stage = document.querySelector('[data-3d="story"]');
  if (stage && stage.setStep) {
    const steps = [...document.querySelectorAll(".story__step")];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = steps.indexOf(e.target);
      steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
      stage.setStep(i);
    }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => io.observe(s));
  }
}
