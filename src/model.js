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

// Çini bowl with its baked pour animation, standing on a table painted in the backdrop.
// anchor() returns the tabletop centre and width in screen pixels.
export async function mountBowl(canvas, src, page, anchor, { fill = 0.62 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  camera.position.set(0, 3, 10);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#7a5a3a', 1.8));
  const key = new THREE.DirectionalLight('#ffe2b8', 2.4);
  key.position.set(-4, 9, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#dbeaff', 1.1);
  rim.position.set(2, 4, -5);
  scene.add(rim);

  const gltf = await new GLTFLoader().loadAsync(src);
  const root = gltf.scene;
  root.traverse(o => { if (o.isMesh && o.name.startsWith('Cube')) o.visible = false; }); // studio floor
  const bowl = root.getObjectByName('Kase');
  const bowlBox = new THREE.Box3().setFromObject(bowl);
  const bowlWidth = bowlBox.max.x - bowlBox.min.x;
  scene.add(root);

  // soft contact shadow under the bowl
  const sc = document.createElement('canvas');
  sc.width = sc.height = 128;
  const g = sc.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(20,14,9,0.55)');
  grd.addColorStop(1, 'rgba(20,14,9,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const mixer = new THREE.AnimationMixer(root);
  const clip = gltf.animations[0];
  const action = mixer.clipAction(clip);
  action.setLoop(THREE.LoopOnce);
  action.clampWhenFinished = true;
  action.play();

  const P = new THREE.Vector3();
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
    const perPx = 2 * camera.position.distanceTo(P) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / h;
    const k = a.w * perPx * fill / bowlWidth;
    root.scale.setScalar(k);
    root.position.copy(P);
    shadow.position.set(P.x, P.y + 0.002, P.z);
    shadow.scale.setScalar(bowlWidth * k * 1.25);
  };

  // pour once, then the full bowl turns slowly
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const render = () => renderer.render(scene, camera);
  let t = 0, last = 0;
  const frame = now => {
    if (!page.classList.contains('open')) { renderer.setAnimationLoop(null); return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    mixer.setTime(Math.max(0, Math.min(clip.duration - 0.001, t)));
    // ease the turn in after the last almond lands
    const spin = Math.min(1, Math.max(0, (t - clip.duration) / 1.5));
    root.rotation.y += dt * 0.35 * spin * spin;
    render();
  };
  const pour = () => {
    fit();
    if (still) { mixer.setTime(clip.duration - 0.001); render(); return; }
    t = -0.8; // start once the page has faded in
    last = performance.now();
    renderer.setAnimationLoop(frame);
  };

  new ResizeObserver(() => { fit(); render(); }).observe(canvas);
  // pour again each time the page opens
  new MutationObserver(() => { if (page.classList.contains('open')) pour(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  if (page.classList.contains('open')) pour();
  else { fit(); mixer.setTime(clip.duration - 0.001); render(); }
}
