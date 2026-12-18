import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('#model-canvas');
const status = document.querySelector('#asset-status');
const stageNumber = document.querySelector('#stage-number');
const stageTitle = document.querySelector('#stage-title');
const stageDescription = document.querySelector('#stage-description');
const stageCounter = document.querySelector('#stage-counter');
const progressFill = document.querySelector('#progress-fill');
const scrollHint = document.querySelector('#scroll-hint');

const stages = [
  { id: 'architecture', label: 'АРХИТЕКТУРА', title: 'Пространство для жизни и бизнеса', description: 'Архитектура многофункционального комплекса — основа инженерного проекта.', file: '/models/stages/01-architecture.glb' },
  { id: 'ventilation', label: 'ВЕНТИЛЯЦИЯ', title: 'Воздух, которым легко дышать', description: 'Воздуховоды, вентиляционные установки и распределение воздуха по помещениям.', file: '/models/stages/02-ventilation.glb' },
  { id: 'heating', label: 'ОТОПЛЕНИЕ', title: 'Точный тепловой баланс', description: 'Тепловые магистрали и оборудование формируют комфортный микроклимат.', file: '/models/stages/03-heating.glb' },
  { id: 'cooling', label: 'КОНДИЦИОНИРОВАНИЕ', title: 'Комфорт в каждом помещении', description: 'Система охлаждения интегрируется в архитектуру и другие инженерные сети.', file: '/models/stages/04-cooling.glb' },
  { id: 'automation', label: 'АВТОМАТИЗАЦИЯ', title: 'Все системы работают согласованно', description: 'Автоматика объединяет инженерное оборудование в единую управляемую систему.', file: '/models/stages/05-automation.glb' },
  { id: 'complete', label: 'ГОТОВЫЙ ОБЪЕКТ', title: 'Инженерия, которую не видно. Комфорт, который ощущается.', description: 'Завершённый объект — архитектура и инженерные системы как единое целое.', file: '/models/stages/06-complete.glb' }
];

const scene = new THREE.Scene();
scene.background = new THREE.Color('#10191c');
scene.fog = new THREE.Fog('#10191c', 24, 58);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 180);
camera.position.set(13, 10, 19);
camera.lookAt(0, 3.2, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

scene.add(new THREE.HemisphereLight(0xdce9e8, 0x243033, 2.0));
const key = new THREE.DirectionalLight(0xfff1dc, 3.2);
key.position.set(10, 18, 12);
key.castShadow = true;
scene.add(key);
const rim = new THREE.DirectionalLight(0x75b9c8, 1.7);
rim.position.set(-12, 8, -10);
scene.add(rim);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: '#182427', roughness: 0.92, metalness: 0.05 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
ground.receiveShadow = true;
scene.add(ground);

const modelRoot = new THREE.Group();
scene.add(modelRoot);
const loader = new GLTFLoader();
const loaded = new Map();
let activeIndex = 0;
let targetProgress = 0;

function resize() {
  const { clientWidth, clientHeight } = canvas.parentElement;
  camera.aspect = clientWidth / Math.max(clientHeight, 1);
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight, false);
}
new ResizeObserver(resize).observe(canvas.parentElement);
resize();

function showStage(index) {
  activeIndex = Math.max(0, Math.min(stages.length - 1, index));
  const stage = stages[activeIndex];
  stageNumber.textContent = String(activeIndex + 1).padStart(2, '0') + ' / ' + stage.label;
  stageTitle.textContent = stage.title;
  stageDescription.textContent = stage.description;
  stageCounter.textContent = String(activeIndex + 1).padStart(2, '0') + ' — 06';
  progressFill.style.transform = `scaleX(${(activeIndex + 1) / stages.length})`;
  scrollHint.style.opacity = activeIndex === stages.length - 1 ? '0' : '1';
  for (const [key, object] of loaded) object.visible = key === stage.id;
  if (!loaded.has(stage.id)) loadStage(stage);
}

function loadStage(stage) {
  if (loaded.has(stage.id)) return;
  status.textContent = 'ЗАГРУЗКА: ' + stage.label;
  loader.load(
    stage.file,
    (gltf) => {
      const object = gltf.scene;
      object.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
          if (node.material) {
            node.material.side = THREE.DoubleSide;
            node.material.needsUpdate = true;
          }
        }
      });
      const bounds = new THREE.Box3().setFromObject(object);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) object.scale.setScalar(14 / maxDim);
      object.position.sub(center.multiplyScalar(object.scale.x));
      modelRoot.add(object);
      loaded.set(stage.id, object);
      showStage(activeIndex);
      status.textContent = 'ЭТАП ЗАГРУЖЕН';
    },
    undefined,
    () => {
      status.textContent = 'НЕТ ФАЙЛА СЦЕНЫ: ' + stage.file;
    }
  );
}

function updateFromScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = window.scrollY / maxScroll;
  const next = Math.min(stages.length - 1, Math.floor(p * stages.length));
  if (next !== activeIndex) showStage(next);
}
window.addEventListener('scroll', updateFromScroll, { passive: true });

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
showStage(0);
animate();
