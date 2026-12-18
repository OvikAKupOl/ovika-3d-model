import './style.css';
import * as THREE from 'three';
import { createBuildingStages } from './building.js';

const canvas = document.querySelector('#model-canvas');
const stageNumber = document.querySelector('#stage-number');
const stageTitle = document.querySelector('#stage-title');
const stageDescription = document.querySelector('#stage-description');
const stageCounter = document.querySelector('#stage-counter');
const progressFill = document.querySelector('#progress-fill');
const scrollHint = document.querySelector('#scroll-hint');
const status = document.querySelector('#asset-status');

const stages = [
  { label:'АРХИТЕКТУРА', title:'Пространство для жизни и бизнеса', description:'Три уровня многофункционального комплекса. Открытая архитектура позволяет рассмотреть назначение помещений и их наполнение.' },
  { label:'ВЕНТИЛЯЦИЯ', title:'Воздух, которым легко дышать', description:'Магистральные воздуховоды, ответвления и распределение воздуха по зонам здания.' },
  { label:'ОТОПЛЕНИЕ', title:'Точный тепловой баланс', description:'Тепловые стояки и распределительные контуры интегрированы в конструкцию комплекса.' },
  { label:'КОНДИЦИОНИРОВАНИЕ', title:'Комфорт в каждом помещении', description:'Контуры охлаждения и внутренние блоки работают совместно с вентиляцией.' },
  { label:'АВТОМАТИЗАЦИЯ', title:'Все системы работают согласованно', description:'Шкафы управления, датчики и кабельные трассы объединяют инженерное оборудование.' },
  { label:'ГОТОВЫЙ ОБЪЕКТ', title:'Инженерия как единая система', description:'Финальный архитектурный образ здания с собранным фасадом и интегрированными инженерными системами.' }
];

const scene = new THREE.Scene();
scene.background = new THREE.Color('#10191c');
scene.fog = new THREE.Fog('#10191c', 35, 75);
const camera = new THREE.PerspectiveCamera(32, 1, .1, 150);
camera.position.set(20, 15, 25);
camera.lookAt(0, 5.6, 0);

const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

scene.add(new THREE.HemisphereLight(0xe4efec,0x263336,2.1));
const key = new THREE.DirectionalLight(0xffe6c8,3.0);
key.position.set(14,24,16); key.castShadow=true; key.shadow.mapSize.set(2048,2048);
key.shadow.camera.left=-22; key.shadow.camera.right=22; key.shadow.camera.top=22; key.shadow.camera.bottom=-22;
scene.add(key);
const fill = new THREE.DirectionalLight(0x82b9c9,1.8);
fill.position.set(-18,10,-12); scene.add(fill);
const rim = new THREE.PointLight(0xe49a60,65,35);
rim.position.set(0,14,9); scene.add(rim);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#172326',roughness:.94}));
ground.rotation.x=-Math.PI/2; ground.position.y=-.48; ground.receiveShadow=true; scene.add(ground);

const building = createBuildingStages(scene);
status.textContent = 'КОНЦЕПТУАЛЬНАЯ 3D-СЦЕНА';

function resize(){
  const host=canvas.parentElement;
  camera.aspect=host.clientWidth/Math.max(host.clientHeight,1);
  camera.updateProjectionMatrix();
  renderer.setSize(host.clientWidth,host.clientHeight,false);
}
new ResizeObserver(resize).observe(canvas.parentElement);
resize();

let active=-1;
function showStage(i){
  i=Math.max(0,Math.min(stages.length-1,i));
  if(i===active)return;
  active=i;
  building.setStage(i);
  const s=stages[i];
  stageNumber.textContent=String(i+1).padStart(2,'0')+' / '+s.label;
  stageTitle.textContent=s.title;
  stageDescription.textContent=s.description;
  stageCounter.textContent=String(i+1).padStart(2,'0')+' — 06';
  progressFill.style.transform='scaleX('+((i+1)/6)+')';
  scrollHint.style.opacity=i===5?'0':'1';
}
function onScroll(){
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  const p=Math.min(.999,Math.max(0,window.scrollY/max));
  showStage(Math.floor(p*6));
}
window.addEventListener('scroll',onScroll,{passive:true});
showStage(0);

function animate(){
  requestAnimationFrame(animate);
  renderer.render(scene,camera);
}
animate();
