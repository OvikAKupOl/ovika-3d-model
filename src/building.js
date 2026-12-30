import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const mat=(color,roughness=.72,metalness=.04,transparent=false,opacity=1)=>new THREE.MeshStandardMaterial({color,roughness,metalness,transparent,opacity,side:THREE.DoubleSide});
const M={slab:mat('#d7d9d3'),wall:mat('#eeeae1'),partition:mat('#e2e0d8'),glass:mat('#9dbec3',.18,.25,true,.32),steel:mat('#68777a',.32,.68),wood:mat('#a87950',.52),oak:mat('#c99e70',.58),tile:mat('#bfc4bd',.82),white:mat('#f3f0e8',.42),black:mat('#20292c',.3),orange:mat('#d88b51',.4),blue:mat('#438eaa',.32),green:mat('#648779',.7),red:mat('#a9584b',.62),duct:mat('#b9c9c8',.3,.55),duct2:mat('#819a9d',.32,.5),hot:mat('#d36a49',.32,.48),cold:mat('#4b9fc2',.3,.45),cable:mat('#d8ad55',.38,.42),water:mat('#58b4cb',.2,.25,true,.86),carpet:mat('#8c8275',.96),rubber:mat('#343b3c',.88),ceramic:mat('#d8d8d0',.32),stainless:mat('#aeb9b8',.24,.82),leather:mat('#72584b',.48)};

function surfaceTexture(base,kind='plaster'){
 const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
 let seed=kind==='wood'?17:kind==='stone'?31:kind==='metal'?47:61;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 if(kind==='wood'){
  for(let i=0;i<34;i++){g.strokeStyle='rgba(75,45,24,'+(0.025+rand()*.07)+')';g.lineWidth=1+rand()*3;const y=rand()*512;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(150,y-18,340,y+22,512,y+(rand()-.5)*35);g.stroke();}
  for(let i=0;i<7;i++){g.strokeStyle='rgba(65,40,22,.08)';g.beginPath();g.ellipse(rand()*512,rand()*512,12+rand()*32,3+rand()*7,0,0,Math.PI*2);g.stroke();}
 }else if(kind==='stone'){
  for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){g.strokeStyle='rgba(255,255,255,.36)';g.lineWidth=3;g.strokeRect(x+2,y+2,124,124);g.strokeStyle='rgba(70,80,78,.12)';g.lineWidth=1;g.strokeRect(x+5,y+5,118,118);}
  for(let i=0;i<1600;i++){g.fillStyle='rgba(70,75,70,'+(rand()*.055)+')';g.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*3);}
 }else if(kind==='metal'){
  for(let i=0;i<600;i++){g.fillStyle='rgba(255,255,255,'+(rand()*.08)+')';g.fillRect(0,rand()*512,512,1);}
 }else{
  for(let i=0;i<2600;i++){g.fillStyle='rgba(70,70,65,'+(rand()*.035)+')';g.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2);}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
M.tile.map=surfaceTexture('#c8cbc4','stone');M.tile.map.repeat.set(3,2);M.tile.roughness=.9;
M.wall.map=surfaceTexture('#eeeae1','plaster');M.wall.map.repeat.set(2,1);
M.partition.map=surfaceTexture('#e2e0d8','plaster');M.partition.map.repeat.set(2,1);
M.wood.map=surfaceTexture('#a87950','wood');M.wood.map.repeat.set(1,2);
M.oak.map=surfaceTexture('#c99e70','wood');M.oak.map.repeat.set(1,2);
M.steel.map=surfaceTexture('#68777a','metal');M.steel.map.repeat.set(1,3);
function box(p,x,y,z,w,h,d,m,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o;}
function softBox(p,x,y,z,w,h,d,m,r=.045,cast=true){const radius=Math.min(r,w*.22,h*.22,d*.22);const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,radius),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o;}
function cyl(p,x,y,z,r,h,m,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,n),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
function beam(p,a,b,r,m,n=10){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,v.length(),n),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);return o;}
function label(p,x,y,z,t){const c=document.createElement('canvas');c.width=512;c.height=112;const q=c.getContext('2d');q.fillStyle='rgba(25,39,39,.84)';q.fillRect(0,0,512,112);q.fillStyle='#fff';q.font='600 40px Arial';q.textAlign='center';q.fillText(t,256,72);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.64),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));o.position.set(x,y,z);p.add(o);}
function table(p,x,z){const top=softBox(p,x,.86,z,1.12,.1,1.12,M.oak,.045);cyl(p,x,.47,z,.07,.72,M.steel);for(let i=0;i<4;i++){const a=i*Math.PI/2,xx=x+Math.cos(a)*.88,zz=z+Math.sin(a)*.88;softBox(p,xx,.58,zz,.48,.12,.48,M.wood,.035);softBox(p,xx,.96,zz,.48,.58,.09,M.wood,.035);}}
function sofa(p,x,z,color=M.green){softBox(p,x,.5,z,1.8,.52,.78,color,.13);softBox(p,x,.94,z-.3,1.8,.55,.16,color,.09);for(const dx of [-.68,.68])softBox(p,x+dx,.9,z,.42,.48,.68,color,.09);softBox(p,x,.79,z+.03,.92,.16,.68,M.white,.07);}
function plant(p,x,z){cyl(p,x,.32,z,.28,.45,M.oak);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;beam(p,[x,.52,z],[x+Math.cos(a)*.32,1.2+(i%3)*.12,z+Math.sin(a)*.32],.07,M.green,7);}}
function desk(p,x,z){softBox(p,x,.82,z,.95,.09,.58,M.oak,.035);for(const dx of [-.4,.4])box(p,x+dx,.42,z,.055,.78,.055,M.steel);box(p,x,1.18,z-.17,.48,.38,.06,M.black);box(p,x,1.18,z-.13,.4,.29,.012,M.blue,false);box(p,x,.44,z+.72,.52,.08,.52,M.black);cyl(p,x,.22,z+.72,.045,.4,M.steel);}

