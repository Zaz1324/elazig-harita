import * as THREE from 'three';

const KM_PER_UNIT = 1.07;
const EXAG = 2.2;
const SKY = new THREE.Color('#c9c2b6');

const mercY = lat => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

export async function createMap(canvas, { mobile, onProgress, focus }) {
  const [meta, heightBuf] = await Promise.all([
    fetch('assets/terrain/meta.json').then(r => r.json()),
    fetch('assets/terrain/height.bin').then(r => r.arrayBuffer()),
  ]);
  const heights = new Uint16Array(heightBuf);
  const W = (meta.east - meta.west) * 111.32 * Math.cos(((meta.north + meta.south) / 2) * Math.PI / 180) / KM_PER_UNIT;
  const D = (meta.north - meta.south) * 110.57 / KM_PER_UNIT;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY, 150, 400);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500);

  // terrain
  const toUV = (lon, lat) => [
    (lon - meta.west) / (meta.east - meta.west),
    (mercY(meta.north) - mercY(lat)) / (mercY(meta.north) - mercY(meta.south)),
  ];
  const hAt = (u, v) => {
    const x = Math.min(meta.width - 1.001, Math.max(0, u * (meta.width - 1)));
    const y = Math.min(meta.height - 1.001, Math.max(0, v * (meta.height - 1)));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const g = (i, j) => heights[(y0 + j) * meta.width + x0 + i];
    const m = g(0, 0) * (1 - fx) * (1 - fy) + g(1, 0) * fx * (1 - fy) + g(0, 1) * (1 - fx) * fy + g(1, 1) * fx * fy;
    return ((m - meta.minH) / 1000 / KM_PER_UNIT) * EXAG;
  };
  const geoToWorld = (lon, lat, lift = 0) => {
    const [u, v] = toUV(lon, lat);
    return new THREE.Vector3((u - 0.5) * W, hAt(u, v) + lift, (v - 0.5) * D);
  };

  // phones get a coarser mesh
  const step = mobile ? 3 : 2;
  const geo = new THREE.PlaneGeometry(W, D, Math.floor((meta.width - 1) / step), Math.floor((meta.height - 1) / step));
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) pos.setY(i, hAt(uv.getX(i), 1 - uv.getY(i)));
  geo.computeVertexNormals();

  const tex = await new THREE.TextureLoader().loadAsync(mobile ? 'assets/terrain/sat-sm.jpg' : 'assets/terrain/sat.jpg');
  onProgress?.(0.8);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const mat = new THREE.MeshLambertMaterial({ map: tex });
  mat.onBeforeCompile = s => {
    s.uniforms.edgeColor = { value: SKY };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 edgeColor;')
      .replace('#include <fog_fragment>', `#include <fog_fragment>
        float e = min(min(vMapUv.x, 1.0 - vMapUv.x), min(vMapUv.y, 1.0 - vMapUv.y));
        gl_FragColor.rgb = mix(edgeColor, gl_FragColor.rgb, smoothstep(0.0, 0.05, e));`);
  };
  scene.add(new THREE.Mesh(geo, mat));

  scene.add(new THREE.HemisphereLight('#f4e9d8', '#4a3a2c', 1.5));
  const sun = new THREE.DirectionalLight('#ffd9a8', 2.4);
  sun.position.set(-60, 28, 20); // low western sun, long relief shadows
  scene.add(sun);

  // clouds
  const cloudTex = new THREE.CanvasTexture(makeCloudCanvas());
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  const cloudGroup = new THREE.Group();
  scene.add(cloudGroup);
  const rnd = mulberry(7);
  const addCloud = (x, y, z, s, o) => {
    const m = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: o, fog: true, rotation: rnd() * Math.PI * 2 });
    const sp = new THREE.Sprite(m);
    sp.position.set(x, y, z);
    sp.scale.set(s, s * 0.62, 1);
    sp.userData.base = o;
    sp.userData.speed = 0.12 + rnd() * 0.18;
    cloudGroup.add(sp);
    return sp;
  };

  // camera rig
  const rig = {
    target: new THREE.Vector3(),
    az: 0, // radians, 0 = camera south of target looking north
    tilt: 0.95, // radians from horizontal
    dist: 70,
    dragAz: 0,
  };
  // frame the places: focus = { lon, lat, spanKm }
  const overview = { target: geoToWorld(focus.lon, focus.lat), dist: 80 };
  overview.target.y = 0;
  const span = focus.spanKm / KM_PER_UNIT;
  rig.target.copy(overview.target);

  let flight = null, drag = null, closeView = false;
  let pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let started = performance.now();

  function rigPosition(out, r = rig, t = 0) {
    const az = r.az + r.dragAz + Math.sin(t * 0.00006) * 0.07 + pointer.sx * 0.04;
    const tilt = r.tilt + pointer.sy * 0.02;
    out.set(
      r.target.x + Math.sin(az) * Math.cos(tilt) * r.dist,
      r.target.y + Math.sin(tilt) * r.dist,
      r.target.z + Math.cos(az) * Math.cos(tilt) * r.dist,
    );
    return out;
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the region in frame on tall screens
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // portrait screens look east, so the long east-west spread runs up the screen
    const portrait = camera.aspect < 0.9;
    rig.az = portrait ? -Math.PI / 2 : 0;
    rig.tilt = portrait ? 1.08 : 0.95;
    overview.dist = portrait
      ? Math.max(span * 0.5 / (tv * camera.aspect) * 0.8, span * 0.5 / tv)
      : Math.max(span / 2 / (tv * camera.aspect), span * 0.42 / tv);
    scene.fog.near = overview.dist * 1.6;
    scene.fog.far = overview.dist * 5;
    if (!flight && !closeView) rig.dist = overview.dist;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // input: drag to turn, wheel / pinch to zoom

  const pinch = new Map();
  canvas.addEventListener('pointerdown', e => {
    pinch.set(e.pointerId, e);
    drag = { x: e.clientX, az: rig.dragAz, d: rig.dist, pd: null };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (!drag || flight || closeView) return;
    pinch.set(e.pointerId, e);
    if (pinch.size === 2) {
      const [a, b] = [...pinch.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      drag.pd ??= d;
      rig.dist = clamp(drag.d * drag.pd / d, overview.dist * 0.55, overview.dist * 1.25);
    } else {
      rig.dragAz = clamp(drag.az - (e.clientX - drag.x) * 0.004, -0.7, 0.7);
    }
  });
  const end = e => { pinch.delete(e.pointerId); if (!pinch.size) drag = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => {
    if (flight || closeView) return;
    e.preventDefault();
    rig.dist = clamp(rig.dist * (1 + e.deltaY * 0.0008), overview.dist * 0.55, overview.dist * 1.25);
  }, { passive: false });

  // flight
  const tmp = new THREE.Vector3();
  function flyTo(lon, lat, { duration = 2600, onCloud, reverse = false } = {}) {
    return new Promise(resolve => {
      const p = geoToWorld(lon, lat);
      const from = { pos: camera.position.clone(), look: rig.target.clone() };
      // close shot: low and slightly south of the place
      const close = { pos: p.clone().add(new THREE.Vector3(0, 7, 10)), look: p.clone() };
      // a dense bank of cloud the camera passes through on the way down
      const bank = [];
      if (!reverse) {
        for (let i = 0; i < (mobile ? 7 : 12); i++) {
          const f = 0.45 + rnd() * 0.35;
          const q = from.pos.clone().lerp(close.pos, f);
          q.y = 7 + rnd() * 6;
          bank.push(addCloud(q.x + (rnd() - 0.5) * 6, q.y, q.z + (rnd() - 0.5) * 6, 14 + rnd() * 10, 0.0));
        }
      }
      const a = reverse ? close : from;
      const b = reverse ? { pos: rigPosition(new THREE.Vector3(), { ...rig, target: overview.target, dist: overview.dist, dragAz: 0 }), look: overview.target.clone() } : close;
      if (reverse) { rig.dragAz = 0; rig.dist = overview.dist; }
      const ctrl = a.pos.clone().lerp(b.pos, 0.5);
      ctrl.y = Math.max(a.pos.y, b.pos.y) * 0.9 + 4;
      const t0 = performance.now();
      flight = now => {
        const k = clamp((now - t0) / duration, 0, 1);
        const e = reverse ? easeOutExpo(k) : easeInOutCubic(k);
        quad(a.pos, ctrl, b.pos, e, camera.position);
        tmp.copy(a.look).lerp(b.look, reverse ? e : easeOutExpo(k));
        camera.lookAt(tmp);
        for (const c of bank) c.material.opacity = Math.sin(Math.PI * clamp((e - 0.25) / 0.6, 0, 1));
        onCloud?.(k);
        if (k >= 1) {
          flight = null;
          for (const c of bank) { cloudGroup.remove(c); c.material.dispose(); }
          closeView = !reverse;
          if (reverse) rig.target.copy(overview.target);
          else rig.target.copy(b.look);
          resolve();
        }
      };
    });
  }

  function jumpTo(lon, lat) {
    const p = geoToWorld(lon, lat);
    camera.position.copy(p).add(new THREE.Vector3(0, 7, 10));
    camera.lookAt(p);
    rig.target.copy(p);
    closeView = true;
  }

  // render loop, paused while a page covers the map
  let paused = false, raf = 0, orbit = false, lastT = 0;
  const UP = new THREE.Vector3(0, 1, 0);
  const projected = new THREE.Vector3();
  let onFrame = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (paused) return;
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    if (flight) flight(now);
    else if (!closeView) { rigPosition(camera.position, rig, now - started); camera.lookAt(rig.target); }
    else if (orbit) {
      // slow turn around the place while its model is shown
      const a = Math.min(50, now - (lastT || now)) * 0.00004;
      camera.position.sub(rig.target).applyAxisAngle(UP, a).add(rig.target);
      camera.lookAt(rig.target);
    }
    lastT = now;
    for (const c of cloudGroup.children) {
      c.position.x += c.userData.speed * 0.016;
      if (c.position.x > W * 0.65) c.position.x = -W * 0.65;
    }
    onFrame?.();
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  function project(lon, lat, lift, out) {
    projected.copy(geoToWorld(lon, lat, lift)).project(camera);
    out.x = (projected.x * 0.5 + 0.5) * canvas.clientWidth;
    out.y = (-projected.y * 0.5 + 0.5) * canvas.clientHeight;
    out.visible = projected.z < 1;
    return out;
  }

  return {
    flyTo,
    flyOut: (lon, lat, opts) => { if (!closeView) jumpTo(lon, lat); return flyTo(lon, lat, { ...opts, reverse: true }); },
    jumpTo,
    project,
    set onFrame(f) { onFrame = f; },
    pause(v) { paused = v; },
    // the terrain is only a blurred backdrop behind model views
    lowRes(v) { renderer.setPixelRatio(v ? Math.min(dpr, 0.6) : dpr); resize(); },
    orbit(v) { orbit = v; },
    get busy() { return !!flight; },
    get closeView() { return closeView; },
    resetView() { closeView = false; rig.target.copy(overview.target); },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}

function makeCloudCanvas() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  const r = mulberry(3);
  for (let i = 0; i < 46; i++) {
    const x = 128 + (r() - 0.5) * 150, y = 84 + (r() - 0.5) * 50, s = 22 + r() * 42;
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, 'rgba(255,252,246,0.22)');
    grd.addColorStop(1, 'rgba(255,252,246,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 160);
  }
  return c;
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutExpo = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
function quad(a, c, b, t, out) {
  const u = 1 - t;
  out.set(
    u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    u * u * a.y + 2 * u * t * c.y + t * t * b.y,
    u * u * a.z + 2 * u * t * c.z + t * t * b.z,
  );
  return out;
}
