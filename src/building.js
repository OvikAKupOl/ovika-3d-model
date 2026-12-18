import * as THREE from 'three';

const mat = (color, roughness=0.72, metalness=0.05, transparent=false, opacity=1) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent, opacity, side: THREE.DoubleSide });

const M = {
  slab: mat('#b9c1bd', .82), concrete: mat('#858f8b', .9), wall: mat('#d7d9d4', .85),
  glass: mat('#7fa7b0', .2, .35, true, .32), darkGlass: mat('#24434a', .2, .45, true, .55),
  steel: mat('#56656a', .35, .72), wood: mat('#956c4c', .55), lightWood: mat('#c49a70', .58),
  carpet: mat('#4d5556', .96), tile: mat('#aab2ae', .75), white: mat('#e9e9e2', .4),
  black: mat('#1b2528', .35), orange: mat('#df8c4f', .38), blue: mat('#4e8ca6', .38),
  green: mat('#567d70', .72), red: mat('#a84f42', .58), duct: mat('#b9c4c4', .32, .62),
  ductDark: mat('#7b9294', .36, .55), pipeHot: mat('#cf6549', .35, .45),
  pipeCold: mat('#4c9fbd', .35, .45), cable: mat('#e1b45c', .4, .45)
};

function box(parent, x,y,z, w,h,d, material, cast=true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent,x,y,z,r,h,material,segments=16,rotation=null) {
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),material);
  mesh.position.set(x,y,z); if(rotation) mesh.rotation.set(...rotation);
  mesh.castShadow=true; parent.add(mesh); return mesh;
}
function beam(parent,a,b,r,material,segments=10) {
  const start=new THREE.Vector3(...a), end=new THREE.Vector3(...b), delta=end.clone().sub(start);
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),segments),material);
  mesh.position.copy(start).add(end).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  mesh.castShadow=true; parent.add(mesh); return mesh;
}
function roomLabel(parent,x,y,z,text) {
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=128;
  const c=canvas.getContext('2d'); c.clearRect(0,0,512,128);
  c.fillStyle='rgba(12,24,27,.82)'; c.fillRect(0,0,512,128);
  c.fillStyle='#f1f3ee'; c.font='600 42px Arial'; c.textAlign='center'; c.fillText(text,256,80);
  const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}));
  m.position.set(x,y,z); parent.add(m); return m;
}
function tableSet(parent,x,z,y=0.18) {
  cylinder(parent,x,y+.44,z,.52,.09,M.wood,24);
  cylinder(parent,x,y+.22,z,.07,.42,M.steel,12);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const cx=x+Math.cos(a)*.86, cz=z+Math.sin(a)*.86;
    box(parent,cx,y+.26,cz,.48,.12,.48,M.wood);
    for(const dx of [-.17,.17]) for(const dz of [-.17,.17]) cylinder(parent,cx+dx,y+.12,cz+dz,.025,.24,M.steel,8);
    box(parent,cx,y+.58,cz,.48,.56,.09,M.wood);
  }
}
function sofa(parent,x,z,y=0.2) {
  box(parent,x,y+.25,z,1.9,.45,.72,M.green);
  box(parent,x,y+.68,z-.3,1.9,.62,.16,M.green);
  for(const dx of [-.65,.65]) box(parent,x+dx,y+.62,z,.5,.5,.62,M.green);
}
function monitorDesk(parent,x,z,y=0.2) {
  box(parent,x,y+.78,z,.95,.08,.58,M.wood);
  for(const dx of [-.4,.4]) for(const dz of [-.22,.22]) box(parent,x+dx,y+.38,z+dz,.055,.76,.055,M.steel);
  box(parent,x,y+1.12,z-.16,.48,.36,.055,M.black);
  box(parent,x,y+1.12,z-.125,.4,.27,.012,M.blue,false);
  box(parent,x,y+.84,z+.16,.42,.025,.2,M.black);
  box(parent,x,y+.43,z+.72,.52,.08,.52,M.black);
  cylinder(parent,x,y+.24,z+.72,.045,.38,M.steel,10);
}
function ductRun(parent, points, width=.42, height=.32, material=M.duct) {
  for(let i=0;i<points.length-1;i++){
    const a=new THREE.Vector3(...points[i]), b=new THREE.Vector3(...points[i+1]), d=b.clone().sub(a);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,d.length(),height),material);
    mesh.position.copy(a).add(b).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    mesh.castShadow=true; parent.add(mesh);
  }
}
function floorShell(parent, y, label, options={}) {
  const g=new THREE.Group(); parent.add(g);
  box(g,0,y,0,18,.34,12,M.slab);
  // perimeter frame and exposed columns
  for(const x of [-8.7,0,8.7]) for(const z of [-5.7,0,5.7]) {
    box(g,x,y+1.65,z,.24,3.3,.24,M.steel);
  }
  // restrained cutaway walls, leaving front open for interior view
  box(g,0,y+1.55,-5.85,17.8,3.1,.18,M.wall);
  box(g,-8.9,y+1.55,0,.18,3.1,11.7,M.wall);
  box(g,8.9,y+1.55,0,.18,3.1,11.7,M.wall);
  // glass rear-side partitions
  for(const x of [-5.8,-2.8,2.8,5.8]) {
    box(g,x,y+1.45,-5.72,.055,2.8,.08,M.steel);
  }
  // front glazed edge with fine mullions
  box(g,0,y+1.48,5.83,17.6,2.8,.08,M.glass);
  for(let x=-8.2;x<=8.3;x+=2.05) box(g,x,y+1.48,5.78,.045,2.8,.08,M.steel);
  // suspended ceiling ribs, intentionally partial to expose services
  for(let x=-8;x<=8;x+=2) box(g,x,y+3.08,-.2,.045,.08,10.8,M.white);
  roomLabel(g,0,y+2.55,5.58,label);
  return g;
}

