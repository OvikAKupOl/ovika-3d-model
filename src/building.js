import * as THREE from 'three';
const mat=(color,roughness=.72,metalness=.04,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,roughness,metalness,transparent,opacity,side:THREE.DoubleSide});
const M={slab:mat('#d7d9d3'),wall:mat('#eeeae1'),partition:mat('#e2e0d8'),glass:mat('#9dbec3',.18,.25,true,.32),steel:mat('#68777a',.32,.68),wood:mat('#a87950',.52),oak:mat('#c99e70',.58),tile:mat('#bfc4bd',.82),white:mat('#f3f0e8',.42),black:mat('#20292c',.3),orange:mat('#d88b51',.4),blue:mat('#438eaa',.32),green:mat('#648779',.7),red:mat('#a9584b',.62),duct:mat('#b9c9c8',.3,.55),duct2:mat('#819a9d',.32,.5),hot:mat('#d36a49',.32,.48),cold:mat('#4b9fc2',.3,.45),cable:mat('#d8ad55',.38,.42),water:mat('#58b4cb',.2,.25,true,.86)};
function box(p,x,y,z,w,h,d,m,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o;}
function cyl(p,x,y,z,r,h,m,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
function beam(p,a,b,r,m,n=10){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),n),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o;}
function label(p,x,y,z,t){const c=document.createElement('canvas');c.width=512;c.height=112;const q=c.getContext('2d');q.fillStyle='rgba(25,39,39,.84)';q.fillRect(0,0,512,112);q.fillStyle='#fff';q.font='600 40px Arial';q.textAlign='center';q.fillText(t,256,72);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.64),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));o.position.set(x,y,z);p.add(o);}
function table(p,x,z){cyl(p,x,.86,z,.55,.09,M.oak,24);cyl(p,x,.47,z,.07,.72,M.steel);for(let i=0;i<4;i++){const a=i*Math.PI/2,xx=x+Math.cos(a)*.88,zz=z+Math.sin(a)*.88;box(p,xx,.58,zz,.48,.12,.48,M.wood);box(p,xx,.96,zz,.48,.58,.09,M.wood);}}
function sofa(p,x,z,color=M.green){box(p,x,.5,z,1.8,.52,.78,color);box(p,x,.94,z-.3,1.8,.55,.16,color);for(const dx of [-.68,.68])box(p,x+dx,.9,z,.42,.48,.68,color);}
function plant(p,x,z){cyl(p,x,.32,z,.28,.45,M.oak);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;beam(p,[x,.52,z],[x+Math.cos(a)*.32,1.2+(i%3)*.12,z+Math.sin(a)*.32],.07,M.green,7);}}
function desk(p,x,z){box(p,x,.82,z,.95,.09,.58,M.oak);for(const dx of [-.4,.4])box(p,x+dx,.42,z,.055,.78,.055,M.steel);box(p,x,1.18,z-.17,.48,.38,.06,M.black);box(p,x,1.18,z-.13,.4,.29,.012,M.blue,false);box(p,x,.44,z+.72,.52,.08,.52,M.black);cyl(p,x,.22,z+.72,.045,.4,M.steel);}
function ductRun(p,pts,w=.42,h=.32,m=M.duct){for(let i=0;i<pts.length-1;i++){const a=new THREE.Vector3(...pts[i]),b=new THREE.Vector3(...pts[i+1]),v=b.clone().sub(a);const o=new THREE.Mesh(new THREE.BoxGeometry(w,v.length(),h),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);}}
export function createBuildingStages(scene){
 const root=new THREE.Group();scene.add(root);
 const architecture=new THREE.Group(),ventilation=new THREE.Group(),heating=new THREE.Group(),cooling=new THREE.Group(),automation=new THREE.Group(),facade=new THREE.Group();root.add(architecture,ventilation,heating,cooling,automation,facade);
 // One-storey commercial complex, open cutaway axonometric view.
 box(architecture,0,-.12,0,20,.24,14,M.slab);box(architecture,0,-.005,0,19.5,.035,13.5,M.tile,false);
 box(architecture,0,1.65,-6.85,19.7,3.3,.22,M.wall);box(architecture,-9.85,1.65,0,.22,3.3,13.8,M.wall);box(architecture,9.85,1.65,-1.5,.22,3.3,10.7,M.wall);
 // Interior room divisions with open doorways.
 for(const x of [-3.1,2.0,6.1])box(architecture,x,1.55,-3.3,.13,3.1,6.9,M.partition);
 box(architecture,-6.45,1.55,.15,6.7,3.1,.13,M.partition);box(architecture,-.55,1.55,.15,7.0,3.1,.13,M.partition);box(architecture,4.05,1.55,3.15,3.95,3.1,.13,M.partition);
 for(const x of [-3.1,2,6.1]){box(architecture,x,1.35,-3.3,.06,2.7,5.8,M.glass);box(architecture,x,1.35,2.7,.06,2.7,.8,M.glass);}
 // Restaurant, dining furniture, banquette and service counter.
 for(const [x,z] of [[-7.8,-4.8],[-5.5,-4.8],[-7.8,-2.5],[-5.5,-2.5]])table(architecture,x,z);
 sofa(architecture,-4.6,-5.7);box(architecture,-7.4,.55,-6.1,3.5,1.05,.55,M.wood);for(let i=0;i<4;i++)box(architecture,-8.7+i*.82,1.13,-6.1,.58,.08,.38,M.white);plant(architecture,-8.9,-1);plant(architecture,-3.8,-5.7);
 // Children's activity zone.
 box(architecture,-6.4,.32,2.2,4.7,.55,2.8,M.orange);box(architecture,-6.4,.72,2.2,3.3,.3,1.7,M.blue);cyl(architecture,-7.6,1.15,2.2,.55,.5,M.green,24);cyl(architecture,-5.3,1.15,2.2,.55,.5,M.red,24);box(architecture,-6.4,1.55,2.2,1.3,.18,1.2,M.orange);
 // Bowling lanes and pins.
 for(let lane=0;lane<3;lane++){const x=-1.9+lane*1.25;box(architecture,x,.12,-4.3,1,.07,4.1,M.oak);box(architecture,x,.2,-6.25,.94,.08,.16,M.white);for(let k=0;k<6;k++)cyl(architecture,x-.3+(k%3)*.3,.38,-6+Math.floor(k/3)*.28,.055,.22,M.white,12);box(architecture,x,.48,-2.2,1,.48,.35,M.black);}
 // Billiards tables.
 for(const x of [3,5]){box(architecture,x,.85,-4.4,1.65,.14,2.7,M.green);for(const dx of [-.7,.7])for(const dz of [-1.2,1.2])cyl(architecture,x+dx,.43,-4.4+dz,.055,.8,M.wood);}
 // Computer club and arcade cabinets.
 for(let i=0;i<3;i++){desk(architecture,3+i*1.05,1.05);desk(architecture,3+i*1.05,2.55);}
 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.9,1,.58,1.45,.55,M.black);box(architecture,x,1.02,.7,.42,.52,.035,i%2?M.blue:M.orange,false);cyl(architecture,x,.22,1.35,.1,.07,M.red);}
 // Fitness equipment and indoor pool.
 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.15,4.3,.65,.1,.42,M.black);beam(architecture,[x,.2,4.3],[x,1,4.3],.045,M.steel);cyl(architecture,x-.25,.98,4.3,.17,.1,M.steel);cyl(architecture,x+.25,.98,4.3,.17,.1,M.steel);}
 box(architecture,4.95,.16,5.45,3.4,.22,1.8,M.white);box(architecture,4.95,.29,5.45,3.05,.06,1.45,M.water,false);for(let i=0;i<4;i++)box(architecture,3.45+i*.18,.36,5.45,.12,.05,1.35,M.white);
 sofa(architecture,-1.2,.95);sofa(architecture,-1.2,2.75,M.orange);plant(architecture,-2.65,2.8);
 for(const x of [-8,-5,-2,1,4,7])box(architecture,x,1.55,-6.69,.06,2.8,.08,M.steel);
 for(const x of [-8,-4,0,4,8]){box(architecture,x,3.12,0,.07,.12,12.8,M.steel);for(const z of [-5,0,5])cyl(architecture,x,2.92,z,.12,.06,M.white,16);}
 label(architecture,-6.4,2.5,6.55,'ДЕТСКАЯ ЗОНА');label(architecture,-6.2,2.5,-6.55,'РЕСТОРАН');label(architecture,-.2,2.5,-6.55,'БОУЛИНГ');label(architecture,4.2,2.5,-6.55,'БИЛЬЯРД');label(architecture,5,2.5,6.55,'БАССЕЙН / ФИТНЕС');label(architecture,5,2.5,2.8,'КИБЕРКЛУБ');
 // Ventilation trunks, branches, terminals and air handling unit.
 ductRun(ventilation,[[-8,2.75,-1],[-4,2.75,-1],[0,2.75,-1],[4,2.75,-1],[8,2.75,-1]],.62,.42,M.duct);
 for(const [x,z] of [[-7,-5.4],[-4,4.8],[0,-5.5],[3,4.8],[7,5.2]]){ductRun(ventilation,[[x,2.48,-1],[x,2.48,z]],.34,.26,M.duct2);box(ventilation,x,2.3,z,.72,.07,.48,M.white);}
 box(ventilation,-8.6,1.35,-1,1.3,1.8,1.3,M.steel);for(let i=0;i<5;i++)box(ventilation,-9.15+i*.25,1.35,-.3,.08,1.1,.035,M.duct);
 // Heating distribution loop and visible terminal units.
 beam(heating,[-8,.42,-5.8],[8,.42,-5.8],.075,M.hot);beam(heating,[-8,.42,5.8],[8,.42,5.8],.075,M.hot);
 for(const x of [-7,-4,-1,2,5,8]){beam(heating,[x,.42,-5.8],[x,.42,5.8],.052,M.hot);for(const z of [-4,0,4])box(heating,x,.16,z,.42,.18,.18,M.white);}
 // Chilled-water pair and fan-coil terminals.
 beam(cooling,[-8,2.12,-2.4],[8,2.12,-2.4],.075,M.cold);beam(cooling,[-8,1.98,-2.4],[8,1.98,-2.4],.075,M.hot);
 for(const x of [-6,-2,2,6]){beam(cooling,[x,2.12,-2.4],[x,1.45,1.8],.045,M.cold);beam(cooling,[x+.18,1.98,-2.4],[x+.18,1.45,1.8],.045,M.hot);box(cooling,x,1.38,1.8,.68,.28,.58,M.duct2);}
 // BMS automation cabling, sensors and controller cabinet.
 beam(automation,[-8,2,1],[8,2,1],.035,M.cable,8);for(const x of [-7,-3,1,5,8]){beam(automation,[x,2,1],[x,2,5.8],.025,M.cable,8);box(automation,x,2.45,1,.18,.18,.18,M.orange);}
 box(automation,8.9,1.2,-5.2,.65,1.45,.35,M.black);box(automation,8.9,1.3,-5,.42,.82,.04,M.blue,false);
 // Final glazing closes only the rear edge; open cutaway remains visible.
 box(facade,0,1.55,-6.78,19.4,2.9,.07,M.glass);for(const x of [-9,-6,-3,0,3,6,9])box(facade,x,1.55,-6.83,.055,2.9,.08,M.steel);box(facade,0,3.25,-6.75,19.6,.16,.22,M.white);
 const groups=[architecture,ventilation,heating,cooling,automation,facade];
 function setStage(i){architecture.visible=true;ventilation.visible=i>=1;heating.visible=i>=2;cooling.visible=i>=3;automation.visible=i>=4;facade.visible=i>=5;}
 setStage(0);return {root,setStage,groups};
}