function sphere(p,x,y,z,r,m){const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
function chair(p,x,z,wood=M.wood,upholstery=M.white){
 for(const dx of [-.22,.22])for(const dz of [-.22,.22])box(p,x+dx,.34,z+dz,.045,.66,.045,wood);
 softBox(p,x,.72,z,.56,.12,.55,upholstery,.045);softBox(p,x,.99,z-.23,.56,.62,.09,wood,.035);
 softBox(p,x,.99,z-.17,.46,.48,.055,upholstery,.025);
}
function pendant(p,x,z){cyl(p,x,2.78,z,.025,.5,M.steel,10);sphere(p,x,2.48,z,.16,M.white);}
function cabinet(p,x,z,w=1.2){softBox(p,x,.65,z,w,1.3,.48,M.wood,.035);box(p,x,.66,z+.25,w-.12,1.12,.025,M.oak);for(let i=0;i<3;i++)box(p,x-w*.28+i*w*.28,.68,z+.28,.025,1.08,.025,M.steel);}
function rug(p,x,z,w,d,color=M.carpet){box(p,x,.045,z,w,.035,d,color,false);}
function frame(p,x,y,z,w,h){box(p,x,y,z,.055,h,.06,M.wood);box(p,x,y,z+.04,w,.055,.05,M.wood);box(p,x,y+h/2,z+.045,w-.1,h-.1,.025,M.white,false);}
function roundTable(p,x,z){cyl(p,x,.78,z,.48,.08,M.oak,32);cyl(p,x,.42,z,.055,.65,M.steel,16);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;chair(p,x+Math.cos(a)*.78,z+Math.sin(a)*.78);}}
function bowlingPin(p,x,y,z){
 const profile=[[0,0],[.075,0],[.085,.08],[.07,.2],[.045,.29],[.036,.39],[.052,.48],[.085,.56],[.092,.64],[.075,.7],[0,.7]].map(([r,h])=>new THREE.Vector2(r,h));
 const pin=new THREE.Mesh(new THREE.LatheGeometry(profile,20),M.white);pin.position.set(x,y,z);pin.castShadow=true;pin.receiveShadow=true;p.add(pin);
 const stripe= new THREE.Mesh(new THREE.TorusGeometry(.064,.012,8,24),M.red);stripe.rotation.x=Math.PI/2;stripe.position.set(x,y+.51,z);p.add(stripe);
}
function billiardCue(p,x,z){
 beam(p,[x,.99,z],[x+.95,1.02,z+.38],.018,M.oak,8);
}
function grille(p,x,y,z,w,h,depth=.055,m=M.steel){
 box(p,x,y,z,w,h,depth,m);
 const slats=Math.max(3,Math.floor(w/.11));
 for(let i=1;i<slats;i++)box(p,x-w/2+i*w/slats,y,z+depth/2+.008,.018,h*.82,.018,M.white,false);
}
function radiator(p,x,y,z,w=1.05){
 box(p,x,y,z,w,.72,.16,M.white);
 for(let i=0;i<Math.floor(w/.12);i++)box(p,x-w/2+.07+i*.12,y,z+.09,.035,.56,.035,M.steel);
 box(p,x,y-.39,z,.14,.08,.2,M.hot);
}
function fanUnit(p,x,y,z,scale=1){
 const housing=box(p,x,y,z,.9*scale,.72*scale,.72*scale,M.steel);
 box(p,x,y,z+.37*scale,.72*scale,.56*scale,.035,M.black);
 cyl(p,x,y,z+.405*scale,.22*scale,.05*scale,M.duct,24);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;beam(p,[x,y,z+.44*scale],[x+Math.cos(a)*.17*scale,y+Math.sin(a)*.17*scale,z+.44*scale],.025*scale,M.white,8);}
 return housing;
}
function ductRun(p,pts,w=.42,h=.32,m=M.duct){for(let i=0;i<pts.length-1;i++){const a=new THREE.Vector3(...pts[i]),b=new THREE.Vector3(...pts[i+1]),v=b.clone().sub(a);const o=new THREE.Mesh(new THREE.BoxGeometry(w,v.length(),h),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());o.castShadow=true;p.add(o);}}
export function createBuildingStages(scene){
 const root=new THREE.Group();scene.add(root);
 const architecture=new THREE.Group(),ventilation=new THREE.Group(),heating=new THREE.Group(),cooling=new THREE.Group(),automation=new THREE.Group(),facade=new THREE.Group();root.add(architecture,ventilation,heating,cooling,automation,facade);
 // One-storey commercial complex, open cutaway axonometric view.
 box(architecture,0,-.12,0,20,.24,14,M.slab);box(architecture,0,-.005,0,19.5,.035,13.5,M.tile,false);
 // Fine porcelain floor grid and subtle material zoning.
 for(let x=-9.5;x<=9.5;x+=1.25)box(architecture,x,.018,0,.012,.008,13.35,M.white,false);
 for(let z=-6.5;z<=6.5;z+=1.25)box(architecture,0,.018,z,19.35,.008,.012,M.white,false);
 rug(architecture,-6.2,.0,4.8,3.8,mat('#b8a58d',.96));
 rug(architecture,-.5,.2,3.4,2.8,mat('#858b85',.96));
 rug(architecture,5.3,1.0,3.2,2.6,mat('#555e5d',.94));
 box(architecture,0,1.65,-6.85,19.7,3.3,.22,M.wall);box(architecture,-9.85,1.65,0,.22,3.3,13.8,M.wall);box(architecture,9.85,1.65,-1.5,.22,3.3,10.7,M.wall);
 // Interior room divisions with open doorways.
 for(const x of [-3.1,2.0,6.1])box(architecture,x,1.55,-3.3,.13,3.1,6.9,M.partition);
 box(architecture,-6.45,1.55,.15,6.7,3.1,.13,M.partition);box(architecture,-.55,1.55,.15,7.0,3.1,.13,M.partition);box(architecture,4.05,1.55,3.15,3.95,3.1,.13,M.partition);
 for(const x of [-3.1,2,6.1]){box(architecture,x,1.35,-3.3,.06,2.7,5.8,M.glass);box(architecture,x,1.35,2.7,.06,2.7,.8,M.glass);}
 // Restaurant, dining furniture, banquette and service counter.
 for(const [x,z] of [[-7.8,-4.8],[-5.5,-4.8],[-7.8,-2.5],[-5.5,-2.5]]){table(architecture,x,z);for(const dx of [-.82,.82])chair(architecture,x+dx,z+.82);}
 // Restaurant service kitchen: stainless prep line, sink, oven, refrigerator and shelves.
 box(architecture,-8.1,.95,-.35,3.3,1.75,.72,M.white);box(architecture,-8.1,1.85,-.35,3.3,.08,.72,M.steel);
 box(architecture,-9.0,.48,-.35,.62,.82,.58,M.steel);box(architecture,-9.0,1.0,-.35,.48,.1,.4,M.black);
 box(architecture,-7.2,.65,-.35,.82,1.25,.72,M.white);box(architecture,-7.2,1.3,-.35,.72,.08,.62,M.black);
 for(let i=0;i<4;i++)cyl(architecture,-8.9+i*.48,1.96,-.35,.09,.05,M.steel,16);
 box(architecture,-5.7,1.0,-.5,.95,2,.75,M.oak);box(architecture,-5.7,1.75,-.5,.82,.32,.62,M.white);
 sofa(architecture,-4.6,-5.7);box(architecture,-7.4,.55,-6.1,3.5,1.05,.55,M.wood);
 for(let i=0;i<3;i++){box(architecture,-8.3+i*.9,.78,-6.37,.68,.06,.02,M.white,false);sphere(architecture,-8.3+i*.9,.85,-6.3,.09,M.orange);}
 frame(architecture,-4.8,1.9,-6.7,1.4,1.0);for(let i=0;i<4;i++)box(architecture,-8.7+i*.82,1.13,-6.1,.58,.08,.38,M.white);plant(architecture,-8.9,-1);plant(architecture,-3.8,-5.7);
 // Children's activity zone.
 box(architecture,-6.4,.32,2.2,4.7,.55,2.8,M.orange);box(architecture,-6.4,.72,2.2,3.3,.3,1.7,M.blue);cyl(architecture,-7.6,1.15,2.2,.55,.5,M.green,24);cyl(architecture,-5.3,1.15,2.2,.55,.5,M.red,24);box(architecture,-6.4,1.55,2.2,1.3,.18,1.2,M.orange);
 // Soft-play tunnel, climbing steps and padded blocks.
 for(let i=0;i<4;i++){box(architecture,-8.2+i*.55,.95,3.35,.48,.7,.48,i%2?M.blue:M.orange);sphere(architecture,-8.2+i*.55,1.35,3.35,.22,M.white);}
 cyl(architecture,-6.4,.65,4.05,.52,.9,M.orange,24);cyl(architecture,-6.4,.7,4.05,.4,.92,M.blue,24);
 // Bowling lanes and pins.
 for(let lane=0;lane<3;lane++){const x=-1.9+lane*1.25;box(architecture,x,.12,-4.3,1,.07,4.1,M.oak);box(architecture,x,.2,-6.25,.94,.08,.16,M.white);for(let k=0;k<6;k++)bowlingPin(architecture,x-.3+(k%3)*.3,.27,-6+Math.floor(k/3)*.28);box(architecture,x,.48,-2.2,1,.48,.35,M.black);sphere(architecture,x,.38,-2.65,.14,M.blue);}
 // Billiards tables.
 for(const x of [3,5]){box(architecture,x,.85,-4.4,1.65,.14,2.7,M.green);for(const dx of [-.7,.7])for(const dz of [-1.2,1.2])cyl(architecture,x+dx,.43,-4.4+dz,.055,.8,M.wood);
 for(const dx of [-.65,.65])for(const dz of [-1.05,1.05])cyl(architecture,x+dx,.96,-4.4+dz,.07,.07,M.black,16);
 for(let k=0;k<5;k++)sphere(architecture,x-.45+k*.2,.99,-4.4,.075,[M.white,M.red,M.blue,M.orange,M.black][k]);
 billiardCue(architecture,x-.5,-5.85);billiardCue(architecture,x+.15,-5.9);
}
 // Computer club and arcade cabinets.
 for(let i=0;i<3;i++){desk(architecture,3+i*1.05,1.05);desk(architecture,3+i*1.05,2.55);chair(architecture,3+i*1.05,1.8,M.steel,M.black);chair(architecture,3+i*1.05,3.25,M.steel,M.black);}
 // Arcade cabinet marquees and joysticks.

 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.9,1,.58,1.45,.55,M.black);box(architecture,x,1.02,.7,.42,.52,.035,i%2?M.blue:M.orange,false);cyl(architecture,x,.22,1.35,.1,.07,M.red);box(architecture,x,1.72,1,.5,.16,.58,M.orange);}
 // Fitness equipment and indoor pool.
 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.15,4.3,.65,.1,.42,M.black);beam(architecture,[x,.2,4.3],[x,1,4.3],.045,M.steel);cyl(architecture,x-.25,.98,4.3,.17,.1,M.steel);cyl(architecture,x+.25,.98,4.3,.17,.1,M.steel);}
 box(architecture,4.95,.16,5.45,3.4,.22,1.8,M.white);box(architecture,4.95,.29,5.45,3.05,.06,1.45,M.water,false);
 // Pool water detailing: lane markers, drain grilles and perimeter tile joints.
 for(let lane=0;lane<3;lane++){
  box(architecture,4.0+lane*.92,.335,5.45,.018,.012,1.28,M.white,false);
  for(const z of [4.9,5.98])cyl(architecture,4.0+lane*.92,.34,z,.035,.012,M.white,12);
 }
 for(let i=0;i<8;i++)box(architecture,3.35+i*.42,.29,6.39,.018,.018,.06,M.steel,false);
 // Pool coping, stainless ladder and sun loungers.
 for(const x of [3.3,6.6]){beam(architecture,[x,.4,4.8],[x,.95,4.8],.035,M.steel);beam(architecture,[x+.22,.4,4.8],[x+.22,.95,4.8],.035,M.steel);for(let j=0;j<3;j++)beam(architecture,[x,.5+j*.16,4.8],[x+.22,.5+j*.16,4.8],.025,M.steel);}
 for(const x of [3.1,6.8]){box(architecture,x,.28,6.35,.72,.12,.38,M.white);box(architecture,x,.48,6.35,.72,.12,.38,M.orange);}for(let i=0;i<4;i++)box(architecture,3.45+i*.18,.36,5.45,.12,.05,1.35,M.white);
 sofa(architecture,-1.2,.95);sofa(architecture,-1.2,2.75,M.orange);plant(architecture,-2.65,2.8);
 for(const x of [-8,-5,-2,1,4,7])box(architecture,x,1.55,-6.69,.06,2.8,.08,M.steel);
 for(const x of [-8,-4,0,4,8]){box(architecture,x,3.12,0,.07,.12,12.8,M.steel);for(const z of [-5,0,5]){cyl(architecture,x,2.92,z,.12,.06,M.white,16);pendant(architecture,x,z);}}
 // Warm architectural light: recessed linear coves and compact downlights.
 const warmLight=mat('#f3d9ae',.28,.05,true,.72);
 for(const z of [-5.7,-1.2,3.8]) {
  softBox(architecture,0,3.02,z,8.8,.035,.055,warmLight,.016,false);
  for(const x of [-7,-3,1,5,8]) {
   cyl(architecture,x,3.0,z,.075,.025,M.white,20);
   cyl(architecture,x,2.985,z,.045,.012,warmLight,20);
  }
 }
 // Fine wall reveals and low-profile skirting make the open cutaway read as a finished interior.
 for(const x of [-9.55,-6.2,-3.1,0,3.9,7.8,9.55]) box(architecture,x,.12,-6.55,.035,.16,.035,M.steel,false);
 // Interior details: skirting, doors, wall sconces and display shelving.
 for(const x of [-9,-3,2,6,9])box(architecture,x,.12,-6.68,.09,.22,.08,M.oak);
 for(const x of [-2.7,2.4,6.4]){box(architecture,x,1.05,0,.85,2.1,.08,M.oak);box(architecture,x,1.05,.05,.68,1.92,.025,M.white);cyl(architecture,x+.28,1.05,.1,.045,.08,M.steel,12);}
 cabinet(architecture,-3.9,3.0,1.3);cabinet(architecture,-2.3,3.0,1.3);
 // Premium fit-out details: restaurant bar, seating, lighting and service equipment.
 // Bar counter with stone worktop, fluted timber front and brass foot rail.
 softBox(architecture,-3.85,.78,-1.15,3.15,.92,.72,M.wood,.055);
 softBox(architecture,-3.85,1.27,-1.15,3.28,.12,.82,M.ceramic,.035);
 for(let i=0;i<17;i++)box(architecture,-5.32+i*.18,.72,-.765,.035,.68,.018,M.oak,false);
 beam(architecture,[-5.15,.28,-.48],[-2.55,.28,-.48],.025,M.steel,10);
 for(const x of [-4.85,-4.05,-3.25]){cyl(architecture,x,.46,-.25,.18,.08,M.steel,20);cyl(architecture,x,.78,-.25,.045,.58,M.steel,16);softBox(architecture,x,.96,-.25,.42,.1,.42,M.leather,.045); }
 // Table settings, glassware and small lamps.
 for(const [x,z] of [[-7.8,-4.8],[-5.5,-4.8],[-7.8,-2.5],[-5.5,-2.5]]){
  for(const dx of [-.22,.22]){cyl(architecture,x+dx,.925,z,.085,.012,M.white,20);cyl(architecture,x+dx,.99,z,.026,.12,M.ceramic,12);}
  sphere(architecture,x,.98,z+.2,.045,M.orange);
 }
 // Restaurant wall finish panels and decorative linear lighting.
 for(let i=0;i<8;i++){box(architecture,-9.68+i*.42,1.62,-2.25,.28,2.15,.045,i%2?M.wood:M.oak);box(architecture,-9.65+i*.42,1.62,-2.215,.018,1.95,.012,M.steel,false);}
 // Soft-play safety mats and rounded climbing modules.
 for(let i=0;i<5;i++){softBox(architecture,-8.25+i*.82,.42,4.65,.72,.72,.72,i%2?M.blue:M.orange,.16);sphere(architecture,-8.25+i*.82,.86,4.65,.2,M.white);}
 // Bowling approach seating and ball return equipment.
 for(let lane=0;lane<3;lane++){
  const x=-1.9+lane*1.25;
  softBox(architecture,x,.52,-1.72,.92,.62,.48,M.leather,.09);
  box(architecture,x,.23,-2.08,.72,.16,.28,M.steel);
  for(let b=0;b<3;b++)sphere(architecture,x-.22+b*.22,.38,-2.12,.095,[M.blue,M.orange,M.red][b]);
 }
 // Arcade control panels and illuminated marquees.
 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.78,.69,.36,.025,.25,M.steel);cyl(architecture,x-.1,.84,.68,.035,.08,M.red,12);cyl(architecture,x+.1,.84,.68,.035,.08,M.blue,12);box(architecture,x,1.82,.72,.38,.035,.018,M.white,false);}
 // Fitness equipment: treadmill belts, handrails and weight-stack details.
 for(let i=0;i<3;i++){const x=7+i*.8;box(architecture,x,.24,4.3,.52,.045,.9,M.rubber);beam(architecture,[x-.28,.65,4.0],[x-.28,1.05,4.0],.025,M.steel);beam(architecture,[x+.28,.65,4.0],[x+.28,1.05,4.0],.025,M.steel);beam(architecture,[x-.28,1.05,4.0],[x+.28,1.05,4.0],.025,M.steel);}
 // Pool perimeter inlay, depth markers and warm timber relaxation deck.
 for(let i=0;i<12;i++)box(architecture,3.35+i*.27,.285,6.52,.23,.025,.22,M.ceramic,false);
 for(const x of [3.2,6.7]){softBox(architecture,x,.35,6.95,1.05,.12,.48,M.oak,.035);softBox(architecture,x,.54,6.95,1.05,.1,.46,M.white,.035);}
 // Discreet ceiling-mounted downlights and linear coves over circulation paths.
 const ceilingGlow=mat('#fff0d6',.22,.04,true,.82);
 for(const [x,z] of [[-8,0],[-4,0],[0,0],[4,0],[8,0],[-2,5],[2,5]]){
  cyl(architecture,x,3.08,z,.105,.035,M.steel,24);
  cyl(architecture,x,3.055,z,.078,.018,ceilingGlow,24);
 }
 // Ventilation trunks, branches, terminals and air handling unit.
 ductRun(ventilation,[[-8,2.75,-1],[-4,2.75,-1],[0,2.75,-1],[4,2.75,-1],[8,2.75,-1]],.62,.42,M.duct);
 for(const [x,z] of [[-7,-5.4],[-4,4.8],[0,-5.5],[3,4.8],[7,5.2]]){ductRun(ventilation,[[x,2.48,-1],[x,2.48,z]],.34,.26,M.duct2);box(ventilation,x,2.3,z,.72,.07,.48,M.white);}
 box(ventilation,-8.6,1.35,-1,1.3,1.8,1.3,M.steel);
 // AHU: separated filter, heat-exchanger and fan sections with access doors and service details.
 for(let i=0;i<3;i++){
  const x=-9.24+i*.42;
  box(ventilation,x,1.35,-.32,.32,1.28,.035,M.duct2);
  box(ventilation,x,1.35,-.285,.22,1.08,.018,M.steel);
  for(let k=0;k<6;k++)box(ventilation,x-.085+k*.034,1.35,-.265,.012,.88,.012,M.white,false);
  cyl(ventilation,x+.12,1.35,-.24,.025,.025,M.orange,10);
 }
 box(ventilation,-8.6,2.3,-1,1.15,.12,1.1,M.duct);
 for(let i=0;i<5;i++)box(ventilation,-9.15+i*.25,1.35,-.3,.08,1.1,.035,M.duct);
 fanUnit(ventilation,-8.6,1.35,-1.68,1.05);
 // Supply and extract plenums, flexible connectors and service-side access clearance.
 ductRun(ventilation,[[-8.6,2.25,-1.7],[-8.6,2.75,-1.7],[-8,2.75,-1]],.42,.34,M.duct2);
 ductRun(ventilation,[[-8.6,1.35,-.32],[-8.6,1.35,.2],[-7.8,1.35,.2]],.34,.28,M.duct);
 for(const x of [-7,-4,0,3,7]){
  // Ceiling supply diffusers with four-way blades.
  grille(ventilation,x,2.24,x===-7?-5.4:x===-4?4.8:x===0?-5.5:x===3?4.8:5.2,.62,.42,.045,M.duct2);
  for(let k=0;k<4;k++)box(ventilation,x,2.29,(x===-7?-5.4:x===-4?4.8:x===0?-5.5:x===3?4.8:5.2)-.18+k*.12,.42,.012,.018,M.white,false);
 }
 // Hangers and trapeze supports carry the main rectangular duct.
 for(const x of [-6,0,6]){beam(ventilation,[x,3.05,-1],[x,2.98,-1],.025,M.steel,8);beam(ventilation,[x+.48,3.05,-1],[x+.48,2.98,-1],.025,M.steel,8);box(ventilation,x+.24,2.96,-1,.95,.045,.58,M.steel);}
 // Heating distribution: paired flow/return mains, branches, isolation valves and room radiators.
 beam(heating,[-8,.42,-5.8],[8,.42,-5.8],.075,M.hot);beam(heating,[-8,.29,-5.8],[8,.29,-5.8],.065,M.cold);
 for(const x of [-7,-4,-1,2,5,8]){
  beam(heating,[x,.42,-5.8],[x,.42,5.8],.052,M.hot);
  beam(heating,[x+.14,.29,-5.8],[x+.14,.29,5.8],.045,M.cold);
  for(const z of [-4,0,4]){
   beam(heating,[x,.42,z],[x,.18,z],.035,M.hot,8);
   beam(heating,[x+.14,.29,z],[x+.14,.18,z],.03,M.cold,8);
   box(heating,x,.16,z,.42,.18,.18,M.white);box(heating,x,.42,z,.42,.08,.1,M.hot);
  }
 }
 // Panel radiators placed along perimeter walls, with visible convector fins.
 for(const [x,z] of [[-8.8,-3.9],[-8.8,2.9],[8.8,-3.8],[8.8,2.8],[-1.2,5.9],[4.8,5.9]]){
  radiator(heating,x,.78,z,.95);
  beam(heating,[x-.28,.38,z+.12],[x-.28,.22,z+.12],.025,M.hot,8);
  beam(heating,[x+.28,.38,z+.12],[x+.28,.22,z+.12],.025,M.cold,8);
 }
 // Manifold cabinet, circulation pumps, gauges and zone balancing valves.
 box(heating,8.5,.8,-5.4,.75,1.25,.55,M.steel);
 box(heating,8.5,.8,-5.1,.58,.98,.035,M.duct2);
 for(let i=0;i<5;i++){
  const x=8.25+i*.12;
  beam(heating,[x,.3,-5.2],[x,.8,-5.2],.025,M.hot,8);
  cyl(heating,x,.86,-5.2,.08,.08,M.orange,12);
  cyl(heating,x,.35,-5.2,.055,.12,M.cold,12);
 }
 for(let i=0;i<2;i++){cyl(heating,7.6+i*.42,.65,-5.4,.16,.28,M.red,20);box(heating,7.6+i*.42,.42,-5.4,.28,.12,.32,M.steel);}
 for(let i=0;i<2;i++)cyl(heating,7.6+i*.42,1.08,-5.4,.055,.18,M.white,16);
 // Chilled-water supply/return, insulated branch pairs and ceiling cassette terminals.
 beam(cooling,[-8,2.12,-2.4],[8,2.12,-2.4],.075,M.cold);
 beam(cooling,[-8,1.98,-2.4],[8,1.98,-2.4],.075,M.hot);
 for(const x of [-6,-2,2,6]){
  beam(cooling,[x,2.12,-2.4],[x,1.45,1.8],.045,M.cold);
  beam(cooling,[x+.18,1.98,-2.4],[x+.18,1.45,1.8],.045,M.hot);
  box(cooling,x,1.38,1.8,.78,.3,.68,M.duct2);
  box(cooling,x,1.55,1.8,.66,.035,.56,M.white);
  for(const dx of [-.25,.25])box(cooling,x+dx,1.58,1.8,.025,.018,.48,M.steel,false);
  for(const dz of [-.18,.18])box(cooling,x,1.58,1.8+dz,.58,.018,.025,M.steel,false);
 }
 // External modular chiller/heat-pump bank, visible behind the cutaway envelope.
 for(let i=0;i<2;i++){
  const x=-3.8+i*2.1,z=-8.05;
  box(cooling,x,.72,z,1.72,1.35,1.15,M.steel);
  box(cooling,x,.76,z+.59,1.48,1.02,.035,M.black);
  for(let fan=0;fan<2;fan++){
   const fx=x-.42+fan*.84;
   cyl(cooling,fx,.78,z+.64,.32,.045,M.duct,24);
   for(let blade=0;blade<5;blade++){const a=blade*Math.PI*2/5;beam(cooling,[fx,.78,z+.68],[fx+Math.cos(a)*.26,.78+Math.sin(a)*.26,z+.68],.025,M.white,8);}
  }
  for(let k=0;k<8;k++)box(cooling,x-.62+k*.175,.18,z+.59,.045,.78,.035,M.duct2);
  beam(cooling,[x-.48,.12,z+.59],[x-.48,.3,z+.59],.035,M.cold,8);
  beam(cooling,[x+.48,.12,z+.59],[x+.48,.3,z+.59],.035,M.hot,8);
 }
 // BMS automation cabling, sensors and controller cabinet.
 beam(automation,[-8,2,1],[8,2,1],.035,M.cable,8);for(const x of [-7,-3,1,5,8]){beam(automation,[x,2,1],[x,2,5.8],.025,M.cable,8);box(automation,x,2.45,1,.18,.18,.18,M.orange);}
 box(automation,8.9,1.2,-5.2,.65,1.45,.35,M.black);box(automation,8.9,1.3,-5,.42,.82,.04,M.blue,false);
 // Field sensors and actuator modules on each served zone.
 for(const [x,z] of [[-7,-3],[-1,-3],[4,-3],[7,3],[-6,4],[1,4]]){box(automation,x,2.72,z,.16,.12,.16,M.orange);beam(automation,[x,2.68,z],[x,2.3,z],.018,M.cable,8);}

 // Final architectural envelope: panoramic glazing, slim mullions, entrance portal and a light roof edge.
 const facadeGlass=mat('#a8c8cc',.16,.22,true,.19);
 const facadeSteel=mat('#52666a',.28,.72);
 const facadeTrim=mat('#e7e8e1',.34,.28);
 // Rear panoramic elevation.
 box(facade,0,1.55,-6.78,19.4,2.9,.07,facadeGlass);
 for(const x of [-9,-7,-5,-3,-1,1,3,5,7,9])box(facade,x,1.55,-6.83,.045,2.9,.075,facadeSteel);
 // Front elevation remains transparent so the cutaway interior is still readable.
 box(facade,0,1.55,6.78,19.4,2.9,.055,facadeGlass);
 for(const x of [-9,-7,-5,-3,3,5,7,9])box(facade,x,1.55,6.82,.045,2.9,.07,facadeSteel);
 // Main double-height entrance portal and paired glass doors.
 box(facade,0,1.55,6.86,2.5,2.9,.07,facadeSteel);
 box(facade,-.62,1.48,6.91,1.12,2.72,.035,facadeGlass);
 box(facade,.62,1.48,6.91,1.12,2.72,.035,facadeGlass);
 box(facade,0,3.02,6.91,2.55,.12,.22,facadeTrim);
 // Slim glazed side returns complete the building envelope without hiding the rooms.
 box(facade,-9.88,1.55,0,.055,2.9,13.45,facadeGlass);
 box(facade,9.88,1.55,0,.055,2.9,13.45,facadeGlass);
 for(const z of [-5,-3,0,3,5]){box(facade,-9.92,1.55,z,.07,2.9,.045,facadeSteel);box(facade,9.92,1.55,z,.07,2.9,.045,facadeSteel);}
 // Continuous slim roof perimeter and entrance canopy; roof stays open for the engineering cutaway.
 box(facade,0,3.28,-6.82,19.7,.14,.24,facadeTrim);
 box(facade,0,3.28,6.82,19.7,.14,.24,facadeTrim);
 box(facade,-9.86,3.28,0,.24,.14,13.7,facadeTrim);
 box(facade,9.86,3.28,0,.24,.14,13.7,facadeTrim);
 box(facade,0,3.12,7.35,4.2,.12,1.15,facadeSteel);
 box(facade,0,3.2,7.35,3.8,.06,.92,facadeTrim);
 const groups=[architecture,ventilation,heating,cooling,automation,facade];
 const reveal=groups.map((group,index)=>{
  const meshes=[];
  group.traverse(object=>{
   if(!object.isMesh)return;
   const source=Array.isArray(object.material)?object.material:[object.material];
   const copies=source.map(material=>{
    const copy=material.clone();
    const baseOpacity=material.opacity;
    const baseTransparent=material.transparent;
    const baseDepthWrite=material.depthWrite;
    copy.transparent=true;
    copy.opacity=index===0?baseOpacity:0;
    copy.depthWrite=index===0?baseDepthWrite:false;
    meshes.push({material:copy,baseOpacity,baseTransparent,baseDepthWrite});
    return copy;
   });
   object.material=Array.isArray(object.material)?copies:copies[0];
  });
  return {group,meshes,progress:index===0?1:0,target:index===0?1:0};
 });
 function setStage(i){
  reveal.forEach((entry,index)=>{entry.target=index===0||index<=i?1:0;});
 }
 function update(delta){
  const step=1-Math.exp(-Math.min(delta,.05)*7.5);
  for(const entry of reveal){
   entry.progress+=(entry.target-entry.progress)*step;
   entry.group.visible=entry.progress>.004||entry.target>0;
   for(const item of entry.meshes){
    item.material.opacity=item.baseOpacity*entry.progress;
    item.material.transparent=item.baseTransparent||entry.progress<.995;
    item.material.depthWrite=entry.progress>.995?item.baseDepthWrite:false;
   }
  }
 }
 setStage(0);return {root,setStage,update,groups};
}