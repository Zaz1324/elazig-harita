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
