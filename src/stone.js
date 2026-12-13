// Local stand-in for the Sketchfab viewer in assets/mermer/visne.html.
// It exposes the small part of the Sketchfab API that page uses (camera look-at, auto spin), so its own drag code keeps working.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const figure = document.querySelector('figure');
const status = document.querySelector('#statusText');
document.querySelector('#frame')?.remove();

const canvas = document.createElement('canvas');
canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
figure.append(canvas);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.35;

// z is up, as in Sketchfab, so the page's orbit maths stays valid
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
camera.up.set(0, 0, 1);
const target = new THREE.Vector3(0, 0, 0);
camera.position.set(3.4, -3.4, 1.5);
camera.lookAt(target);

// one light that rides with the camera, like the original setup
const key = new THREE.DirectionalLight('#fffaf5', 2.6);
scene.add(key);

// faceted rock: displaced icosahedron, flat shaded, box-projected UVs
function rockGeometry() {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const base = new THREE.IcosahedronGeometry(1, 2);
  const pos = base.attributes.position;
  const moved = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    if (!moved.has(key)) moved.set(key, 0.82 + rand() * 0.3);
    const k = moved.get(key);
    pos.setXYZ(i, pos.getX(i) * k * 1.15, pos.getY(i) * k * 0.95, pos.getZ(i) * k * 0.78);
  }
  const g = base;
  g.computeVertexNormals();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(c, b).cross(a.clone().sub(b)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let j = 0; j < 3; j++) {
      const v = [a, b, c][j];
      const [u, w] = ax > ay && ax > az ? [v.y, v.z] : ay > az ? [v.x, v.z] : [v.x, v.y];
      uv[(i + j) * 2] = u * 0.42 + 0.5;
      uv[(i + j) * 2 + 1] = w * 0.42 + 0.5;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

const material = new THREE.MeshStandardMaterial({ roughness: 0.57, metalness: 0, flatShading: true });
const stone = new THREE.Group();
scene.add(stone);

async function loadStone() {
  // a stone.glb next to the page replaces the generated rock
  try {
    const gltf = await new GLTFLoader().loadAsync(new URL('stone.glb', location.href).href);
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3()).length();
    root.position.sub(box.getCenter(new THREE.Vector3()));
    root.traverse(o => { if (o.isMesh) o.material = material; });
    const wrap = new THREE.Group();
    wrap.add(root);
    wrap.scale.setScalar(2.4 / size);
    stone.add(wrap);
  } catch {
    stone.add(new THREE.Mesh(rockGeometry(), material));
  }
}

let spin = 0.08, dirty = true;
const fit = () => {
  const w = figure.clientWidth, h = figure.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  dirty = true;
};
new ResizeObserver(fit).observe(figure);
fit();

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (document.hidden) return;
  if (spin && !still) {
    const r = camera.position.clone().sub(target);
    r.applyAxisAngle(new THREE.Vector3(0, 0, 1), spin * 3 * dt);
    camera.position.copy(target).add(r);
    camera.lookAt(target);
    dirty = true;
  }
  if (!dirty) return;
  key.position.copy(camera.position);
  key.target.position.copy(target);
  key.target.updateMatrixWorld();
  renderer.render(scene, camera);
  dirty = false;
});

// the subset of the Sketchfab viewer API that the page calls
const api = {
  getCameraLookAt(cb) { cb(null, { position: camera.position.toArray(), target: target.toArray() }); },
  setCameraLookAt(p, t) { camera.position.fromArray(p); target.fromArray(t); camera.lookAt(target); dirty = true; },
  setAutoSpin(v) { spin = v; },
};

(async () => {
  try {
    const [src] = await Promise.all([window.marbleTexture, loadStone()]);
    const tex = await new THREE.TextureLoader().loadAsync(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    material.map = tex;
    material.needsUpdate = true;
    dirty = true;
    viewer = api; // eslint-disable-line no-undef -- declared by the page's own script
    status.textContent = '';
  } catch (e) {
    status.textContent = 'Yüklenemedi · Sayfayı yenileyin';
    console.error(e);
  }
})();
