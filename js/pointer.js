import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070f);
scene.fog = new THREE.Fog(0x05070f, 10, 55);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 1.8, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ===== CONTROLES =====
const controls = new PointerLockControls(camera, renderer.domElement);
const overlay = document.getElementById("info");

document.body.addEventListener("click", () => {
  controls.lock();
});

controls.addEventListener("lock", () => {
  overlay.style.display = "none";
});

controls.addEventListener("unlock", () => {
  overlay.style.display = "grid";
});

// ===== MOVIMIENTO =====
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

// ===== LUCES =====
const ambient = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambient);

const light = new THREE.PointLight(0x66ccff, 1.6, 70);
light.position.set(0, 8, 0);
light.castShadow = true;
scene.add(light);

const light2 = new THREE.PointLight(0xff33aa, 1.0, 50);
light2.position.set(0, 6, -16);
scene.add(light2);

// ===== PISO =====
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 72),
  new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.95,
    metalness: 0.04
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// ===== PAREDES =====
function addWall(x, y, z, w, h, d, color = 0x1e293b) {
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.82,
      metalness: 0.08
    })
  );
  wall.position.set(x, y, z);
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
  return wall;
}

// corredor exterior
addWall(-12, 2.5, 0, 0.5, 5, 72);
addWall(12, 2.5, 0, 0.5, 5, 72);
addWall(0, 5, 0, 24, 0.5, 72, 0x0f172a);

// divisiones internas / mini laberinto
const obstacles = [];
obstacles.push(addWall(0, 1.5, 10, 7, 3, 0.7, 0x7c3aed));
obstacles.push(addWall(-5, 1.5, 2, 0.7, 3, 8, 0x38bdf8));
obstacles.push(addWall(5, 1.5, -6, 0.7, 3, 10, 0x38bdf8));
obstacles.push(addWall(0, 1.5, -14, 8, 3, 0.7, 0x7c3aed));
obstacles.push(addWall(-6, 1.5, -22, 0.7, 3, 8, 0x22c55e));
obstacles.push(addWall(6, 1.5, -28, 0.7, 3, 8, 0x22c55e));

// columnas luminosas
const columns = [];
for (let z = -30; z <= 30; z += 8) {
  const col1 = addWall(-9.8, 2, z, 0.6, 4, 0.6, 0x0ea5e9);
  const col2 = addWall(9.8, 2, z, 0.6, 4, 0.6, 0x0ea5e9);
  columns.push(col1, col2);
}

// cristales decorativos
const crystals = [];
for (let i = 0; i < 18; i++) {
  const crystal = new THREE.Mesh(
    new THREE.ConeGeometry(0.35, 1.3 + Math.random() * 0.7, 6),
    new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x00e5ff : 0xff00aa,
      emissive: i % 2 === 0 ? 0x004455 : 0x440022,
      roughness: 0.25,
      metalness: 0.35
    })
  );

  crystal.position.set(
    Math.random() > 0.5 ? -7.5 : 7.5,
    0.8,
    -30 + Math.random() * 60
  );
  crystal.rotation.y = Math.random() * Math.PI;
  crystal.castShadow = true;
  scene.add(crystal);
  crystals.push(crystal);
}

// meta / portal
const portal = new THREE.Mesh(
  new THREE.TorusGeometry(1.8, 0.22, 18, 40),
  new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x1d4ed8,
    emissiveIntensity: 1.1
  })
);
portal.position.set(0, 2.2, -33);
portal.castShadow = true;
scene.add(portal);

const portalCore = new THREE.Mesh(
  new THREE.CircleGeometry(1.3, 32),
  new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  })
);
portalCore.position.set(0, 2.2, -32.85);
scene.add(portalCore);

// ===== COLISIÓN SIMPLE =====
const playerRadius = 0.65;
const worldBounds = {
  minX: -11.2,
  maxX: 11.2,
  minZ: -34,
  maxZ: 34
};

function collidesWithObstacle(x, z) {
  for (const obj of obstacles) {
    const halfW = obj.geometry.parameters.width / 2 + playerRadius;
    const halfD = obj.geometry.parameters.depth / 2 + playerRadius;

    if (
      x > obj.position.x - halfW &&
      x < obj.position.x + halfW &&
      z > obj.position.z - halfD &&
      z < obj.position.z + halfD
    ) {
      return true;
    }
  }
  return false;
}

// ===== ANIMACIÓN =====
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const speed = 6.4;

  if (controls.isLocked) {
    const oldX = camera.position.x;
    const oldZ = camera.position.z;

    if (move.forward) controls.moveForward(speed * delta);
    if (move.backward) controls.moveForward(-speed * delta);
    if (move.left) controls.moveRight(-speed * delta);
    if (move.right) controls.moveRight(speed * delta);

    camera.position.y = 1.8;

    // límites del escenario
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, worldBounds.minX, worldBounds.maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, worldBounds.minZ, worldBounds.maxZ);

    // si choca con obstáculo, regresa
    if (collidesWithObstacle(camera.position.x, camera.position.z)) {
      camera.position.x = oldX;
      camera.position.z = oldZ;
    }
  }

  // animaciones decorativas
  portal.rotation.z += 0.01;
  portalCore.material.opacity = 0.7 + Math.sin(clock.elapsedTime * 3) * 0.15;

  crystals.forEach((c, i) => {
    c.rotation.y += 0.015;
    c.position.y = 0.85 + Math.sin(clock.elapsedTime * 2 + i) * 0.12;
  });

  columns.forEach((col, i) => {
    col.material.emissive = new THREE.Color(i % 2 === 0 ? 0x003355 : 0x002244);
  });

  renderer.render(scene, camera);
}

animate();

// ===== RESIZE =====
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});