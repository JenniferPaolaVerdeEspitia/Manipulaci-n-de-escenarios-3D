import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.179.1/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.179.1/examples/jsm/controls/OrbitControls.js";
import { MapControls } from "https://cdn.jsdelivr.net/npm/three@0.179.1/examples/jsm/controls/MapControls.js";
import { PointerLockControls } from "https://cdn.jsdelivr.net/npm/three@0.179.1/examples/jsm/controls/PointerLockControls.js";

const demos = [];

/* =========================================================
   UTILIDADES BASE
========================================================= */
function createRenderer(container, alpha = false) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  return renderer;
}

function addResize(container, camera, renderer) {
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", onResize);
  onResize();
}

function makeStars(scene, count = 250, size = 0.06, spread = 80) {
  const geo = new THREE.BufferGeometry();
  const pos = [];

  for (let i = 0; i < count; i++) {
    pos.push(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread
    );
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));

  const mat = new THREE.PointsMaterial({
    size,
    color: 0xffffff
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return points;
}

function roundedBox(w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/* =========================================================
   DEMO 1 - MINECRAFT STYLE
========================================================= */
function initMinecraftDemo() {
  const container = document.getElementById("demo-minecraft");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 20, 70);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(12, 12, 12);

  const renderer = createRenderer(container);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 2, 0);
  controls.maxPolarAngle = Math.PI / 2.05;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.3);
  scene.add(hemi);

  const dir = new THREE.DirectionalLight(0xffffff, 1.1);
  dir.position.set(12, 20, 10);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  scene.add(dir);

  // Terreno voxel
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);

  function block(color, x, y, z) {
    const mat = new THREE.MeshStandardMaterial({ color });
    const mesh = new THREE.Mesh(blockGeo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  for (let x = -8; x <= 8; x++) {
    for (let z = -8; z <= 8; z++) {
      block(0x55aa55, x, 0, z);

      if ((x === -2 || x === -1 || x === 0 || x === 1) && (z >= -1 && z <= 2)) {
        block(0x4aa3ff, x, 0.02, z);
      }
    }
  }

  // Colina
  for (let x = 3; x <= 6; x++) {
    for (let z = 3; z <= 6; z++) {
      block(0x8b5a2b, x, 1, z);
      block(0x55aa55, x, 2, z);
    }
  }

  // Árboles voxel
  function tree(x, z) {
    for (let y = 1; y <= 3; y++) block(0x8b5a2b, x, y, z);

    const leaves = [
      [x, 4, z], [x + 1, 4, z], [x - 1, 4, z], [x, 4, z + 1], [x, 4, z - 1],
      [x, 5, z], [x + 1, 5, z], [x - 1, 5, z], [x, 5, z + 1], [x, 5, z - 1]
    ];

    leaves.forEach(([lx, ly, lz]) => block(0x2e8b57, lx, ly, lz));
  }

  tree(-5, -4);
  tree(6, -5);
  tree(-6, 5);

  // Sol decorativo
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffdd55 })
  );
  sun.position.set(-18, 18, -20);
  scene.add(sun);

  addResize(container, camera, renderer);

  demos.push({
    update() {
      controls.update();
      renderer.render(scene, camera);
    }
  });
}

