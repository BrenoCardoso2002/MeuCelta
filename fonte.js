import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {ColladaLoader} from 'three/examples/jsm/loaders/ColladaLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {gunzipSync, strFromU8} from 'fflate';
import {assemble} from './extras.js';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3,6,-4); scene.add(sun);
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49; // nao passa por baixo do chao
controls.autoRotateSpeed = 0.9;

/* materiais pelo nome que veio do SketchUp */
const paint = new THREE.MeshPhysicalMaterial({name:'Matte__FFFFFFFF_pintura', color:0xb9bec4, metalness:0.75, roughness:0.32, clearcoat:1, clearcoatRoughness:0.04, side:THREE.DoubleSide});
function upgrade(old){
  const n = old.name, base = {name:n, color:old.color, side:THREE.DoubleSide};
  if(n.startsWith('Matte__FFFFFFFF')) return paint;
  if(n.startsWith('Translucent_Glass')) return new THREE.MeshPhysicalMaterial({...base, color:n.endsWith('Green') ? 0xdfe8f0 : 0x2a333b, metalness:0.2, roughness:0.03, transparent:true, opacity:0.45, depthWrite:false});
  if(n === 'Matte__FF141414') return new THREE.MeshStandardMaterial({...base, color:0x0c0c0d, roughness:0.72, envMapIntensity:0.5});
  if(n === '__auto_4') return new THREE.MeshStandardMaterial({...base, color:0xc4c6ca, metalness:0.95, roughness:0.28});
  if(n.startsWith('vehiclelights') || n === '__auto_7') return new THREE.MeshPhysicalMaterial({...base, roughness:0.08, clearcoat:1});
  return new THREE.MeshStandardMaterial({...base, metalness:0.25, roughness:0.4});
}

function loadCar(){
  const bytes = Uint8Array.from(atob(window.REALISTA), c => c.charCodeAt(0));
  const car = new ColladaLoader().parse(strFromU8(gunzipSync(bytes)), '').scene;
  const done = new Map();
  const convert = m => done.get(m) || done.set(m, upgrade(m)).get(m);
  car.traverse(o => {
    if(o.isLine || o.isLight || o.isCamera) o.visible = false;
    if(o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
  });
  return car;
}

/* sombra suave desenhada num canvas */
function shadow(w, d, stops, y){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), grad = g.createRadialGradient(128,128,0,128,128,128);
  stops.forEach(([p,color]) => grad.addColorStop(p,color)); g.fillStyle = grad; g.fillRect(0,0,256,256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w,d), new THREE.MeshBasicMaterial({map:tex, transparent:true, depthWrite:false, toneMapped:false}));
  m.rotation.x = -Math.PI/2; m.position.y = y; scene.add(m);
}

let rig = null;
const target = new THREE.Vector3(), size = new THREE.Vector3();
let flight = null;
const views = {geral:[1,0.34,-1], frente:[0,0.16,-1], lado:[1,0.1,0], traseira:[-0.55,0.28,1]};
function viewPosition(name){
  const aspect = innerWidth/innerHeight, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const radius = size.length()/2;
  const dist = radius / (tan * Math.min(aspect, 1.45)) * 1.05;
  return new THREE.Vector3(...views[name]).normalize().multiplyScalar(dist).add(target);
}
function go(name, instant){
  const to = viewPosition(name);
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === name));
  if(instant){ camera.position.copy(to); controls.target.copy(target); return; }
  // gira em volta do carro em vez de atravessar ele
  const a = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
  const b = new THREE.Spherical().setFromVector3(to.clone().sub(target));
  b.theta = a.theta + Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta));
  flight = {t0:performance.now(), a, b, from:controls.target.clone()};
}
function spin(on){ controls.autoRotate = on; $('spin').classList.toggle('on', on); }

