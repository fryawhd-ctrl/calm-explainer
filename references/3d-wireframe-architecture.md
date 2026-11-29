# 3D Wireframe Architecture (`9:16` Three.js + HyperFrames)

Use **Full 3D scenes** for physical objects, artifacts, machinery, geography, or spatial reveals, alternating cleanly between beats with **Full 2D scenes** (`visual-motion-system.md` for abstract rules, timelines, ratios, or cause-and-effect flows). **Never mix 2D and 3D hero subjects in the same frame.**

---

## 1. Translucent Dark-Glass + Glowing Edge-Wireframe Style

Render 3D hero objects with a semi-transparent dark-glass interior and glowing `EdgesGeometry` / `LineSegments` contours—never solid opaque plastic meshes:

```html
<script src="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.min.js"></script>
```

```js
function createWireframeGlassMesh(geometry, edgeColor = 0x7dd3fc, theme = "dark") {
  const group = new THREE.Group();

  // Translucent dark-glass (or frosted-alabaster) interior fill
  const fillMat = new THREE.MeshPhysicalMaterial({
    color: theme === "light" ? 0xeef2ff : 0x090f1d,
    emissive: theme === "light" ? 0x1e3a8a : 0x0b1a33,
    emissiveIntensity: theme === "light" ? 0.12 : 0.35,
    transparent: true,
    opacity: theme === "light" ? 0.36 : 0.28,
    roughness: 0.25,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(geometry, fillMat));

  // Crisp glowing rim wireframe
  const edges = new THREE.EdgesGeometry(geometry, 18);
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.92,
  });
  group.add(new THREE.LineSegments(edges, lineMat));

  // Soft outer aura shell (subtle emissive halo without heavy bloom NaN risk)
  const auraMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.24,
  });
  const aura = new THREE.LineSegments(edges, auraMat);
  aura.scale.setScalar(1.015);
  group.add(aura);

  return group;
}
```

---

## 2. Single-Source-of-Truth Grid & Contact Math

**Never hardcode arbitrary `(x, z)` positions** on floors, maps, or grids. Derive all coordinates dynamically from a shared `GRID` config and snap every object flush with the surface via `THREE.Box3`:

```js
const GRID = { cols: 5, rows: 5, cellSize: 1.4, surfaceY: 0 };

function cellCenter(col, row) {
  const totalW = GRID.cols * GRID.cellSize;
  const totalD = GRID.rows * GRID.cellSize;
  return {
    x: -totalW / 2 + (col + 0.5) * GRID.cellSize,
    z: -totalD / 2 + (row + 0.5) * GRID.cellSize,
  };
}

function placeOnGrid(mesh, col, row, surfaceY = GRID.surfaceY) {
  const { x, z } = cellCenter(col, row);
  mesh.position.set(x, 0, z);
  mesh.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(mesh);
  mesh.position.y += surfaceY - box.min.y;
}
```

---

## 3. Uncropped `9:16` Safe-Zone Camera Framing

Calculate perspective camera distance directly from the hero group's **bounding sphere** and the narrow `9:16` horizontal FOV (`aspect = 1080 / 1920 = 0.5625`) so rotating/tilted objects never clip past left, right, top, or bottom edges and remain clear of top headers (`>= 14%`) and `72%` captions:

```js
function frameHeroSafe9x16(camera, heroGroup, fovDeg = 38) {
  camera.fov = fovDeg;
  camera.aspect = 1080 / 1920;
  camera.updateProjectionMatrix();

  heroGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(heroGroup);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const R = Math.max(0.25, sphere.radius);

  const halfVfov = THREE.MathUtils.degToRad(fovDeg / 2);
  const halfHfov = Math.atan(Math.tan(halfVfov) * camera.aspect);

  // Margin factor 1.55 keeps full rotated bounding sphere inside 35-65% width & safe vertical band
  const dist = (R / Math.sin(halfHfov)) * 1.55;
  camera.position.set(0, sphere.center.y + R * 0.48, dist);
  // Look slightly below center so hero sits cleanly in y: 380..1140 (above 72% captions)
  camera.lookAt(sphere.center.x, sphere.center.y - R * 0.14, sphere.center.z);
}
```

---

## 4. Deterministic Seek & Slow Damped Orbital Drift

Never use `requestAnimationFrame` or `Math.random()`. Drive `renderAt(t)` deterministically via a registered GSAP timeline (`window.__timelines[id] = tl`) using smooth, zero-bounce easing (`power2.out` / `power3.inOut`) for slow orbital drift and structural reveals:

```js
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(1080, 1920, false);
renderer.setPixelRatio(1);

const drift = { yaw: -0.35, tilt: 0.18, scale: 0.96, opacity: 0 };
const tl = gsap.timeline({ paused: true });

tl.fromTo(drift, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1.0, duration: 0.85, ease: "power2.out" }, 0);
tl.fromTo(drift, { yaw: -0.35 }, { yaw: 0.45, duration: beatDur, ease: "power3.inOut" }, 0);
tl.to(drift, { opacity: 0, scale: 0.97, duration: 0.55, ease: "power2.inOut" }, beatDur - 0.55);

tl.eventCallback("onUpdate", () => {
  heroGroup.rotation.set(drift.tilt, drift.yaw, 0);
  heroGroup.scale.setScalar(drift.scale);
  renderer.render(scene, camera);
});

window.__timelines = window.__timelines || {};
window.__timelines[compId] = tl;
tl.seek(0);
```
*(Ensure Frame 0 already renders the initial hero silhouette cleanly—never blank.)*