/* =========================================================
   DEMO 2 - MAP CONTROLS
========================================================= */
function initMapDemo() {
  const container = document.getElementById("demo-map");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1320);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
  camera.position.set(18, 18, 18);

  const renderer = createRenderer(container);

  const controls = new MapControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.minDistance = 10;
  controls.maxDistance = 50;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.8));

  const light = new THREE.DirectionalLight(0xffffff, 1.3);
  light.position.set(12, 20, 8);
  light.castShadow = true;
  scene.add(light);

  // Piso tipo mapa
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0x18283b,
      metalness: 0.05,
      roughness: 0.92
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Calles
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2f3e56 });
  function road(w, h, x, z) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, h), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(x, 0.02, z);
    scene.add(r);
  }
  road(34, 3, 0, 0);
  road(3, 34, 0, 0);
  road(22, 2.4, 0, 8);
  road(2.4, 22, -8, 0);

  // Edificios
  const buildings = new THREE.Group();
  const colors = [0x60a5fa, 0xa78bfa, 0x34d399, 0xf59e0b, 0xf472b6];

  for (let i = 0; i < 34; i++) {
    const h = 1 + Math.random() * 7;
    const mesh = roundedBox(
      1.8 + Math.random() * 1.4,
      h,
      1.8 + Math.random() * 1.4,
      colors[i % colors.length]
    );

    let x = (Math.random() - 0.5) * 28;
    let z = (Math.random() - 0.5) * 28;

    if (Math.abs(x) < 3) x += x < 0 ? -3 : 3;
    if (Math.abs(z) < 3) z += z < 0 ? -3 : 3;

    mesh.position.set(x, h / 2, z);
    buildings.add(mesh);
  }
  scene.add(buildings);

  // Marcadores brillantes
  const markerGeo = new THREE.CylinderGeometry(0.15, 0.15, 2.2, 18);
  const markerMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x0077aa
  });

  const markers = [];
  [[6, 1.1, 6], [-10, 1.1, 7], [8, 1.1, -9], [-7, 1.1, -8]].forEach(p => {
    const m = new THREE.Mesh(markerGeo, markerMat);
    m.position.set(...p);
    m.castShadow = true;
    scene.add(m);
    markers.push(m);
  });

  // Grid helper
  const grid = new THREE.GridHelper(40, 40, 0x3b82f6, 0x233047);
  grid.position.y = 0.03;
  scene.add(grid);

  addResize(container, camera, renderer);

  demos.push({
    update(t) {
      controls.update();
      markers.forEach((m, i) => {
        m.position.y = 1.1 + Math.sin(t * 2 + i) * 0.15;
      });
      renderer.render(scene, camera);
    }
  });
}

/* =========================================================
   DEMO 3 - ORBIT CONTROLS
========================================================= */
function initOrbitDemo() {
  const container = document.getElementById("demo-orbit");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020617);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 300);
  camera.position.set(12, 8, 14);

  const renderer = createRenderer(container);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = false;
  controls.target.set(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambient);

  const sunLight = new THREE.PointLight(0xffdd88, 2.4, 120);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  makeStars(scene, 400, 0.05, 110);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffb703,
      emissive: 0xff8c00,
      emissiveIntensity: 1.2
    })
  );
  scene.add(sun);

  const orbitGroup1 = new THREE.Group();
  const orbitGroup2 = new THREE.Group();
  const orbitGroup3 = new THREE.Group();
  scene.add(orbitGroup1, orbitGroup2, orbitGroup3);

  const planet1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.8 })
  );
  planet1.position.x = 5;
  orbitGroup1.add(planet1);

  const planet2 = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 })
  );
  planet2.position.x = 8;
  orbitGroup2.add(planet2);

  const planet3 = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.85 })
  );
  planet3.position.x = 11;
  orbitGroup3.add(planet3);

  const moonGroup = new THREE.Group();
  planet3.add(moonGroup);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db })
  );
  moon.position.x = 2;
  moonGroup.add(moon);

  function orbitRing(radius, color) {
    const points = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 })
    );
    scene.add(line);
  }

  orbitRing(5, 0x3b82f6);
  orbitRing(8, 0x22c55e);
  orbitRing(11, 0xa855f7);

  addResize(container, camera, renderer);

  demos.push({
    update(t) {
      controls.update();

      sun.rotation.y += 0.004;

      orbitGroup1.rotation.y = t * 0.8;
      orbitGroup2.rotation.y = t * 0.45;
      orbitGroup3.rotation.y = t * 0.28;

      planet1.rotation.y += 0.02;
      planet2.rotation.y += 0.015;
      planet3.rotation.y += 0.01;
      moonGroup.rotation.y += 0.04;

      renderer.render(scene, camera);
    }
  });
}

