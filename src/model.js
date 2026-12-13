import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function mountModel(canvas, src, page) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.01, 100);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#8a7a66', 2.2));
  const key = new THREE.DirectionalLight('#fff3e0', 2.4);
  key.position.set(2, 3, 2);
  scene.add(key);

  const gltf = await new GLTFLoader().loadAsync(src);
  const obj = gltf.scene;
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3()).length();
  obj.position.sub(box.getCenter(new THREE.Vector3()));
  const pivot = new THREE.Group();
  pivot.add(obj);
  pivot.rotation.set(0.35, 0, Math.PI / 2);
  scene.add(pivot);
  camera.position.set(0, 0, size * 1.5);

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  renderer.setAnimationLoop(now => {
    if (!page.classList.contains('open')) { last = now; return; }
    if (!still) pivot.rotation.y += (now - last) * 0.0004;
    last = now;
    renderer.render(scene, camera);
  });
}
