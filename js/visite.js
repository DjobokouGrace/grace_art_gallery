import * as THREE from 'three';

// Remplace cette liste par tes propres œuvres. width et height sont les dimensions maximales.
// wall est facultatif : front, back, left ou right. Les positions sont calculées automatiquement.
const artworks = [
 {title:'Œuvre 1',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Bridal.jpeg',wall:'front',x:-5.2,y:2.15,width:2,height:1.45},
 {title:'Œuvre 2',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Stay.jpeg',wall:'front',x:-1.7,y:2.15,width:1.7,height:1.45},
 {title:'Œuvre 3',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Last_glance.jpeg',wall:'front',x:2,y:2.15,width:2.1,height:1.45},
 {title:'Œuvre 4',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Freedom.jpeg',wall:'right',x:-2.5,y:2.15,width:1.8,height:1.5},
 {title:'Œuvre 5',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Xiahua.jpeg',wall:'left',x:2.5,y:2.15,width:1.8,height:1.5},
 {title:'Œuvre 6',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Move_on.jpeg',wall:'back',x:3,y:2.15,width:2,height:1.5},
 {title:'Œuvre 7',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Dream_vision.jpeg',wall:'left',x:2.5,y:2.15,width:1.8,height:1.5},
 {title:'Œuvre 8',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Georgia.jpeg',wall:'right',x:3,y:2.15,width:2,height:1.5},
 {title:'Œuvre 9',description:'Ajoute une courte présentation de cette œuvre.',image:'IMG_gall/Tafi.jpeg',wall:'back',x:3,y:2.15,width:2,height:1.5}
];
const $ = s => document.querySelector(s);
const root = $('#museum'), welcome = $('#welcome'), enter = $('#enter-button');
const hint = $('#hint'), crosshair = $('#crosshair'), panel = $('#inspection');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f3f0);
const room = { width: 24, depth: 18, height: 6 };
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.05, 80);
camera.position.set(0, 1.65, -3);
camera.lookAt(0, 1.65, 9);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (error) {
  $('#notice').textContent = 'La 3D WebGL est indisponible sur ce navigateur.';
  $('#load-status').textContent = '3D indisponible';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
root.prepend(renderer.domElement);
const canvas = renderer.domElement;
const keyState = new Set();
const velocity = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2();
const selectable = [];
let mode = 'paused', selected = null, saved = null, transition = null;
let zoom = 1, fitFov = 50, fitDistance = 3, panX = 0, panY = 0;
let loaded = 0, failed = 0;
let lastTime = performance.now();
const worldUp = new THREE.Vector3(0,1,0);

const matte = color => new THREE.MeshStandardMaterial({ color, roughness: .88 });
const wallMaterial = matte(0xf7f6f3), floorMaterial = matte(0xcac9c4);
const ceilingMaterial = matte(0xf8f8f5);
function plane(w, h, material, pos, rx = 0, ry = 0) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h), material);
  mesh.position.set(...pos); mesh.rotation.set(rx, ry, 0);
  scene.add(mesh); return mesh;
}
function box(w,h,d,material,pos) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(...pos); scene.add(mesh); return mesh;
}
plane(room.width, room.depth, floorMaterial, [0,0,0], -Math.PI/2);
plane(room.width, room.depth, ceilingMaterial, [0,room.height,0], Math.PI/2);
plane(room.width, room.height, wallMaterial, [0,3,-9]);
plane(room.width, room.height, wallMaterial, [0,3,9], 0, Math.PI);
plane(room.depth, room.height, wallMaterial, [-12,3,0], 0, Math.PI/2);
plane(room.depth, room.height, wallMaterial, [12,3,0], 0, -Math.PI/2);
scene.add(new THREE.HemisphereLight(0xffffff,0xcac8bf,2.0));
const trim = matte(0xe8e6df);
for (const z of [-8.94,8.94]) box(24,.12,.12,trim,[0,.06,z]);
for (const x of [-11.94,11.94]) box(.12,.12,18,trim,[x,.06,0]);
const rails = matte(0x62635f), fixture = matte(0xf5f5ef);
for (const z of [-5.5,0,5.5]) {
  box(16,.05,.06,rails,[0,5.91,z]);
  for (const x of [-6,-2,2,6]) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.10,.15,.14,12),fixture);
    lamp.position.set(x,5.75,z); scene.add(lamp);
  }
}
// Quatre lumières sans calcul d'ombres dynamique pour limiter les saccades.
for (const x of [-6,6]) for(const z of [-4,4]) {
  const light = new THREE.PointLight(0xffffff, 42, 16, 2);
  light.position.set(x,5.55,z); scene.add(light);
}

