import * as THREE from 'three';
import { IfcAPI } from 'web-ifc';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';

const IFC_VERSION = '0.0.77';
const IFC_WASM = `https://cdn.jsdelivr.net/npm/web-ifc@${IFC_VERSION}/`;
const SOURCE = 'https://raw.githubusercontent.com/RWTH-E3D/DigitalHub/master/Version_2/';
const files = {
  architecture: 'DigitalHub_FM-ARC_v2.ifc',
  ventilation: 'DigitalHub_FM-LFT_v2.ifc',
  heating: 'DigitalHub_FM-HZG_v2.ifc',
  sanitary: 'DigitalHub_FM-SAN_v2.ifc'
};

function geometryFromIfc(api, modelID, placed) {
  const raw = api.GetGeometry(modelID, placed.geometryExpressID);
  const vertices = api.GetVertexArray(raw.GetVertexData(), raw.GetVertexDataSize());
  const indices = api.GetIndexArray(raw.GetIndexData(), raw.GetIndexDataSize());
  const count = vertices.length / 6;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  for (let i=0;i<count;i++) {
    const s=i*6,d=i*3;
    positions[d]=vertices[s]; positions[d+1]=vertices[s+1]; positions[d+2]=vertices[s+2];
    normals[d]=vertices[s+3]; normals[d+1]=vertices[s+4]; normals[d+2]=vertices[s+5];
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(normals,3));
  geo.setIndex(new THREE.BufferAttribute(indices,1));
  geo.applyMatrix4(new THREE.Matrix4().fromArray(placed.flatTransformation));
  raw.delete();
  return geo;
}

function readIfcModel(api, modelID, discipline) {
  const buckets = new Map();
  api.StreamAllMeshes(modelID, flat => {
    const items=flat.geometries;
    for(let i=0;i<items.size();i++){
      const placed=items.get(i), c=placed.color;
      const key=[c.x,c.y,c.z,c.w].map(v=>Number(v).toFixed(3)).join(':');
      if(!buckets.has(key)) buckets.set(key,{color:new THREE.Color(c.x,c.y,c.z),opacity:c.w,geometries:[]});
      buckets.get(key).geometries.push(geometryFromIfc(api,modelID,placed));
    }
  });
  const group=new THREE.Group();
  for(const entry of buckets.values()){
    const valid=entry.geometries.filter(g=>g.attributes.position?.count);
    if(!valid.length) continue;
    const merged=BufferGeometryUtils.mergeGeometries(valid,false);
    if(!merged) continue;
    merged.computeBoundingSphere();
    const layerColors = {
      ventilation: 0x35c9e8,
      heating: 0xff9a4a,
      sanitary: 0x568bff
    };
    const layerColor = layerColors[discipline];
    const material=new THREE.MeshStandardMaterial({
      color: layerColor ?? entry.color,
      emissive: layerColor ?? 0x000000,
      emissiveIntensity: layerColor ? 0.24 : 0,
      roughness: discipline === 'architecture' ? .72 : .48,
      metalness: discipline === 'architecture' ? .08 : .22,
      side:THREE.DoubleSide,
      transparent: discipline === 'architecture' && entry.opacity < .98,
      opacity: discipline === 'architecture' ? entry.opacity : 1,
      depthWrite: discipline !== 'architecture' || entry.opacity >= .98
    });
    const mesh=new THREE.Mesh(merged,material);
    mesh.castShadow=true; mesh.receiveShadow=true; group.add(mesh);
  }
  return group;
}

export async function createIfcBuilding(scene, onStatus=()=>{}) {
  const api=new IfcAPI();
  api.SetWasmPath(IFC_WASM);
  await api.Init();
  const root=new THREE.Group();
  const disciplines={architecture:null,ventilation:null,heating:null,sanitary:null};
  scene.add(root);
  let transform=null;

  async function load(key) {
    if(disciplines[key]) return disciplines[key];
    const file=files[key];
    onStatus('ЗАГРУЗКА BIM: '+key.toUpperCase());
    const response=await fetch(SOURCE+file,{mode:'cors',cache:'force-cache'});
    if(!response.ok) throw new Error('IFC '+file+': HTTP '+response.status);
    const bytes=new Uint8Array(await response.arrayBuffer());
    const modelID=await api.OpenModel(bytes,{COORDINATE_TO_ORIGIN:false});
    const group=readIfcModel(api,modelID,key);
    api.CloseModel(modelID);
    if(key==='architecture'){
      const bounds=new THREE.Box3().setFromObject(group);
      const size=bounds.getSize(new THREE.Vector3());
      const center=bounds.getCenter(new THREE.Vector3());
      const maxDim=Math.max(size.x,size.y,size.z);
      const scale=18/Math.max(maxDim,.001);
      transform={scale,center,minY:bounds.min.y};
      root.scale.setScalar(scale);
      root.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    }
    root.add(group);
    disciplines[key]=group;
    onStatus('BIM ЗАГРУЖЕН: '+key.toUpperCase());
    return group;
  }

  await load('architecture');
  return {
    root,
    async setStage(index){
      const need=[];
      if(index>=1) need.push('ventilation');
      if(index>=2) need.push('heating');
      if(index>=3) need.push('sanitary');
      for(const key of need) await load(key);
      disciplines.architecture.visible=true;
      if(disciplines.ventilation) disciplines.ventilation.visible=index>=1;
      if(disciplines.heating) disciplines.heating.visible=index>=2;
      if(disciplines.sanitary) disciplines.sanitary.visible=index>=3;
    },
    getBounds(){
      const b=new THREE.Box3().setFromObject(root);
      return {center:b.getCenter(new THREE.Vector3()),size:b.getSize(new THREE.Vector3())};
    }
  };
}
