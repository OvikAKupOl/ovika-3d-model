import './style.css';
import * as THREE from 'three';
import { createIfcBuilding } from './ifc-model.js';

const canvas=document.querySelector('#model-canvas');
const stageNumber=document.querySelector('#stage-number');
const stageTitle=document.querySelector('#stage-title');
const stageDescription=document.querySelector('#stage-description');
const stageCounter=document.querySelector('#stage-counter');
const progressFill=document.querySelector('#progress-fill');
const scrollHint=document.querySelector('#scroll-hint');
const status=document.querySelector('#asset-status');

const stages=[
 {label:'АРХИТЕКТУРА',title:'Пространство для жизни и бизнеса',description:'Архитектурная BIM-основа. На следующих этапах инженерные разделы будут выделены контрастными цветами.'},
 {label:'ВЕНТИЛЯЦИЯ',title:'Воздух, которым легко дышать',description:'Вентиляционные трассы и оборудование выделяются ярким бирюзовым цветом.'},
 {label:'ОТОПЛЕНИЕ',title:'Точный тепловой баланс',description:'Система отопления выделяется тёплым оранжевым цветом поверх архитектуры.'},
 {label:'ИНЖЕНЕРНЫЕ СЕТИ',title:'Инженерия внутри архитектуры',description:'Инженерные коммуникации выделяются синим цветом и совмещаются с остальными разделами.'},
 {label:'КОМПЛЕКСНАЯ СИСТЕМА',title:'Все разделы проекта вместе',description:'Архитектура и инженерные разделы собраны в единую координированную сцену.'},
 {label:'ГОТОВЫЙ ОБЪЕКТ',title:'Инженерия как единая система',description:'Финальный вид объекта с совмещёнными архитектурной и инженерными BIM-моделями.'}
];

const scene=new THREE.Scene();
scene.background=new THREE.Color('#10191c');
scene.fog=new THREE.Fog('#10191c',45,100);
const camera=new THREE.PerspectiveCamera(36,1,.1,300);
camera.position.set(20,15,25);
camera.lookAt(0,5.5,0);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xe4efec,0x263336,2.0));
const key=new THREE.DirectionalLight(0xffe6c8,3.0);
key.position.set(14,24,16);key.castShadow=true;key.shadow.mapSize.set(2048,2048);scene.add(key);
const fill=new THREE.DirectionalLight(0x82b9c9,1.8);
fill.position.set(-18,10,-12);scene.add(fill);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.MeshStandardMaterial({color:'#172326',roughness:.94}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);

function resize(){
 const host=canvas.parentElement;
 camera.aspect=host.clientWidth/Math.max(host.clientHeight,1);
 camera.updateProjectionMatrix();
 renderer.setSize(host.clientWidth,host.clientHeight,false);
}
new ResizeObserver(resize).observe(canvas.parentElement);resize();

let building=null,active=-1,stageRequest=0;
function updateCopy(i){
 const s=stages[i];
 stageNumber.textContent=String(i+1).padStart(2,'0')+' / '+s.label;
 stageTitle.textContent=s.title;
 stageDescription.textContent=s.description;
 stageCounter.textContent=String(i+1).padStart(2,'0')+' — 06';
 progressFill.style.transform='scaleX('+((i+1)/6)+')';
 scrollHint.style.opacity=i===5?'0':'1';
}
async function showStage(i){
 i=Math.max(0,Math.min(5,i));
 if(i===active)return;
 active=i;updateCopy(i);
 const request=++stageRequest;
 if(!building)return;
 try{
  status.textContent='ПОДКЛЮЧЕНИЕ BIM: '+stages[i].label;
  await building.setStage(i);
  if(request===stageRequest)status.textContent='BIM-СЦЕНА АКТИВНА';
 }catch(error){
  console.error(error);
  if(request===stageRequest)status.textContent='ОШИБКА ЗАГРУЗКИ BIM — '+String(error.message||error).slice(0,70);
 }
}
function onScroll(){
 const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 const p=Math.min(.999,Math.max(0,window.scrollY/max));
 void showStage(Math.floor(p*6));
}
window.addEventListener('scroll',onScroll,{passive:true});
function animate(){requestAnimationFrame(animate);renderer.render(scene,camera);}
animate();

(async()=>{
 try{
  status.textContent='ЗАГРУЗКА АРХИТЕКТУРНОЙ BIM-МОДЕЛИ';
  building=await createIfcBuilding(scene,(message)=>{status.textContent=message;});
  const bounds=building.getBounds();
  const center=bounds.center;
  const maxDim=Math.max(bounds.size.x,bounds.size.y,bounds.size.z);
  const distance=maxDim*1.08;
  camera.position.set(center.x+distance*.78,center.y+distance*.42,center.z+distance);
  const framingTarget=center.clone();
  framingTarget.x-=maxDim*.12;
  camera.lookAt(framingTarget);
  camera.fov=34;
  camera.near=Math.max(.1,maxDim/1000);
  camera.far=maxDim*20;
  camera.updateProjectionMatrix();
  status.textContent='АРХИТЕКТУРНАЯ BIM-МОДЕЛЬ ЗАГРУЖЕНА';
  await showStage(0);
  onScroll();
 }catch(error){
  console.error(error);
  status.textContent='НЕ УДАЛОСЬ ЗАГРУЗИТЬ BIM: '+String(error.message||error).slice(0,90);
  stageTitle.textContent='Не удалось загрузить исходную BIM-модель';
  stageDescription.textContent='Проверяется доступность IFC-файлов и совместимость геометрии. Старая модель сайта не затрагивалась.';
 }
})();