const walls = ['front','left','back','right'];
const byWall = Object.fromEntries(walls.map(w => [w,[]]));
for (const [index, art] of artworks.entries()) {
  const wall = walls.includes(art.wall) ? art.wall :
    walls.reduce((a,b) => byWall[a].length <= byWall[b].length ? a : b);
  byWall[wall].push({ ...art, wall, index });
}
const loader = new THREE.TextureLoader();
function updateLoad() {
  const done = loaded + failed;
  $('#load-status').textContent = done < artworks.length ?
    'Chargement : ' + done + '/' + artworks.length :
    loaded + ' œuvre(s) chargée(s)' + (failed ? ' · ' + failed + ' image(s) introuvable(s)' : '');
  if (failed) $('#notice').textContent = 'Certaines images sont introuvables. Vérifie leurs chemins dans visite.js.';
}
function errorTexture(title) {
  const c = document.createElement('canvas'); c.width=768; c.height=512;
  const ctx = c.getContext('2d');
  ctx.fillStyle='#e7e5df'; ctx.fillRect(0,0,768,512);
  ctx.fillStyle='#4f514c'; ctx.font='32px Arial'; ctx.textAlign='center';
  ctx.fillText('Image introuvable',384,235); ctx.font='22px Arial';
  ctx.fillText(title.slice(0,42),384,280);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
function addArtwork(art, slot, slotSize) {
  const maxW = Math.min(Math.max(.1, Number(art.width) || 2.7), slotSize*.76);
  const maxH = Math.min(Math.max(.1, Number(art.height) || 2.1), 2.6);
  const y = THREE.MathUtils.clamp(Number(art.y) || 2.05, maxH/2+.35, room.height-maxH/2-.45);
  const transform = {
    front: {p:[slot,y,8.94], ry:Math.PI},
    back: {p:[-slot,y,-8.94], ry:0},
    left: {p:[-11.94,y,-slot], ry:Math.PI/2},
    right: {p:[11.94,y,slot], ry:-Math.PI/2}
  }[art.wall];
  const group = new THREE.Group();
  group.position.set(...transform.p); group.rotation.y=transform.ry;
  scene.add(group);
  // Support discret : suit exactement la taille de l'œuvre.
  const support = new THREE.Mesh(new THREE.BoxGeometry(1,1,.045), matte(0xe4e1d8));
  support.position.z=-.024; group.add(support);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xe7e5df, toneMapped:false}));
  group.add(mesh);
  const info = {art, mesh, group, width:maxW, height:maxH, ready:false};
  mesh.userData.info=info;
  function fit(texture, aspect, ready) {
    const w=Math.min(maxW,maxH*aspect), h=w/aspect;
    mesh.scale.set(w,h,1);
    support.scale.set(w+.025,h+.025,1);
    mesh.material.dispose();
    mesh.material = new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
    Object.assign(info,{width:w,height:h,ready});
    if(ready) selectable.push(mesh);
  }
  mesh.scale.set(maxW,maxH,1);
  support.scale.set(maxW,maxH,1);
  if (!art.image) { failed++; fit(errorTexture(art.title||'Œuvre'),1.5,false); updateLoad(); return; }
  loader.load(art.image, texture => {
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const img=texture.image;
    fit(texture,img.width/img.height,true);
    loaded++; updateLoad();
  }, undefined, () => {
    failed++; fit(errorTexture(art.title||'Œuvre'),1.5,false); updateLoad();
    console.warn('Image introuvable :',art.image);
  });
}
for(const wall of walls) {
  const list=byWall[wall];
  const length=(wall==='front'||wall==='back')?room.width:room.depth;
  const usable=length-3, slotSize=usable/Math.max(1,list.length);
  list.forEach((art,i)=>addArtwork(art,-usable/2+slotSize*(i+.5),slotSize));
}
updateLoad();