/* =========================================================
   DEMO 4 - POINTER LOCK
========================================================= */
function initPointerLockDemo() {
  const container = document.getElementById("demo-pointerlock");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.Fog(0x05070f, 8, 40);

  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
  camera.position.set(0, 1.8, 8);

  const renderer = createRenderer(container);

  const controls = new PointerLockControls(camera, renderer.domElement);

  container.addEventListener("click", () => {
    controls.lock();
  });

  const move = {
    forward: false,
    backward: false,
    left: false,
    right: false
  };

  document.addEventListener("keydown", (e) => {
    switch (e.code) {
      case "KeyW": move.forward = true; break;
      case "KeyS": move.backward = true; break;
      case "KeyA": move.left = true; break;
      case "KeyD": move.right = true; break;
    }
  });

  document.addEventListener("keyup", (e) => {
    switch (e.code) {
      case "KeyW": move.forward = false; break;
      case "KeyS": move.backward = false; break;
      case "KeyA": move.left = false; break;
      case "KeyD": move.right = false; break;
    }
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  const light = new THREE.PointLight(0x66ccff, 1.5, 50);
  light.position.set(0, 6, 0);
  scene.add(light);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 46),
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.95,
      metalness: 0.05
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Paredes del corredor
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x0b1220,
    roughness: 0.8
  });

  function wall(x, y, z, w, h, d, color = null) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color: color || 0x1e293b,
        roughness: 0.8,
        metalness: 0.1
      })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  wall(-8, 2.5, 0, 0.5, 5, 46);
  wall(8, 2.5, 0, 0.5, 5, 46);
  wall(0, 5, 0, 16, 0.5, 46, 0x0f172a);

  for (let z = -20; z <= 20; z += 5) {
    wall(0, 1.5, z, 1.2, 3, 0.4, 0x7c3aed);
    wall(-7.4, 3.7, z, 0.3, 1.2, 1.6, 0x38bdf8);
    wall(7.4, 3.7, z, 0.3, 1.2, 1.6, 0x38bdf8);
  }

  // Objetos decorativos
  const crystals = [];
  for (let i = 0; i < 16; i++) {
    const geo = new THREE.ConeGeometry(0.35, 1.2 + Math.random() * 0.8, 6);
    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x00e5ff : 0xff00aa,
      emissive: i % 2 === 0 ? 0x005577 : 0x550033
    });
    const c = new THREE.Mesh(geo, mat);
    c.position.set((Math.random() > 0.5 ? -5.5 : 5.5), 0.7, -18 + Math.random() * 36);
    c.rotation.y = Math.random() * Math.PI;
    scene.add(c);
    crystals.push(c);
  }

  // Aviso en overlay
  const overlay = document.createElement("div");
  overlay.style.position = "absolute";
  overlay.style.inset = "0";
  overlay.style.display = "grid";
  overlay.style.placeItems = "center";
  overlay.style.background = "rgba(3,7,18,.18)";
  overlay.style.color = "#fff";
  overlay.style.fontWeight = "700";
  overlay.style.letterSpacing = "0.5px";
  overlay.style.textAlign = "center";
  overlay.style.pointerEvents = "none";
  overlay.innerHTML = `
    <div style="
      background: rgba(0,0,0,.38);
      border: 1px solid rgba(255,255,255,.1);
      border-radius: 18px;
      padding: 14px 18px;
      backdrop-filter: blur(10px);
      box-shadow: 0 10px 24px rgba(0,0,0,.35);
    ">
      Da clic para activar el modo FPS<br>
      <span style="font-weight:400;font-size:.9rem;color:#cbd5e1">Usa W A S D para moverte</span>
    </div>
  `;
  container.style.position = "relative";
  container.appendChild(overlay);

  controls.addEventListener("lock", () => {
    overlay.style.display = "none";
  });

  controls.addEventListener("unlock", () => {
    overlay.style.display = "grid";
  });

  addResize(container, camera, renderer);

  demos.push({
    update(t, delta) {
      if (controls.isLocked) {
        const speed = 6;

        if (move.forward) controls.moveForward(speed * delta);
        if (move.backward) controls.moveForward(-speed * delta);
        if (move.left) controls.moveRight(-speed * delta);
        if (move.right) controls.moveRight(speed * delta);

        const pos = camera.position;
        pos.x = THREE.MathUtils.clamp(pos.x, -7, 7);
        pos.z = THREE.MathUtils.clamp(pos.z, -22, 22);
        pos.y = 1.8;
      }

      crystals.forEach((c, i) => {
        c.rotation.y += 0.01;
        c.position.y = 0.9 + Math.sin(t * 2 + i) * 0.12;
      });

      renderer.render(scene, camera);
    }
  });
}

/* =========================================================
   INICIALIZACIÓN
========================================================= */
initMinecraftDemo();
initMapDemo();
initOrbitDemo();
initPointerLockDemo();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const t = clock.elapsedTime;

  for (const demo of demos) {
    demo.update(t, delta);
  }
}

animate();