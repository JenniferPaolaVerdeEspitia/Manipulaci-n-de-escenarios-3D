import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb8d4f0);
scene.fog = new THREE.Fog(0xb8d4f0, 20, 65);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);
camera.position.set(0, 3.5, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// Luces
const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.35);
scene.add(hemi);

const dir = new THREE.DirectionalLight(0xffffff, 1.0);
dir.position.set(20, 25, 10);
scene.add(dir);

// Materiales voxel
const cubeGeo = new THREE.BoxGeometry(1, 1, 1);

const materials = {
  grass: new THREE.MeshLambertMaterial({ color: 0x7ccf2a }),
  dirt: new THREE.MeshLambertMaterial({ color: 0x8b6b3f }),
  wood: new THREE.MeshLambertMaterial({ color: 0x8b5a2b }),
  leaves: new THREE.MeshLambertMaterial({ color: 0x2f8f3a }),
  flowerYellow: new THREE.MeshLambertMaterial({ color: 0xffd400 }),
  flowerRed: new THREE.MeshLambertMaterial({ color: 0xff3b30 }),
  stem: new THREE.MeshLambertMaterial({ color: 0x3fa34d }),
  stone: new THREE.MeshLambertMaterial({ color: 0xbdbdbd })
};

function addCube(x, y, z, material) {
  const mesh = new THREE.Mesh(cubeGeo, material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

// Mundo
const WORLD_MIN_X = -18;
const WORLD_MAX_X = 18;
const WORLD_MIN_Z = -18;
const WORLD_MAX_Z = 18;

// Piso base
for (let x = WORLD_MIN_X; x <= WORLD_MAX_X; x++) {
  for (let z = WORLD_MIN_Z; z <= WORLD_MAX_Z; z++) {
    addCube(x, 0, z, materials.grass);
  }
}

// Elevaciones
for (let x = -14; x <= -8; x++) {
  for (let z = -10; z <= -5; z++) {
    addCube(x, 1, z, materials.dirt);
    addCube(x, 2, z, materials.grass);
  }
}

for (let x = 8; x <= 15; x++) {
  for (let z = 6; z <= 13; z++) {
    const h = Math.floor((x - 8) / 3) + 1;
    for (let y = 1; y <= h; y++) {
      addCube(x, y, z, y === h ? materials.grass : materials.dirt);
    }
  }
}

for (let x = -3; x <= 3; x++) {
  for (let z = 8; z <= 11; z++) {
    addCube(x, 1, z, materials.dirt);
    addCube(x, 2, z, materials.grass);
  }
}

// Árboles
function addTree(x, z) {
  for (let y = 1; y <= 4; y++) {
    addCube(x, y, z, materials.wood);
  }

  const leafPositions = [
    [x, 5, z],
    [x + 1, 5, z], [x - 1, 5, z], [x, 5, z + 1], [x, 5, z - 1],
    [x + 1, 4, z], [x - 1, 4, z], [x, 4, z + 1], [x, 4, z - 1],
    [x + 1, 5, z + 1], [x - 1, 5, z - 1], [x + 1, 5, z - 1], [x - 1, 5, z + 1],
    [x, 6, z]
  ];

  leafPositions.forEach(([lx, ly, lz]) => addCube(lx, ly, lz, materials.leaves));
}

addTree(-10, 4);
addTree(-6, -8);
addTree(7, -6);
addTree(12, 10);
addTree(0, -12);

// Flores
function addFlower(x, z, colorMat) {
  const stem = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.7, 0.15),
    materials.stem
  );
  stem.position.set(x, 0.85, z);
  scene.add(stem);

  const petal = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.25, 0.4),
    colorMat
  );
  petal.position.set(x, 1.25, z);
  scene.add(petal);
}

const flowers = [
  [-12, 8, materials.flowerYellow],
  [-11, 9, materials.flowerRed],
  [-2, -6, materials.flowerYellow],
  [3, -4, materials.flowerRed],
  [5, 5, materials.flowerYellow],
  [9, -10, materials.flowerRed],
  [14, 4, materials.flowerYellow],
  [-7, 12, materials.flowerRed],
  [0, 14, materials.flowerYellow]
];

flowers.forEach(([x, z, mat]) => addFlower(x, z, mat));

// Piedras decorativas
addCube(6, 1, 8, materials.stone);
addCube(7, 1, 8, materials.stone);
addCube(6, 2, 8, materials.stone);

addCube(-13, 1, -2, materials.stone);
addCube(-13, 2, -2, materials.stone);

// Controles
const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false
};

window.addEventListener("keydown", (e) => {
  if (e.key in keys) {
    keys[e.key] = true;
    e.preventDefault();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key in keys) {
    keys[e.key] = false;
    e.preventDefault();
  }
});

let yaw = 0;

const CAMERA_MIN_X = -16;
const CAMERA_MAX_X = 16;
const CAMERA_MIN_Z = -16;
const CAMERA_MAX_Z = 16;

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const moveSpeed = 8 * delta;
  const rotSpeed = 1.8 * delta;

  if (keys.ArrowLeft) yaw += rotSpeed;
  if (keys.ArrowRight) yaw -= rotSpeed;

  const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));

  if (keys.ArrowUp) {
    camera.position.x += forward.x * moveSpeed;
    camera.position.z += forward.z * moveSpeed;
  }

  if (keys.ArrowDown) {
    camera.position.x -= forward.x * moveSpeed;
    camera.position.z -= forward.z * moveSpeed;
  }

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, CAMERA_MIN_X, CAMERA_MAX_X);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, CAMERA_MIN_Z, CAMERA_MAX_Z);
  camera.position.y = 3.5;

  camera.lookAt(
    camera.position.x + Math.sin(yaw),
    camera.position.y - 0.8,
    camera.position.z + Math.cos(yaw)
  );

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});