export function createBuildingStages(scene) {
  const root=new THREE.Group(); scene.add(root);
  const architecture=new THREE.Group(), ventilation=new THREE.Group(), heating=new THREE.Group(),
    cooling=new THREE.Group(), automation=new THREE.Group(), facade=new THREE.Group();
  root.add(architecture,ventilation,heating,cooling,automation,facade);

  // Three separated, fully furnished levels; the open front makes the rooms legible.
  const levels=[
    {y:0,label:'01  /  ОБЩЕСТВЕННЫЕ ПРОСТРАНСТВА'},
    {y:4.15,label:'02  /  РАЗВЛЕЧЕНИЯ И ДОСУГ'},
    {y:8.3,label:'03  /  РЕСТОРАН И ДЕЛОВЫЕ ЗОНЫ'},
    {y:12.45,label:'04  /  СПОРТ, КИНО И ОТДЫХ'}
  ];
  const floors=[];
  for(const l of levels) floors.push(floorShell(architecture,l.y,l.label));

  // Ground floor: restaurant lounge, reception, family play zone.
  const g0=floors[0];
  box(g0,-5.6,.22,-2.1,5.2,.08,5.2,M.tile);
  for(const [x,z] of [[-6.8,-3.6],[-4.5,-3.6],[-6.8,-.8],[-4.5,-.8]]) tableSet(g0,x,z);
  sofa(g0,1.5,-3.2); sofa(g0,4.2,-3.2);
  box(g0,2.8,.55,.3,4.5,.9,.65,M.wood);
  box(g0,2.8,1.04,.3,4.2,.08,.52,M.orange);
  // children activity soft-play modules
  box(g0,-5.8,.55,3.2,3.2,.7,1.6,M.orange);
  cylinder(g0,-6.8,1.12,3.2,.48,.55,M.blue,24);
  cylinder(g0,-5.2,1.12,3.2,.48,.55,M.green,24);
  box(g0,-5.8,1.6,3.2,1.4,.22,1.2,M.orange);
  roomLabel(g0,-5.8,2.45,5.55,'ДЕТСКАЯ ЗОНА');
  roomLabel(g0,1.8,2.45,5.55,'РЕСТОРАН / LOUNGE');

  // First upper level: bowling lanes and billiards.
  const g1=floors[1];
  for(let lane=0;lane<4;lane++){
    const x=-6.7+lane*1.65;
    box(g1,x,4.24,-1.7,1.35,.07,7.0,M.lightWood);
    box(g1,x,4.32,-5.0,1.28,.08,.18,M.white);
    for(let pin=0;pin<10;pin++){
      const row=Math.floor(pin/4), col=pin%4;
      cylinder(g1,x-.42+col*.28,4.48,-4.55+row*.34,.075,.27,M.white,12);
    }
    box(g1,x,4.55,2.1,1.35,.55,.45,M.black);
  }
  for(const [x,z] of [[4.5,-3.1],[7,-3.1]]){
    box(g1,x,4.95,z,2.0,.12,1.15,M.green);
    for(const dx of [-.82,.82]) for(const dz of [-.42,.42]) box(g1,x+dx,4.55,z+dz,.08,.8,.08,M.wood);
  }
  roomLabel(g1,-3.5,6.65,5.55,'БОУЛИНГ');
  roomLabel(g1,5.8,6.65,5.55,'БИЛЬЯРД');

  // Second upper level: restaurant dining and computer / arcade club.
  const g2=floors[2];
  for(const [x,z] of [[-6.5,-3.2],[-3.8,-3.2],[-6.5,-.3],[-3.8,-.3]]) tableSet(g2,x,z,8.5);
  for(let i=0;i<5;i++){
    const x=2.1+i*1.25;
    monitorDesk(g2,x,-2.8,8.5);
    monitorDesk(g2,x,.1,8.5);
  }
  // arcade cabinets with lit screens
  for(let i=0;i<4;i++){
    const x=2.4+i*1.35;
    box(g2,x,9.25,3.5,.72,1.45,.62,M.black);
    box(g2,x,9.45,3.16,.52,.58,.035,i%2?M.blue:M.orange,false);
    cylinder(g2,x,8.72,3.9,.12,.08,M.red,16);
  }
  roomLabel(g2,-5,10.75,5.55,'РЕСТОРАН');
  roomLabel(g2,4.5,10.75,5.55,'КИБЕРКЛУБ');

  // Fourth floor: fitness studio, pool, cinema lounge and offices.
  const g3=floors[3];
  // Fitness studio with equipment
  box(g3,-5.3,12.68,-2.1,5.8,.08,6.0,M.carpet);
  for(let i=0;i<4;i++){
    const x=-7.2+i*1.25;
    box(g3,x,13.18,-3.4,.72,.12,.42,M.black);
    cylinder(g3,x,13.02,-3.4,.055,.55,M.steel,12);
    cylinder(g3,x-.34,13.3,-3.4,.19,.09,M.steel,16);
    cylinder(g3,x+.34,13.3,-3.4,.19,.09,M.steel,16);
  }
  // Indoor pool with coping, water and steps
  box(g3,1.8,12.72,-2.0,6.0,.22,4.6,M.white);
  box(g3,1.8,12.85,-2.0,5.55,.08,4.15,M.blue);
  for(let i=0;i<5;i++) box(g3,-1.3+i*.25,12.92,-2.0,.12,.06,4.0,M.white);
  // Cinema lounge seating in rows
  for(let row=0;row<3;row++) for(let seat=0;seat<5;seat++){
    const x=2.2+seat*1.15,z=1.0+row*1.35;
    box(g3,x,13.0,z,.82,.42,.78,M.red);
    box(g3,x,13.35,z-.28,.82,.55,.18,M.red);
    box(g3,x,13.24,z+.32,.72,.08,.42,M.black);
  }
  box(g3,4.5,13.1,5.1,6.2,1.5,.12,M.black);
  box(g3,4.5,13.1,5.02,5.6,1.05,.025,M.blue,false);
  roomLabel(g3,-5.1,14.7,5.55,'ФИТНЕС'); 
  roomLabel(g3,1.6,14.7,5.55,'БАССЕЙН');
  roomLabel(g3,5.2,14.7,5.55,'КИНОЗАЛ');

  // Stair and lift cores connect all four plates.
  for(const x of [-7.2,7.2]){
    box(architecture,x,8.0,-4.4,1.2,16.2,1.6,M.concrete);
    for(let n=0;n<25;n++){
      box(architecture,x,0.28+n*.65,-3.8+n*.035,.95,.12,.85,M.white);
    }
  }

  // Ventilation: main trunks and branches on each level, visible over the cutaway.
  for(const y of [3.05,7.2,11.35,15.5]){
    ductRun(ventilation,[[-7.5,y,1.2],[-4,y,1.2],[0,y,1.2],[4,y,1.2],[7.5,y,1.2]],.55,.42);
    for(const x of [-6,-3,0,3,6]){
      ductRun(ventilation,[[x,y,1.2],[x,y,-2.5]],.28,.22,M.ductDark);
      box(ventilation,x,y-.22,-2.5,.62,.06,.42,M.white);
    }
  }
  // central AHU units
  for(const y of [1.2,5.35,9.5,13.65]){
    box(ventilation,-8.0,y,1.2,1.25,1.15,1.2,M.steel);
    for(let i=0;i<5;i++) box(ventilation,-8.64+i*.25,y,1.82,.08,.72,.035,M.duct);
  }

  // Heating loops and risers, warm-toned pipework.
  for(const x of [-7.6,-2.5,2.5,7.6]){
    beam(heating,[x,.4,-4.8],[x,11.7,-4.8],.075,M.pipeHot);
    for(const y of [1.0,5.15,9.3,13.45]){
      beam(heating,[x,y,-4.8],[x+1.8,y,-4.8],.055,M.pipeHot);
      for(let j=0;j<4;j++) beam(heating,[x+.25+j*.4,y,-4.8],[x+.25+j*.4,y,-3.9],.028,M.pipeHot,8);
    }
  }

  // Cooling: insulated chilled-water pair and terminal fan-coil units.
  for(const x of [-6.5,-2.2,2.2,6.5]){
    beam(cooling,[x,.4,-3.8],[x,11.7,-3.8],.07,M.pipeCold);
    beam(cooling,[x+.22,.4,-3.8],[x+.22,11.7,-3.8],.07,M.pipeHot);
    for(const y of [1.2,5.35,9.5]){
      box(cooling,x,y,0,.72,.3,.62,M.ductDark);
      for(let k=0;k<4;k++) box(cooling,x-.24+k*.16,y-.2,.33,.06,.08,.04,M.white);
    }
  }

  // Automation: control cabinets, sensors and fine cable trays.
  for(const y of [1.0,5.15,9.3,13.45]){
    box(automation,8.05,y,-4.0,.75,1.35,.42,M.black);
    box(automation,8.05,y+.1,-3.77,.5,.75,.035,M.blue,false);
    for(let i=0;i<8;i++){
      beam(automation,[7.5+i*.12,y+.65,-4.0],[7.5+i*.12,y+1.35,-1.8],.018,M.cable,6);
    }
    for(const x of [-5,0,5]){
      box(automation,x,y+2.65,-1.0,.18,.18,.18,M.orange);
    }
  }

  // Final architectural envelope is revealed only at the final stage.
  box(facade,0,8.12,-6.12,18.3,16.35,.18,M.darkGlass);
  for(let x=-8.7;x<=8.8;x+=2.9) box(facade,x,8.12,-6.25,.07,16.35,.12,M.steel);
  box(facade,0,16.45,0,18.3,.25,12.4,M.slab);
  for(let x=-8;x<=8;x+=2) box(facade,x,16.6,0,.07,.12,12,M.steel);

  // Shadow plinth and restrained architectural site base.
  box(architecture,0,-.28,0,20,.24,14,M.black);
  for(let i=0;i<8;i++){
    const x=-8+i*2.3;
    cylinder(architecture,x,-.12,7.0,.12,.18,M.green,12);
  }

  const groups=[architecture,ventilation,heating,cooling,automation,facade];
  function setStage(i){
    // Base building stays visible; each technical discipline is layered on scroll.
    architecture.visible=true;
    ventilation.visible=i>=1;
    heating.visible=i>=2;
    cooling.visible=i>=3;
    automation.visible=i>=4;
    facade.visible=i>=5;
    // Keep the exploded stack and all room fitout readable at every step.
    floors.forEach((f)=>{ f.position.y=0; });
  }
  setStage(0);
  return {root, setStage, groups};
}