function clearKeys(){ keyState.clear(); velocity.set(0,0,0); }
function pause(){
  if(mode!=='walking') return;
  mode='paused'; clearKeys(); welcome.hidden=false; crosshair.hidden=true; hint.hidden=true;
  enter.textContent='Reprendre la visite';
}
function startWalking(){
  if(mode!=='paused') return;
  try {
    const request=canvas.requestPointerLock();
    if(request?.catch) request.catch(()=>{ $('#notice').textContent='Le navigateur a refusé la capture de souris. Réessaie.'; });
  } catch(error) { $('#notice').textContent='Capture de souris indisponible.'; }
}
enter.disabled=false; enter.textContent='Entrer dans la galerie';
enter.addEventListener('click',startWalking);
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas && mode==='paused'){
    mode='walking'; welcome.hidden=true; crosshair.hidden=false;
  } else if(document.pointerLockElement!==canvas && mode==='walking') pause();
});
document.addEventListener('pointerlockerror',()=>{ $('#notice').textContent='Impossible de capturer la souris. Essaie Chrome ou Edge.'; });
document.addEventListener('mousemove',e=>{
  if(mode!=='walking'||document.pointerLockElement!==canvas) return;
  euler.setFromQuaternion(camera.quaternion);
  euler.y-=e.movementX*.0018; euler.x-=e.movementY*.0018;
  euler.x=THREE.MathUtils.clamp(euler.x,-Math.PI/2+.03,Math.PI/2-.03);
  camera.quaternion.setFromEuler(euler);
});
function aimedArtwork(){
  camera.updateMatrixWorld(); scene.updateMatrixWorld();
  raycaster.setFromCamera(center,camera);
  const hit=raycaster.intersectObjects(selectable,false)[0];
  return hit?.object.userData.info||null;
}
function poseLooking(position, target) {
  const mat=new THREE.Matrix4().lookAt(position,target,worldUp);
  return new THREE.Quaternion().setFromRotationMatrix(mat);
}
function animateTo(position,quaternion,fov,onEnd,duration=850){
  transition={ start:performance.now(),duration,fromPos:camera.position.clone(),
    fromRot:camera.quaternion.clone(),fromFov:camera.fov,position,quaternion,fov,onEnd };
}
function fitParameters(){
  // Marges généreuses pour que le tableau entier reste visible, même avec les commandes.
  const vertical=Math.max(0.2,Math.tan(THREE.MathUtils.degToRad(50/2)));
  fitDistance=Math.max(selected.height/(2*vertical*.56),selected.width/(2*vertical*camera.aspect*.82),.75);
  fitFov=50;
  // En format très étroit, éviter de reculer au-delà du mur opposé.
  fitDistance=Math.min(fitDistance,room.depth-2);
}
function inspect(info){
  if(mode!=='walking'||!info?.ready) return;
  selected=info;
  saved={position:camera.position.clone(),rotation:camera.quaternion.clone(),fov:camera.fov};
  mode='approaching'; clearKeys(); crosshair.hidden=true; hint.hidden=true;
  if(document.pointerLockElement===canvas) document.exitPointerLock();
  const target=info.group.position.clone();
  const normal=new THREE.Vector3(0,0,1).applyQuaternion(info.group.quaternion);
  fitParameters(); zoom=1; panX=panY=0;
  const position=target.clone().addScaledVector(normal,fitDistance);
  animateTo(position,poseLooking(position,target),fitFov,()=>{
    mode='inspecting'; panel.hidden=false;
    $('#art-title').textContent=info.art.title||'Œuvre';
    $('#art-description').textContent=info.art.description||'';
    updateZoomUI();
  });
}
function updateZoomUI(){ $('#zoom-level').textContent=Math.round(zoom*100)+' %'; }
function viewTarget(){
  const right=new THREE.Vector3(1,0,0).applyQuaternion(selected.group.quaternion);
  return selected.group.position.clone().addScaledVector(right,panX).addScaledVector(worldUp,panY);
}
function applyZoom(immediate=false){
  if(mode!=='inspecting')return;
  const normal=new THREE.Vector3(0,0,1).applyQuaternion(selected.group.quaternion);
  const target=viewTarget(), position=target.clone().addScaledVector(normal,fitDistance);
  const fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(fitFov/2))/zoom));
  const rotation=poseLooking(position,target);
  if(immediate){ transition=null; camera.position.copy(position); camera.quaternion.copy(rotation); camera.fov=fov; camera.updateProjectionMatrix(); }
  else animateTo(position,rotation,fov,null,170);
  updateZoomUI();
}
function setZoom(value){
  if(mode!=='inspecting') return;
  zoom=THREE.MathUtils.clamp(value,1,5);
  if(zoom===1)panX=panY=0;
  applyZoom();
}
$('#zoom-in').onclick=()=>setZoom(zoom*1.25);
$('#zoom-out').onclick=()=>setZoom(zoom/1.25);
$('#zoom-reset').onclick=()=>{panX=panY=0;setZoom(1);};
canvas.addEventListener('wheel',e=>{
  if(mode!=='inspecting')return;
  e.preventDefault(); setZoom(zoom*Math.exp(-e.deltaY*.0018));
},{passive:false});
let drag=null;
canvas.addEventListener('pointerdown',e=>{
  if(mode==='walking'&&e.button===0){inspect(aimedArtwork());return;}
  if(mode==='inspecting'&&zoom>1&&e.button===0){ drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId); }
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||mode!=='inspecting')return;
  const metersPerPixel=2*fitDistance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/innerHeight;
  panX=THREE.MathUtils.clamp(panX-(e.clientX-drag.x)*metersPerPixel,-selected.width/2,selected.width/2);
  panY=THREE.MathUtils.clamp(panY+(e.clientY-drag.y)*metersPerPixel,-selected.height/2,selected.height/2);
  drag={x:e.clientX,y:e.clientY}; applyZoom(true);
});
for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{drag=null;});
function leaveInspection(){
  if(!saved||!['approaching','inspecting'].includes(mode))return;
  mode='returning'; panel.hidden=true; drag=null;
  animateTo(saved.position,saved.rotation,saved.fov,()=>{
    selected=null;saved=null;mode='paused';welcome.hidden=false;enter.textContent='Reprendre la visite';
  });
}
$('#back-room').onclick=leaveInspection;
document.addEventListener('keydown',e=>{
  if(mode==='walking'){
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
    keyState.add(e.code); if(e.code==='KeyE'&&!e.repeat)inspect(aimedArtwork());
  }else if(e.code==='Escape') leaveInspection();
});
document.addEventListener('keyup',e=>keyState.delete(e.code));
window.addEventListener('blur',clearKeys);
function move(dt){
  const f=Number(keyState.has('KeyW')||keyState.has('ArrowUp'))-Number(keyState.has('KeyS')||keyState.has('ArrowDown'));
  const s=Number(keyState.has('KeyD')||keyState.has('ArrowRight'))-Number(keyState.has('KeyA')||keyState.has('ArrowLeft'));
  const forward=new THREE.Vector3(); camera.getWorldDirection(forward);forward.y=0;forward.normalize();
  const right=new THREE.Vector3().crossVectors(forward,worldUp).normalize();
  const target=new THREE.Vector3().addScaledVector(forward,f).addScaledVector(right,s);
  if(target.lengthSq()>0)target.normalize().multiplyScalar(3.5);
  velocity.lerp(target,1-Math.exp(-dt*(target.lengthSq()?9:13)));
  camera.position.addScaledVector(velocity,dt);
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-11.2,11.2);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,-8.2,8.2);
  camera.position.y=1.65;
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;
  if(transition){
    const t=transition, p=Math.min(1,(now-t.start)/t.duration), ease=p*p*(3-2*p);
    camera.position.lerpVectors(t.fromPos,t.position,ease);
    camera.quaternion.slerpQuaternions(t.fromRot,t.quaternion,ease);
    camera.fov=THREE.MathUtils.lerp(t.fromFov,t.fov,ease);camera.updateProjectionMatrix();
    if(p===1){transition=null;t.onEnd?.();}
  }
  if(mode==='walking'){
    move(dt);
    const info=aimedArtwork();hint.hidden=!info;
    if(info)hint.textContent=(info.art.title||'Œuvre')+' — E ou clic pour examiner';
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  if(mode==='inspecting'){fitParameters();applyZoom(true);}
});