function resize(){ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight;
  // com o painel a direita, desloca o carro um pouco para a esquerda
  // no celular, sobe o carro quando a gaveta de controles esta aberta
  document.body.style.setProperty('--dock', document.querySelector('.dock').offsetHeight + 'px');
  const open = document.body.classList.contains('open');
  camera.setViewOffset(innerWidth, innerHeight, innerWidth > 900 ? 105 : 0, innerWidth > 900 ? 0 : open ? innerHeight*0.2 : 0, innerWidth, innerHeight);
  camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
$('menu').onclick = () => {
  const open = document.body.classList.toggle('open');
  $('menu').setAttribute('aria-expanded', open); $('menu').textContent = open ? 'Fechar' : 'Luzes e portas';
  resize();
};

/* O "E" do emblema VHCE vem preto (mesmo material dos pneus); no carro real ele e verde.
   Separa so os triangulos dentro da caixa da letra e pinta. */
function greenE(car){
  const area = new THREE.Box3(new THREE.Vector3(0.543,0.724,2.236), new THREE.Vector3(0.581,0.752,2.262));
  const points = [];
  car.traverse(o => {
    if(!o.isMesh) return;
    const p = o.geometry.attributes.position;
    for(let i = 0; i + 2 < p.count; i += 3){
      const tri = [0,1,2].map(k => new THREE.Vector3().fromBufferAttribute(p, i+k).applyMatrix4(o.matrixWorld));
      const m = [o.material].flat()[o.geometry.groups.find(g => i >= g.start && i < g.start+g.count)?.materialIndex ?? 0];
      if(m?.name !== 'Matte__FF141414' || !tri.every(v => area.containsPoint(v))) continue;
      points.push(...tri);
      for(const k of [1,2]) p.setXYZ(i+k, p.getX(i), p.getY(i), p.getZ(i)); // apaga o original
      p.needsUpdate = true;
    }
  });
  const g = new THREE.BufferGeometry().setFromPoints(points); g.computeVertexNormals();
  const green = new THREE.Mesh(g, new THREE.MeshStandardMaterial({name:'emblema_verde', color:0x13a538, metalness:0.3, roughness:0.35, side:THREE.DoubleSide}));
  green.applyMatrix4(new THREE.Matrix4().copy(car.matrixWorld).invert()); car.add(green); car.updateMatrixWorld(true);
}

function start(){
  const car = loadCar();
  car.updateMatrixWorld(true);
  const box = new THREE.Box3();
  car.traverse(o => o.isMesh && box.expandByObject(o));
  const c = box.getCenter(new THREE.Vector3()); box.getSize(size);
  car.position.sub(new THREE.Vector3(c.x, box.min.y, c.z)); // centraliza e apoia no chao
  car.updateMatrixWorld(true);
  greenE(car);
  const meshes = []; car.traverse(o => o.isMesh && o.visible && meshes.push(o));
  scene.updateMatrixWorld(true);
  rig = assemble(scene, meshes);
  target.set(0, size.y*0.42, 0);
  shadow(size.z*2.6, size.z*2.6, [[0,'rgba(120,135,160,.35)'],[0.55,'rgba(70,80,100,.16)'],[1,'rgba(0,0,0,0)']], -0.004);
  shadow(size.x*1.55, size.z*1.3, [[0,'rgba(0,0,0,.85)'],[0.55,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']], 0.001);
  const nomes = {life:['Life','2006–2011'], '2012':['','2012']};
  const buttons = [...document.querySelectorAll('[data-version]')];
  const choose = v => {
    rig.setVersion(v);
    buttons.forEach(b => b.classList.toggle('on', b.dataset.version === v));
    $('title').innerHTML = '<b>Celta</b> ' + (nomes[v][0] ? nomes[v][0] : nomes[v][1]);
    $('years').textContent = nomes[v][0] ? 'Geração ' + nomes[v][1] : 'Frente reestilizada';
  };
  buttons.forEach(b => b.onclick = () => choose(b.dataset.version));
  choose('life');
  go('geral', true); spin(true);
  renderer.setAnimationLoop(() => {
    if(flight){
      const k = Math.min(1, (performance.now() - flight.t0)/800), e = k*k*(3-2*k), {a,b,from} = flight;
      controls.target.lerpVectors(from, target, e);
      camera.position.setFromSphericalCoords(a.radius+(b.radius-a.radius)*e, a.phi+(b.phi-a.phi)*e, a.theta+(b.theta-a.theta)*e).add(controls.target);
      if(k === 1) flight = null;
    }
    rig.update(); controls.update(); renderer.render(scene, camera);
  });
  $('loading').classList.add('gone');
}

/* clicar direto na porta, capo ou tampa tambem abre e fecha */
const picker = new THREE.Raycaster();
const panelUnder = e => { if(!rig) return; picker.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2), camera); return rig.panelAt(picker); };
let down = null;
renderer.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
renderer.domElement.addEventListener('pointerup', e => {
  if(e.button !== 0 || !down || Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 5) return;
  const name = panelUnder(e); if(name){ spin(false); rig.toggle(name); }
});
renderer.domElement.addEventListener('pointermove', e => { if(!e.buttons) renderer.domElement.style.cursor = panelUnder(e) ? 'pointer' : ''; });

controls.addEventListener('start', () => { flight = null; spin(false); document.querySelectorAll('[data-view]').forEach(b => b.classList.remove('on')); });
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
  // clicar em Lado de novo, ja estando nele, mostra o outro lado
  if(b.dataset.view === 'lado' && b.classList.contains('on')) views.lado[0] *= -1;
  spin(false); go(b.dataset.view);
});
document.querySelectorAll('[data-color]').forEach(b => {
  b.style.background = b.dataset.color;
  b.onclick = () => {
    paint.color.set(b.dataset.color);
    paint.metalness = +(b.dataset.metal ?? 0.45);
    document.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('on', x === b));
    $('colorName').textContent = b.title;
  };
});
$('spin').onclick = () => spin(!controls.autoRotate);
setTimeout(() => { try { start(); } catch(e) { console.error(e); $('loading').textContent = 'Não consegui carregar o carro: ' + e.message; } }, 60);
