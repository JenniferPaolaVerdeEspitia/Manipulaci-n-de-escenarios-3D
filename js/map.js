import * as THREE from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe7f2);
scene.fog = new THREE.Fog(0xdfe7f2, 35, 120);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(28, 30, 28);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// ===== CONTROLES =====
const controls = new MapControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.screenSpacePanning = false;
controls.minDistance = 12;
controls.maxDistance = 90;
controls.maxPolarAngle = Math.PI / 2.15;
controls.target.set(0, 0, 0);

// ===== LUCES =====
const ambient = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambient);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.05);
dirLight.position.set(25, 35, 15);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
scene.add(dirLight);

// ===== SUELO =====
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 90),
  new THREE.MeshStandardMaterial({
    color: 0xcfd8e3,
    roughness: 1
  })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ===== CALLES =====
const roadMaterial = new THREE.MeshStandardMaterial({
  color: 0x3d4552,
  roughness: 0.9
});

function createRoad(width, depth, x, z) {
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.05, depth),
    roadMaterial
  );
  road.position.set(x, 0.03, z);
  road.receiveShadow = true;
  scene.add(road);
}

createRoad(78, 8, 0, 0);
createRoad(8, 78, 0, 0);
createRoad(50, 6, 0, 18);
createRoad(6, 50, -18, 0);

// ===== LÍNEAS DE CALLE =====
function createLaneMarkingsHorizontal(z, startX, endX, step = 5) {
  for (let x = startX; x <= endX; x += step) {
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.06, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf8f3c7 })
    );
    mark.position.set(x, 0.06, z);
    scene.add(mark);
  }
}

function createLaneMarkingsVertical(x, startZ, endZ, step = 5) {
  for (let z = startZ; z <= endZ; z += step) {
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.06, 2),
      new THREE.MeshStandardMaterial({ color: 0xf8f3c7 })
    );
    mark.position.set(x, 0.06, z);
    scene.add(mark);
  }
}

createLaneMarkingsHorizontal(0, -35, 35);
createLaneMarkingsVertical(0, -35, 35);
createLaneMarkingsHorizontal(18, -22, 22);
createLaneMarkingsVertical(-18, -22, 22);

// ===== EDIFICIOS =====
const cityGroup = new THREE.Group();
scene.add(cityGroup);

const buildingColors = [
  0x5b7cfa,
  0x6c8cff,
  0x7c6cf2,
  0x4f46e5,
  0x64748b,
  0x475569,
  0x60a5fa,
  0x818cf8
];

function createBuilding(x, z, width, height, depth, color) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0.08
    })
  );

  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  cityGroup.add(building);
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

for (let i = 0; i < 65; i++) {
  let x = randomBetween(-32, 32);
  let z = randomBetween(-32, 32);

  // evitar que salgan sobre las calles principales
  if (Math.abs(x) < 6 || Math.abs(z) < 6 || (Math.abs(z - 18) < 4) || (Math.abs(x + 18) < 4)) {
    continue;
  }

  const w = randomBetween(2.8, 5.5);
  const d = randomBetween(2.8, 5.5);
  const h = randomBetween(4, 18);
  const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];

  createBuilding(x, z, w, h, d, color);
}

// ===== ÁRBOLES =====
const treeGroup = new THREE.Group();
scene.add(treeGroup);

function createTree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.45, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x7a5230 })
  );
  trunk.position.set(x, 1.1, z);
  trunk.castShadow = true;
  treeGroup.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0x3f9b4b })
  );
  leaves.position.set(x, 2.8, z);
  leaves.castShadow = true;
  treeGroup.add(leaves);
}

for (let i = -30; i <= 30; i += 6) {
  if (Math.abs(i) > 8) {
    createTree(i, 8);
    createTree(i, -8);
    createTree(8, i);
    createTree(-8, i);
  }
}

// ===== PLAZA CENTRAL =====
const plaza = new THREE.Mesh(
  new THREE.CircleGeometry(5, 40),
  new THREE.MeshStandardMaterial({
    color: 0xbfcad8,
    roughness: 1
  })
);
plaza.rotation.x = -Math.PI / 2;
plaza.position.y = 0.04;
scene.add(plaza);

const fountainBase = new THREE.Mesh(
  new THREE.CylinderGeometry(1.8, 2.2, 0.7, 24),
  new THREE.MeshStandardMaterial({ color: 0x9aa8b7 })
);
fountainBase.position.set(0, 0.35, 0);
fountainBase.castShadow = true;
fountainBase.receiveShadow = true;
scene.add(fountainBase);

const fountainCenter = new THREE.Mesh(
  new THREE.CylinderGeometry(0.5, 0.5, 2.3, 20),
  new THREE.MeshStandardMaterial({ color: 0x7b8794 })
);
fountainCenter.position.set(0, 1.5, 0);
fountainCenter.castShadow = true;
scene.add(fountainCenter);

const fountainTop = new THREE.Mesh(
  new THREE.SphereGeometry(0.55, 18, 18),
  new THREE.MeshStandardMaterial({ color: 0x99d8ff })
);
fountainTop.position.set(0, 2.8, 0);
fountainTop.castShadow = true;
scene.add(fountainTop);

// ===== GRID SUAVE =====
const grid = new THREE.GridHelper(90, 30, 0xaab7c4, 0xc7d0d8);
grid.position.y = 0.01;
scene.add(grid);

// ===== ANIMACIÓN =====
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();

// ===== RESIZE =====
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});