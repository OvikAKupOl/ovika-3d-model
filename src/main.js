import './style.css';
import * as THREE from 'three';
import { createBuildingStages } from './building.js';

const canvas=document.querySelector('#model-canvas');
const stageNumber=document.querySelector('#stage-number');
const stageTitle=document.querySelector('#stage-title');
const stageDescription=document.querySelector('#stage-description');
const stageCounter=document.querySelector('#stage-counter');
const progressFill=document.querySelector('#progress-fill');
const scrollHint=document.querySelector('#scroll-hint');
const status=document.querySelector('#asset-status');

const stages=[
 {label:'АРХИТЕКТУРА',title:'Пространство, в котором всё продумано',description:'Открытая аксонометрия здания: помещения, мебель, оборудование и архитектурная основа.'},
 {label:'ВЕНТИЛЯЦИЯ',title:'Свежий воздух в каждом помещении',description:'Появляются магистральные воздуховоды, ответвления, решётки и вентиляционное оборудование.'},
 {label:'ОТОПЛЕНИЕ',title:'Комфортная температура в каждой зоне',description:'Добавляются стояки и распределительные контуры отопления.'},
 {label:'КОНДИЦИОНИРОВАНИЕ',title:'Точный климат под контролем',description:'Появляются линии холодоснабжения и внутренние климатические блоки.'},
 {label:'АВТОМАТИЗАЦИЯ',title:'Интеллектуальное управление зданием',description:'Добавляются шкафы управления, кабельные трассы и датчики.'},
 {label:'ГОТОВЫЙ ОБЪЕКТ',title:'Архитектура и инженерия — единое целое',description:'Финальная сборка здания с фасадом и всеми инженерными системами.'}
];

const scene=new THREE.Scene();
scene.background=new THREE.Color('#d9dedb');
scene.fog=new THREE.Fog('#d9dedb',45,100);
const camera=new THREE.PerspectiveCamera(32,1,.1,300);
camera.position.set(25,23,29);
camera.lookAt(0,5.8,0);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xffffff,0x89928d,2.4));
const key=new THREE.DirectionalLight(0xfff0d9,3.2);
key.position.set(16,28,18);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-18;key.shadow.camera.right=18;key.shadow.camera.top=18;key.shadow.camera.bottom=-18;key.shadow.camera.near=.5;key.shadow.camera.far=90;key.shadow.bias=-.00018;key.shadow.normalBias=.025;scene.add(key);
const fill=new THREE.DirectionalLight(0xd5e9f2,1.3);
fill.position.set(-18,14,-12);scene.add(fill);
// Layered interior illumination gives the open cutaway readable room depth.
for(const [x,y,z,color,intensity,distance] of [[-7,2.7,-4.2,0xffd7a5,18,12],[-5,2.6,2.8,0xffd7a5,14,10],[0,2.7,1.8,0xffe4c2,17,12],[4.8,2.7,-3.8,0xd3eaff,13,10],[5,1.8,5.2,0x8edfff,16,9],[7.5,2.5,3.8,0xffe1bc,12,9]]){const light=new THREE.PointLight(color,intensity,distance,2);light.position.set(x,y,z);scene.add(light);}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.MeshStandardMaterial({color:'#d9dedb',roughness:.98}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;scene.add(ground);

function resize(){
 const host=canvas.parentElement;
 camera.aspect=host.clientWidth/Math.max(host.clientHeight,1);
 camera.updateProjectionMatrix();
 renderer.setSize(host.clientWidth,host.clientHeight,false);
}
new ResizeObserver(resize).observe(canvas.parentElement);resize();

let building=null,active=-1;
function updateCopy(i){
 const s=stages[i];
 stageNumber.textContent=String(i+1).padStart(2,'0')+' / '+s.label;
 stageTitle.textContent=s.title;
 stageDescription.textContent=s.description;
 stageCounter.textContent=String(i+1).padStart(2,'0')+' — 06';
 progressFill.style.transform='scaleX('+((i+1)/6)+')';
 scrollHint.style.opacity=i===5?'0':'1';
}
function showStage(i){
 i=Math.max(0,Math.min(5,i));
 if(i===active)return;
 active=i;updateCopy(i);
 if(building)building.setStage(i);
 status.textContent='3D-СЦЕНА: '+stages[i].label;
}
function onScroll(){
 const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 const p=Math.min(.999,Math.max(0,window.scrollY/max));
 showStage(Math.floor(p*6));
}
window.addEventListener('scroll',onScroll,{passive:true});
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const delta=clock.getDelta();
 if(building)building.update(delta);
 renderer.render(scene,camera);
}
animate();

try{
 status.textContent='СБОРКА АРХИТЕКТУРНОЙ 3D-СЦЕНЫ';
 building=createBuildingStages(scene);
 const bounds=new THREE.Box3().setFromObject(building.root);
 const center=bounds.getCenter(new THREE.Vector3());
 camera.position.set(center.x+18,center.y+15,center.z+20);
 camera.lookAt(center.x,center.y+1.05,center.z);
 camera.near=.1;camera.far=300;camera.updateProjectionMatrix();
 showStage(0);
 onScroll();
 status.textContent='3D-МОДЕЛЬ ЗАГРУЖЕНА';
}catch(error){
 console.error(error);
 status.textContent='ОШИБКА 3D-СЦЕНЫ: '+String(error.message||error).slice(0,80);
 stageTitle.textContent='Не удалось построить 3D-модель';
 stageDescription.textContent='Проверьте поддержку WebGL в браузере.';
}
