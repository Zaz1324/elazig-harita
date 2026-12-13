import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function mountModel(canvas, src, page, { tilt = [0.3, 0, 0] } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 1000);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#6a5a48', 2.2));
  const key = new THREE.DirectionalLight('#fff1dc', 2.6);
  key.position.set(-2, 3, 2); // same low western light as the map
  scene.add(key);
  const rim = new THREE.DirectionalLight('#cfe0ff', 1.2);
  rim.position.set(2, 1, -3);
  scene.add(rim);

  const gltf = await new GLTFLoader().loadAsync(src);
  const obj = gltf.scene;
  const box = new THREE.Box3().setFromObject(obj);
  const radius = box.getSize(new THREE.Vector3()).length() / 2;
  obj.position.sub(box.getCenter(new THREE.Vector3()));
  const spin = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.add(obj);
  pivot.rotation.set(...tilt);
  spin.add(pivot);
  scene.add(spin);

  const fit = () => {
    const vf = THREE.MathUtils.degToRad(camera.fov / 2);
    const d = radius / Math.sin(Math.min(vf, Math.atan(Math.tan(vf) * camera.aspect)));
    camera.position.set(0, radius * 0.15, d * 1.05);
    camera.lookAt(0, 0, 0);
  };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fit();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // drag to turn, then it eases back to its slow spin
  let drag = null, vel = 0.0004;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: spin.rotation.y }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag) spin.rotation.y = drag.r + (e.clientX - drag.x) * 0.01; });
  const end = () => { drag = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  renderer.setAnimationLoop(now => {
    if (!page.classList.contains('open')) { last = now; return; }
    if (!still && !drag) spin.rotation.y += (now - last) * vel;
    last = now;
    renderer.render(scene, camera);
  });
}

// Sugared almonds pour from above the screen and pile up on a table painted in the backdrop.
// anchor() returns the tabletop centre and width in screen pixels.
export async function mountPour(canvas, src, page, anchor, { count = 70 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3, 10);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#7a5a3a', 2.4));
  const key = new THREE.DirectionalLight('#ffe2b8', 2.2);
  key.position.set(-3, 5, 4);
  scene.add(key);

  // one almond mesh, merged into a single geometry for instancing
  const gltf = await new GLTFLoader().loadAsync(src);
  let geo = null, mat = null;
  gltf.scene.traverse(o => { if (o.isMesh && !geo) { geo = o.geometry.clone(); mat = o.material; } });
  geo.center();
  geo.computeBoundingSphere();
  const unit = 1 / geo.boundingSphere.radius;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);

  const P = new THREE.Vector3();
  let R = 1, size = 0.1;
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const a = anchor();
    ray.setFromCamera(new THREE.Vector2(a.x / w * 2 - 1, -(a.y / h) * 2 + 1), camera);
    ray.ray.intersectPlane(plane, P);
    // world units per pixel at the table's depth
    const d = camera.position.distanceTo(P);
    const perPx = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / h;
    R = a.w * perPx * 0.32;
    size = R * 0.13;
  };

  const rnd = Math.random;
  const bits = [];
  const reset = instant => {
    bits.length = 0;
    for (let i = 0; i < count; i++) {
      const r = R * Math.sqrt(rnd()), t = rnd() * Math.PI * 2;
      const x = Math.cos(t) * r, z = Math.sin(t) * r * 0.8;
      // the pile is a low dome, higher in the middle
      const rest = size * 0.45 + (1 - r / R) * R * 0.32 * (i / count);
      bits.push({
        x, z, rest,
        y: instant ? rest : 6 + rnd() * 2,
        vy: 0,
        delay: instant ? 0 : i * 0.035 + rnd() * 0.05,
        rot: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6),
        spin: new THREE.Vector3((rnd() - 0.5) * 8, (rnd() - 0.5) * 8, (rnd() - 0.5) * 8),
        done: instant,
      });
    }
  };

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
  const write = () => {
    s.setScalar(size * unit);
    bits.forEach((b, i) => {
      q.setFromEuler(b.rot);
      v.set(P.x + b.x, P.y + b.y, P.z + b.z);
      mesh.setMatrixAt(i, m.compose(v, q, s));
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = 0, last = 0, running = false;
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    let moving = 0;
    for (const b of bits) {
      if (b.done || t < b.delay) { if (!b.done) moving++; continue; }
      moving++;
      b.vy -= 22 * dt;
      b.y += b.vy * dt;
      b.rot.x += b.spin.x * dt; b.rot.y += b.spin.y * dt; b.rot.z += b.spin.z * dt;
      if (b.y <= b.rest) {
        b.y = b.rest;
        if (Math.abs(b.vy) > 1.2) { b.vy *= -0.22; b.spin.multiplyScalar(0.4); }
        else { b.vy = 0; b.done = true; }
      }
    }
    write();
    renderer.render(scene, camera);
    if (!moving) { running = false; renderer.setAnimationLoop(null); }
  };
  const pour = () => {
    fit();
    reset(still);
    write();
    renderer.render(scene, camera);
    if (still) return;
    t0 = last = performance.now();
    running = true;
    renderer.setAnimationLoop(step);
  };

  new ResizeObserver(() => { fit(); write(); renderer.render(scene, camera); }).observe(canvas);
  // pour again each time the page opens
  new MutationObserver(() => { if (page.classList.contains('open')) pour(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  if (page.classList.contains('open')) pour();
  else { fit(); reset(true); write(); }
  return { pour, get running() { return running; } };
}
