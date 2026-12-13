// Kilim cloth on a paved stone floor in a torch-lit stone room.
// Cloth solver ported from the İlmek page (~/Belgeler/Kilim/main.js); the room and light are new.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function mountKilim(el, page, base, ui) {
  const V = T.Vector3;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(35, 1, 0.1, 80);
  const renderer = new T.WebGLRenderer({ canvas: el, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const orbit = new OrbitControls(cam, el);
  orbit.enablePan = false;
  orbit.minDistance = 2.3;
  orbit.maxDistance = 16;
  orbit.maxPolarAngle = 1.32;
  orbit.minAzimuthAngle = -0.85; // keep the back wall in view
  orbit.maxAzimuthAngle = 0.85;
  orbit.target.set(0, 0.6, -0.8);

  let dirty = true, shadowDirty = true;
  const size = () => [el.clientWidth || innerWidth, el.clientHeight || innerHeight];
  function resize() {
    const [w, h] = size();
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    // portrait screens need the camera further back; fog follows so the room does not go dark
    cam.position.set(0.66, 6.2, 10.6).multiplyScalar(Math.min(1.85, Math.max(1, 1.25 / cam.aspect)));
    const dist = cam.position.distanceTo(orbit.target);
    orbit.maxDistance = Math.max(16, dist * 1.3);
    scene.fog.near = dist * 1.1;
    scene.fog.far = dist * 2.8;
    orbit.update();
    dirty = true;
  }

  // ---------- room ----------
  scene.background = new T.Color(0x14110e);
  scene.fog = new T.Fog(0x14110e, 12, 30);
  const loader = new T.TextureLoader();
  const loaded = () => { dirty = true; shadowDirty = true; };
  const tiled = (src, rx, ry) => {
    const t = loader.load(base + src, loaded);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const stone = (src, rx, ry, bump) => {
    const map = tiled(src, rx, ry);
    return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: bump, roughness: 0.92 });
  };
  const floor = new T.Mesh(new T.PlaneGeometry(30, 22), stone('floor.jpg', 6.25, 4.6, 2.2));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const wallMat = stone('wall.jpg', 7.5, 3, 4);
  const wall = new T.Mesh(new T.PlaneGeometry(30, 12), wallMat);
  wall.position.set(0, 6, -6);
  wall.receiveShadow = true;
  scene.add(wall);
  for (const s of [-1, 1]) {
    const side = new T.Mesh(new T.PlaneGeometry(22, 12), stone('wall.jpg', 5.5, 3, 4));
    side.rotation.y = -s * Math.PI / 2;
    side.position.set(s * 11, 6, 5);
    scene.add(side);
  }

  // ---------- torch light: warm, slightly yellow white ----------
  scene.add(new T.HemisphereLight(0xfff0d8, 0x2a221b, 0.38));
  const key = new T.DirectionalLight(0xffe7c4, 1.25);
  key.position.set(0.6, 7.5, -5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 20 });
  key.shadow.normalBias = 0.004;
  key.shadow.bias = -0.00012;
  scene.add(key);

  const flameTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 76, 2, 64, 70, 60);
    r.addColorStop(0, 'rgba(255,250,225,1)');
    r.addColorStop(0.25, 'rgba(255,214,140,0.9)');
    r.addColorStop(0.6, 'rgba(255,150,60,0.35)');
    r.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();
  const iron = new T.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.6, metalness: 0.7 });
  const wood = new T.MeshStandardMaterial({ color: 0x4a3322, roughness: 0.9 });
  const torches = [-3.6, 3.6].map((x, i) => {
    const g = new T.Group();
    g.position.set(x, 1.55, -5.75);
    const arm = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 0.5), iron);
    arm.position.set(0, -0.35, 0.22);
    const stick = new T.Mesh(new T.CylinderGeometry(0.06, 0.04, 0.75, 8), wood);
    stick.position.set(0, -0.05, 0.45);
    stick.rotation.x = 0.25;
    const cup = new T.Mesh(new T.CylinderGeometry(0.13, 0.07, 0.18, 10, 1, true), iron);
    cup.position.set(0, 0.33, 0.55);
    const flame = new T.Sprite(new T.SpriteMaterial({ map: flameTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
    flame.position.set(0, 0.62, 0.56);
    flame.scale.set(0.5, 0.8, 1);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: flameTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.22 }));
    glow.position.copy(flame.position);
    glow.scale.set(2.6, 2.6, 1);
    const light = new T.PointLight(0xffd9a0, 22, 18, 1.7);
    light.position.set(0, 0.7, 0.8);
    g.add(arm, stick, cup, flame, glow, light);
    scene.add(g);
    return { flame, glow, light, seed: i * 17.3 };
  });

  // ---------- cloth (ported) ----------
  const W = 42, H = 28, S = W + 1, N = S * (H + 1), D = 4.8 / W, F = 0.022;
  const geo = new T.PlaneGeometry(4.8, 3.2, W, H);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, F, 0);
  const tex = loader.load(base + 'kilim.webp', () => { dirty = shadowDirty = true; });
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const R = 3, X = W * R, Y = H * R, U = X + 1, M = U * (Y + 1), half = 0.020;
  const top = new T.PlaneGeometry(4.8, 3.2, X, Y), back = top.clone();
  const ix = back.index.array;
  for (let i = 0; i < ix.length; i += 3) { const a = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = a; }
  const wool = loader.load(base + 'wool.webp', () => { cord.needsUpdate = true; dirty = true; });
  wool.wrapS = wool.wrapT = T.RepeatWrapping;
  wool.repeat.set(4.5, 3);
  wool.anisotropy = 4;
  const surface = new T.MeshStandardMaterial({ map: tex, normalMap: wool, normalScale: new T.Vector2(1.8, 1.8), roughness: 0.97 });
  // Poly Haven, Dirty Carpet, diffuse scan: https://polyhaven.com/a/dirty_carpet
  const fiber = loader.load(base + 'fiber.webp', () => { dirty = true; });
  fiber.wrapS = fiber.wrapT = T.RepeatWrapping;
  fiber.anisotropy = 4;
  surface.onBeforeCompile = shader => {
    shader.uniforms.fiberMap = { value: fiber };
    shader.fragmentShader = 'uniform sampler2D fiberMap;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
 #include <map_fragment>
 float yarn=texture2D(fiberMap,vNormalMapUv).g;
 float base=texture2D(fiberMap,vNormalMapUv,4.0).g;
 diffuseColor.rgb*=clamp(1.0+3.9*(yarn-base)+.65*(base-.186),.43,1.72);
 `);
  };
  const rug = new T.Mesh(top, surface), reverse = new T.Mesh(back, surface);
  const border = [];
  for (let i = 0; i < X; i++) border.push(i);
  for (let j = 0; j < Y; j++) border.push(j * U + X);
  for (let i = X; i > 0; i--) border.push(Y * U + i);
  for (let j = Y; j > 0; j--) border.push(j * U);
  const binding = new T.PlaneGeometry(1, 1, border.length, 2);
  const cord = wool.clone();
  cord.wrapS = T.RepeatWrapping;
  cord.repeat.set(16, 0.04);
  const rim = new T.Mesh(binding, new T.MeshStandardMaterial({ color: 0x62432e, side: T.DoubleSide, roughness: 1, normalMap: cord }));
  for (const mesh of [rug, reverse, rim]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    for (const k of ['position', 'normal']) mesh.geometry.attributes[k].setUsage(T.DynamicDrawUsage);
  }
  const middle = new Float32Array(M * 3), rows = new Float32Array(U * (H + 1) * 3);
  function kernel(n) {
    const samples = [];
    for (let a = 0; a <= n * R; a++) {
      const i = Math.floor(a / R), t = a / R - i;
      const w = [(1 - t) ** 3 / 6, (4 - 6 * t * t + 3 * t ** 3) / 6, (1 + 3 * t + 3 * t * t - 3 * t ** 3) / 6, t ** 3 / 6];
      if (!a || a === n * R) w.splice(0, 4, 0, 1, 0, 0);
      samples.push([...w, ...w.map((_, k) => Math.max(0, Math.min(n, i + k - 1)))]);
    }
    return samples;
  }
  const kx = kernel(W), ky = kernel(H);
  const p = geo.attributes.position.array, init = p.slice(), old = p.slice(), edges = [];
  function smooth() {
    for (let j = 0; j <= H; j++) for (let x = 0; x <= X; x++) {
      const k = kx[x];
      for (let d = 0; d < 3; d++) {
        const z = j * S * 3 + d;
        rows[3 * (j * U + x) + d] = p[z + k[4] * 3] * k[0] + p[z + k[5] * 3] * k[1] + p[z + k[6] * 3] * k[2] + p[z + k[7] * 3] * k[3];
      }
    }
    const stride = 3 * U;
    for (let y = 0; y <= Y; y++) {
      const k = ky[y];
      for (let i = 0; i < stride; i++) middle[y * stride + i] = rows[k[4] * stride + i] * k[0] + rows[k[5] * stride + i] * k[1] + rows[k[6] * stride + i] * k[2] + rows[k[7] * stride + i] * k[3];
    }
    const f = top.attributes.position.array, b = back.attributes.position.array, n = top.attributes.normal.array, bn = back.attributes.normal.array;
    for (let i = 0; i < M; i++) {
      const a = i * 3, u = a - (i % U ? 3 : 0), v = a + (i % U < X ? 3 : 0), q = a - (i >= U ? stride : 0), r = a + (i < M - U ? stride : 0);
      const x = middle[v] - middle[u], y = middle[v + 1] - middle[u + 1], z = middle[v + 2] - middle[u + 2], dx = middle[r] - middle[q], dy = middle[r + 1] - middle[q + 1], dz = middle[r + 2] - middle[q + 2];
      const h = dy * z - dz * y, j = dz * x - dx * z, k = dx * y - dy * x, l = 1 / Math.sqrt(h * h + j * j + k * k + 1e-18);
      n[a] = h * l; n[a + 1] = j * l; n[a + 2] = k * l;
      for (let t = a; t < a + 3; t++) { bn[t] = -n[t]; f[t] = middle[t] + half * n[t]; b[t] = middle[t] - half * n[t]; }
    }
    const edge = binding.attributes.position.array, L = border.length + 1;
    for (let j = 0; j < L; j++) {
      const a = border[j % border.length], i = a * 3, inner = i + (a < U ? stride : a >= M - U ? -stride : a % U ? -3 : 3);
      for (let t = 0; t < 3; t++) {
        edge[3 * j + t] = f[i + t];
        edge[3 * (j + L) + t] = middle[i + t] + 0.17 * (middle[i + t] - middle[inner + t]);
        edge[3 * (j + 2 * L) + t] = b[i + t];
      }
    }
    binding.computeVertexNormals();
    for (const g of [top, back, binding]) g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  for (let i = 0; i < N; i++) for (const [a, b, k] of [[1, 0, 1], [0, 1, 1], [1, 1, 0.77], [-1, 1, 0.77], [2, 0, 0.19], [0, 2, 0.19]]) {
    if (i % S + a >= 0 && i % S + a <= W && i + b * S < N) edges.push(i * 3, (i + a + b * S) * 3, D * Math.hypot(a, b), k);
  }
  const e = new Float32Array(edges);
  const fringe = new T.BufferGeometry(), strands = new Float32Array(2 * H * 9 * 6);
  fringe.setAttribute('position', new T.BufferAttribute(strands, 3));
  const tassels = new T.LineSegments(fringe, new T.LineBasicMaterial({ color: 0xc6a77d }));
  tassels.frustumCulled = false;
  scene.add(tassels);
  function update() {
    smooth();
    let u = 0;
    for (const side of [0, W]) for (let j = 0; j < H * 9; j++) {
      const a = (side * R + U * R * Math.floor(j / 9)) * 3, b = a + (side ? -3 * R : 3 * R), t = j % 9 / 9;
      for (let k = 0; k < 3; k++) {
        const x = middle[a + k] * (1 - t) + middle[a + k + U * R * 3] * t, y = middle[b + k] * (1 - t) + middle[b + k + U * R * 3] * t;
        strands[u + k] = x;
        const z = x + (x - y) * (1.3 + 0.22 * Math.sin(j * 37)) + 0.009 * Math.sin(j * 5 + k);
        strands[u + k + 3] = k == 1 ? Math.max(0.009, z - 0.028) : z;
      }
      u += 6;
    }
    fringe.attributes.position.needsUpdate = true;
    shadowDirty = true;
  }
  let moving = false, grab = -1, height = 0.48, awake = 0;
  const grip = [];
  const ray = new T.Raycaster(), plane = new T.Plane(new V(0, 1, 0), -F), target = new V(), last = new V(), offset = new V(), point = new V();
  function cast(ev) {
    const r = el.getBoundingClientRect();
    ray.setFromCamera({ x: (ev.clientX - r.left) / r.width * 2 - 1, y: 1 - (ev.clientY - r.top) / r.height * 2 }, cam);
    return ray.ray.intersectPlane(plane, point);
  }
  el.addEventListener('pointerdown', ev => {
    if (grab >= 0 || !cast(ev)) return;
    top.computeBoundingSphere(); back.computeBoundingSphere();
    const h = ray.intersectObjects([rug, reverse])[0];
    if (!h) return;
    orbit.enabled = false;
    el.setPointerCapture(ev.pointerId);
    grab = 3 * (Math.round(h.uv.x * W) + S * Math.round((1 - h.uv.y) * H));
    grip.length = 0;
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(i % S - grab / 3 % S, Math.floor(i / S) - Math.floor(grab / 3 / S));
      if (d > 0 && d < 2.6) grip.push(3 * i, 0.34 * Math.exp(-d * d * 0.45));
    }
    last.fromArray(p, grab);
    offset.copy(last).sub(point);
    target.copy(last);
    height = Math.max(0.49, last.y);
  }, true);
  el.addEventListener('pointermove', ev => {
    if (grab < 0 || !cast(ev)) return;
    target.copy(point).add(offset);
    target.x = T.MathUtils.clamp(target.x, -3.7, 3.7);
    target.z = T.MathUtils.clamp(target.z, -3, 3);
  });
  function release() { if (grab >= 0) { grab = -1; orbit.enabled = true; awake = 150; } }
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = release;
  el.addEventListener('wheel', ev => { if (grab >= 0) { ev.preventDefault(); height = T.MathUtils.clamp(height - ev.deltaY * 0.0015, 0.05, 2.4); } }, { passive: false });
  function mode(m) {
    moving = m;
    ui.fold.classList.toggle('on', !m);
    ui.move.classList.toggle('on', m);
    ui.hint.textContent = m ? 'Kilimi sürükle · Boş alanda sürükleyerek çevresine bak' : 'Bir köşeyi tutup içe sürükle · Tekerlekle yüksekliği ayarla';
  }
  ui.fold.onclick = () => mode(false);
  ui.move.onclick = () => mode(true);
  ui.reset.onclick = () => { release(); p.set(init); old.set(init); awake = 0; resize(); update(); };
  mode(false);
  const head = new Int32Array(1 << 18), next = new Int32Array(N), used = new Int32Array(N);
  head.fill(-1);
  function collide() {
    let count = 0;
    for (let i = 0; i < p.length; i += 3) {
      const h = (Math.floor(p[i] / 0.105) + 64 * Math.floor(p[i + 2] / 0.105) + 4096 * Math.floor(p[i + 1] / 0.105)) & 262143;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++)
        for (let j = head[(h + a + 64 * b + 4096 * c) & 262143]; j >= 0; j = next[j / 3]) {
          if (Math.abs(i - j) <= 3 || Math.abs(Math.abs(i - j) - 3 * S) <= 3) continue;
          const x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2], q = x * x + y * y + z * z;
          if (q < 0.0106 && q > 1e-10) {
            const f = 0.49 * (0.103 / Math.sqrt(q) - 1);
            p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f;
          }
        }
      next[i / 3] = head[h]; head[h] = i; used[count++] = h;
    }
    while (count) head[used[--count]] = -1;
  }
  function step() {
    if (grab >= 0) {
      target.y = height;
      const delta = target.clone().sub(last).clampLength(0, 0.105);
      last.add(delta);
      if (!moving) for (let j = 0; j < grip.length; j += 2) {
        const i = grip[j], w = grip[j + 1];
        p[i] += delta.x * w; p[i + 1] += delta.y * w; p[i + 2] += delta.z * w;
      }
      if (moving) { delta.y = 0; for (let i = 0; i < p.length; i += 3) for (const k of [0, 2]) { const v = k ? delta.z : delta.x; p[i + k] += v; old[i + k] += v; } return; }
    }
    for (let i = 0; i < p.length; i += 3) {
      const damp = p[i + 1] < F + 0.007 ? 0.18 : 0.978;
      for (let k = i; k < i + 3; k++) { const x = p[k]; p[k] += T.MathUtils.clamp((x - old[k]) * (k == i + 1 ? 0.976 : damp), -0.083, 0.083); old[k] = x; }
      p[i + 1] -= 0.0035;
    }
    for (let it = 0; it < 9; it++) {
      for (let q = 0; q < e.length; q += 4) {
        const i = e[q], j = e[q + 1], x = p[i] - p[j], y = p[i + 1] - p[j + 1], z = p[i + 2] - p[j + 2], f = 0.5 * e[q + 3] * (1 - e[q + 2] / Math.sqrt(x * x + y * y + z * z + 1e-10));
        p[i] -= x * f; p[i + 1] -= y * f; p[i + 2] -= z * f; p[j] += x * f; p[j + 1] += y * f; p[j + 2] += z * f;
      }
      if (it % 3 == 2) collide();
      if (grab >= 0) {
        const lift = last.y - p[grab + 1];
        for (let j = 0; j < grip.length; j += 2) p[grip[j] + 1] += lift * grip[j + 1];
        p[grab] = last.x; p[grab + 1] = last.y; p[grab + 2] = last.z;
      }
      for (let k = 1; k < p.length; k += 3) if (p[k] < F) p[k] = F;
    }
  }

  new ResizeObserver(resize).observe(el);
  resize();
  orbit.addEventListener('change', () => { dirty = true; });
  update();

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let then = performance.now(), acc = 0;
  const frame = now => {
    if (!page.classList.contains('open')) { renderer.setAnimationLoop(null); return; }
    acc += Math.min(0.055, (now - then) * 0.001);
    then = now;
    let changed = false;
    while (acc >= 1 / 60) {
      if (grab >= 0 || awake > 0) { step(); changed = true; if (grab < 0) awake--; }
      acc -= 1 / 60;
    }
    if (changed) update();
    // torches flicker, so the room is drawn every frame while the page is open
    if (!still) {
      const t = now / 1000;
      for (const f of torches) {
        const k = 0.86 + 0.08 * Math.sin(t * 9.1 + f.seed) + 0.05 * Math.sin(t * 23.7 + f.seed * 2) + 0.03 * Math.sin(t * 41 + f.seed);
        f.light.intensity = 22 * k;
        f.flame.scale.set(0.46 + 0.05 * Math.sin(t * 13 + f.seed), 0.78 * k, 1);
        f.glow.material.opacity = 0.18 + 0.06 * k;
      }
      dirty = true;
    }
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    if (dirty) { dirty = false; renderer.render(scene, cam); }
  };
  const start = () => { then = performance.now(); renderer.setAnimationLoop(frame); };
  new MutationObserver(() => { if (page.classList.contains('open')) start(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  start();
}
