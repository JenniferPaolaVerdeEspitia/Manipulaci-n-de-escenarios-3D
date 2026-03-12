import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020617);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(14, 10, 16);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ===== CONTROLES =====
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 8;
controls.maxDistance = 60;
controls.target.set(0, 0, 0);

// ===== LUCES =====
const ambient = new THREE.AmbientLight(0xffffff, 0.15);
scene.add(ambient);

const sunLight = new THREE.PointLight(0xffdd88, 2.8, 200);
sunLight.position.set(0, 0, 0);
sunLight.castShadow = true;
scene.add(sunLight);

// ===== ESTRELLAS =====
function createStars(count = 500, spread = 150) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];

  for (let i = 0; i < count; i++) {
    positions.push(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread
    );
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.2
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
}

createStars();

// ===== SOL =====
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(2.4, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xffc300,
    emissive: 0xff8c00,
    emissiveIntensity: 1.5
  })
);
sun.castShadow = true;
scene.add(sun);

// ===== ANILLOS DE ÓRBITA =====
function createOrbitRing(radius, color) {
  const points = [];
  for (let i = 0; i <= 128; i++) {
    const angle = (i / 128) * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      )
    );
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.45
  });

  const ring = new THREE.Line(geometry, material);
  scene.add(ring);
}

createOrbitRing(5, 0x60a5fa);
createOrbitRing(8, 0x22c55e);
createOrbitRing(11, 0xa855f7);
createOrbitRing(14, 0xf97316);

// ===== PLANETAS =====
const orbitGroup1 = new THREE.Group();
const orbitGroup2 = new THREE.Group();
const orbitGroup3 = new THREE.Group();
const orbitGroup4 = new THREE.Group();

scene.add(orbitGroup1, orbitGroup2, orbitGroup3, orbitGroup4);

function createPlanet(radius, color, x, group) {
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 28, 28),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.9,
      metalness: 0.05
    })
  );
  planet.position.x = x;
  planet.castShadow = true;
  group.add(planet);
  return planet;
}

const planet1 = createPlanet(0.7, 0x3b82f6, 5, orbitGroup1);
const planet2 = createPlanet(1.0, 0x22c55e, 8, orbitGroup2);
const planet3 = createPlanet(1.25, 0xa855f7, 11, orbitGroup3);
const planet4 = createPlanet(0.95, 0xf97316, 14, orbitGroup4);

// ===== LUNAS =====
const moonGroup = new THREE.Group();
planet3.add(moonGroup);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.28, 18, 18),
  new THREE.MeshStandardMaterial({ color: 0xd1d5db })
);
moon.position.x = 2;
moon.castShadow = true;
moonGroup.add(moon);

const moonGroup2 = new THREE.Group();
planet4.add(moonGroup2);

const moon2 = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 18, 18),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc })
);
moon2.position.x = 1.6;
moon2.castShadow = true;
moonGroup2.add(moon2);

// ===== ASTEROIDES DECORATIVOS =====
const asteroids = [];
for (let i = 0; i < 24; i++) {
  const asteroid = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.12 + Math.random() * 0.18),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 1
    })
  );

  const angle = Math.random() * Math.PI * 2;
  const radius = 17 + Math.random() * 5;

  asteroid.position.set(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 2,
    Math.sin(angle) * radius
  );

  asteroid.rotation.set(
    Math.random() * Math.PI,
    Math.random() * Math.PI,
    Math.random() * Math.PI
  );

  scene.add(asteroid);
  asteroids.push(asteroid);
}

// ===== RELOJ Y ANIMACIÓN =====
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  controls.update();

  // rotación del sol
  sun.rotation.y += 0.004;

  // órbitas
  orbitGroup1.rotation.y = t * 0.9;
  orbitGroup2.rotation.y = t * 0.55;
  orbitGroup3.rotation.y = t * 0.32;
  orbitGroup4.rotation.y = t * 0.22;

  // rotación propia de planetas
  planet1.rotation.y += 0.03;
  planet2.rotation.y += 0.018;
  planet3.rotation.y += 0.012;
  planet4.rotation.y += 0.016;

  // lunas
  moonGroup.rotation.y += 0.05;
  moonGroup2.rotation.y += 0.07;

  // asteroides
  asteroids.forEach((a, i) => {
    a.rotation.x += 0.004 + i * 0.00003;
    a.rotation.y += 0.003 + i * 0.00002;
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