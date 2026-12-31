import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {ColladaLoader} from 'three/examples/jsm/loaders/ColladaLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {gunzipSync, strFromU8} from 'fflate';
import {assemble} from './extras.js';
import {LIFT, VAO_FABRICA, VAO_MINIMO} from './altura.js';
import {PECAS} from './mods.js';

const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.debug.checkShaderErrors = false; // a checagem trava a abertura esperando a placa de video
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3,6,-4); scene.add(sun);
const camera = new THREE.PerspectiveCamera(30, 1, 0.25, 80);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49; // nao passa por baixo do chao
controls.autoRotateSpeed = 0.9;

/* materiais pelo nome que veio do SketchUp */
/* o avesso da lataria (o lado virado para a cabine) aparece como acabamento cinza, nao na cor do carro.
   A conta usa as coordenadas da propria peca, entao vale tambem com a porta aberta. */
const fechado = {value:true}; // visto de fora com tudo fechado
function insideFace(shader){
  shader.uniforms.uFechado = fechado;
  shader.vertexShader = 'varying vec3 vPeca;\nvarying vec3 vOlho;\n' + shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vPeca = position; vOlho = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
  shader.fragmentShader = 'uniform bool uFechado;\nvarying vec3 vPeca;\nvarying vec3 vOlho;\n' + shader.fragmentShader.replace('#include <dithering_fragment>',
    `#include <dithering_fragment>
     if(abs(vPeca.x) < 0.9 && vPeca.y > 0.22 && vPeca.y < 1.75 && (vPeca.z > -1.06 || (vPeca.z > -1.32 && vPeca.y > 0.62 && vPeca.y < 1.1 && abs(vPeca.x) < 0.76)) && vPeca.z < 2.3 && !(vPeca.z > 1.45 && vPeca.y > 0.6)
        // nas frestas das portas o cinza virava pontinhos no celular: ali fica a cor do carro
        && !(uFechado && (vPeca.y < 1.0 || abs(vPeca.x) > 0.62))){
       vec3 n = normalize(cross(dFdx(vPeca), dFdy(vPeca)));
       if(dot(n, vOlho - vPeca) * dot(n, vec3(0.0, 0.95, 0.3) - vPeca) > 0.0)
         gl_FragColor = vec4(vec3(0.17, 0.176, 0.19) * (0.65 + 0.5*abs(dot(n, vec3(0.3, 0.8, 0.5)))), 1.0);
     }`);
}
const paint = new THREE.MeshPhysicalMaterial({name:'Matte__FFFFFFFF_pintura', color:0xb9bec4, metalness:0.75, roughness:0.32, clearcoat:1, clearcoatRoughness:0.04, side:THREE.DoubleSide});
paint.onBeforeCompile = insideFace;
const glasses = [];
const glass = opacity => glasses.forEach(m => m.opacity = opacity);
function upgrade(old){
  const n = old.name, base = {name:n, color:old.color, side:THREE.DoubleSide};
  if(n.startsWith('Matte__FFFFFFFF')) return paint;
  if(n.startsWith('Translucent_Glass')) return glasses[glasses.push(new THREE.MeshPhysicalMaterial({...base, color:n.endsWith('Green') ? 0xdfe8f0 : 0x2a333b, metalness:0.2, roughness:0.03, transparent:true, opacity:0.45, depthWrite:false})) - 1];
  if(n === 'Matte__FF141414') return new THREE.MeshStandardMaterial({...base, color:0x0c0c0d, roughness:0.72, envMapIntensity:0.5, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:4});
  if(n === '__auto_4') return new THREE.MeshStandardMaterial({...base, color:0xc4c6ca, metalness:0.95, roughness:0.28});
  if(n.startsWith('vehiclelights') || n === '__auto_7') return new THREE.MeshPhysicalMaterial({...base, roughness:0.08, clearcoat:1});
  return new THREE.MeshStandardMaterial({...base, metalness:0.25, roughness:0.4});
}

async function unpack(){
  const raw = atob(window.REALISTA), bytes = new Uint8Array(raw.length);
  for(let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  delete window.REALISTA; // solta os 6 MB do texto
  if(!window.DecompressionStream) return strFromU8(gunzipSync(bytes)); // navegador antigo
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
function loadCar(xml){
  const car = new ColladaLoader().parse(xml, '').scene;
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

/* tres modos: o carro original, o modificado pronto (so muda a roda e a cor da antena)
   e o montado, em que cada item liga e desliga */
let modo = 'original', rodaPronta = 'grafite';
const ALTURA_MOD = -8.5; // cm em relacao ao original: uns 2 cm entre o pneu e o para-lama
const montagem = {pecas:new Set(), wheel:'original', antenna:'original', altura:0};
const atual = () => modo === 'original' ? {pecas:new Set(), wheel:'original', antenna:'original', altura:0}
  : modo === 'mod' ? {pecas:new Set(PECAS), wheel:rodaPronta, antenna:'tubarao', altura:ALTURA_MOD} : montagem;

const cm = v => v.toLocaleString('pt-BR', {maximumFractionDigits:1});
/* sobe ou desce o carro e diz quanto fica do chao */
function altura(v){
  rig.setAltura(v);
  const vao = VAO_FABRICA + v;
  $('ride').value = v; $('vao').textContent = cm(vao) + ' cm do chão';
  $('delta').textContent = v ? cm(Math.abs(v)) + ' cm ' + (v < 0 ? 'mais baixo' : 'mais alto') : 'altura original';
  $('lei').hidden = vao >= VAO_MINIMO;
  $('igual').hidden = v !== ALTURA_MOD;
  redesenhar();
}
const rigs = {};
let busy = false, rig = null, allMeshes = null, version = 'life', fin = ['#101114', 0.45];
const target = new THREE.Vector3(), size = new THREE.Vector3();
let flight = null;
const views = {geral:[1,0.34,-1], frente:[0,0.16,-1], lado:[1,0.1,0], traseira:[-0.55,0.28,1]};
function viewPosition(name){
  const aspect = innerWidth/innerHeight, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const radius = size.length()/2;
  const dist = radius / (tan * Math.min(aspect, 1.45)) * (aspect < 0.8 ? 0.92 : 1.05); // em pe o carro ocupa a largura toda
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

/* so desenha quando algo muda: parado, o celular descansa (menos calor, menos engasgo) */
let sujo = 3;
const redesenhar = () => { sujo = 3; };
for(const t of ['pointerdown','pointerup','click','keydown','wheel']) addEventListener(t, redesenhar, {capture:true, passive:true});
addEventListener('pointermove', e => e.buttons && redesenhar(), {capture:true, passive:true});
document.addEventListener('visibilitychange', redesenhar);
renderer.domElement.addEventListener('webglcontextrestored', redesenhar);
controls.addEventListener('change', redesenhar);

function resize(){
  redesenhar();
  if(seat){ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); return; } renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight;
  // com o painel a direita, desloca o carro um pouco para a esquerda
  // no celular, sobe o carro quando a gaveta de controles esta aberta
  const dock = document.querySelector('.dock').offsetHeight;
  document.body.style.setProperty('--dock', dock + 'px');
  const open = !document.body.classList.contains('no-panel') && !document.body.classList.contains('clean');
  const wide = innerWidth > 900;
  const cls = document.body.classList, lifted = !cls.contains('clean') && (!cls.contains('no-panel') || !cls.contains('no-dock'));
  camera.setViewOffset(innerWidth, innerHeight, wide && open ? 105 : 0, !wide && lifted ? innerHeight*0.12 : 0, innerWidth, innerHeight);
  camera.updateProjectionMatrix(); }

/* menus que dao para esconder */
if(innerWidth <= 900) document.body.classList.add('no-panel');
function chrome(){
  const cls = document.body.classList;
  $('tPanel').setAttribute('aria-pressed', !cls.contains('no-panel')); $('tDock').setAttribute('aria-pressed', !cls.contains('no-dock'));
  $('tClean').textContent = cls.contains('clean') ? '☰ Mostrar menus' : '✕ Esconder tudo';
  resize();
}
// no celular so cabe um menu por vez: abrir um fecha o outro
function menu(own, other){ const cls = document.body.classList; if(!cls.toggle(own) && innerWidth <= 900) cls.add(other); chrome(); }
$('tPanel').onclick = () => menu('no-panel', 'no-dock');
$('tDock').onclick = () => menu('no-dock', 'no-panel');
$('tClean').onclick = () => { document.body.classList.toggle('clean'); chrome(); };

/* ver de dentro, sentado em cada banco: a camera fica parada e voce arrasta para olhar */
const SEATS = {motorista:[-0.345,1.30,0.20], passageiro:[0.345,1.30,0.20], trasE:[-0.34,1.27,1.02], trasD:[0.34,1.27,1.02]};
let seat = null, yaw = 0, pitch = 0, before = '';
const dome = new THREE.PointLight(0xfff0dc, 0, 3, 1.5); dome.position.set(0,1.42 + LIFT,0.3); scene.add(dome);
function enter(name){
  if(!rig) return;
  if(!seat){ // entrando: tira os menus da frente (dao para chamar de volta)
    before = document.body.className; document.body.classList.add('no-dock');
    document.body.classList.toggle('no-panel', modo !== 'montar'); // montando, a lista de itens vem junto
    if(modo === 'montar') document.querySelector('[data-tab="pecas"]').click();
    chrome(); }
  seat = name; yaw = 0; pitch = -0.22; flight = null; spin(false); controls.enabled = false;
  camera.clearViewOffset(); camera.fov = innerWidth < innerHeight ? 88 : 68; camera.near = 0.03; dome.intensity = 0.7; glass(0.16);
  document.body.classList.add('inside');
  document.querySelectorAll('[data-seat]').forEach(b => b.classList.toggle('on', b.dataset.seat === name));
  document.querySelectorAll('[data-view]').forEach(b => b.classList.remove('on'));
  resize();
}
function leave(){
  if(!seat) return;
  seat = null; controls.enabled = true; camera.fov = 30; camera.near = 0.25; dome.intensity = 0; glass(0.45);
  document.body.className = before; chrome(); go('geral', true);
}
$('enter').onclick = () => enter('motorista');
$('leave').onclick = leave;
document.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => enter(b.dataset.seat));
addEventListener('keydown', e => e.key === 'Escape' && leave());
const fingers = new Map();
const zoomSeat = k => { camera.fov = Math.max(35, Math.min(95, camera.fov*k)); camera.updateProjectionMatrix(); };
renderer.domElement.addEventListener('wheel', e => { if(seat) zoomSeat(e.deltaY > 0 ? 1.07 : 0.93); }, {passive:true});
renderer.domElement.addEventListener('pointerdown', e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); renderer.domElement.setPointerCapture(e.pointerId); });
for(const t of ['pointerup','pointercancel']) renderer.domElement.addEventListener(t, e => fingers.delete(e.pointerId));
renderer.domElement.addEventListener('pointermove', e => {
  const last = fingers.get(e.pointerId); if(!seat || !last) return;
  const dx = e.clientX - last[0], dy = e.clientY - last[1];
  if(fingers.size > 1){ // pinca
    const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
    zoomSeat(Math.hypot(last[0]-other[0], last[1]-other[1]) / Math.max(1, Math.hypot(e.clientX-other[0], e.clientY-other[1])));
  } else {
    const k = THREE.MathUtils.degToRad(camera.fov) / innerHeight;
    yaw += dx*k; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy*k));
  }
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
});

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

function start(xml){
  const car = loadCar(xml);
  car.updateMatrixWorld(true);
  const box = new THREE.Box3();
  car.traverse(o => o.isMesh && box.expandByObject(o));
  const c = box.getCenter(new THREE.Vector3()); box.getSize(size);
  car.position.sub(new THREE.Vector3(c.x, box.min.y, c.z)); // centraliza e apoia no chao
  car.updateMatrixWorld(true);
  greenE(car);
  const meshes = []; car.traverse(o => o.isMesh && o.visible && meshes.push(o));
  scene.updateMatrixWorld(true);
  rig = rigs[4] = assemble(scene, meshes);
  allMeshes = meshes;
  target.set(0, size.y*0.42 + LIFT*0.6, 0);
  shadow(size.z*2.6, size.z*2.6, [[0,'rgba(120,135,160,.35)'],[0.55,'rgba(70,80,100,.16)'],[1,'rgba(0,0,0,0)']], -0.004);
  shadow(size.x*1.55, size.z*1.3, [[0,'rgba(0,0,0,.85)'],[0.55,'rgba(0,0,0,.6)'],[1,'rgba(0,0,0,0)']], 0.001);
  const nomes = {life:['Life','2006–2011'], '2012':['','2012']};
  const buttons = [...document.querySelectorAll('[data-version]')];
  const choose = v => {
    version = v; rig.setVersion(v); aplicar();
    buttons.forEach(b => b.classList.toggle('on', b.dataset.version === v));
    $('title').innerHTML = '<b>Celta</b> ' + (nomes[v][0] ? nomes[v][0] : nomes[v][1]);
    $('years').textContent = (nomes[v][0] ? 'Geração ' + nomes[v][1] : 'Frente reestilizada') + ' · ' + rig.doors + ' portas';
  };
  document.querySelectorAll('[data-doors]').forEach(b => b.onclick = () => {
    const doors = +b.dataset.doors;
    document.querySelectorAll('[data-doors]').forEach(x => x.classList.toggle('on', x === b));
    if(busy || doors === rig.doors) return;
    rig.show(false);
    const swap = () => {
      if(rigs[doors]){ rig = rigs[doors]; rig.show(true); } else rig = rigs[doors] = assemble(scene, allMeshes, doors);
      choose(version);
    };
    if(rigs[doors]) return swap();
    // primeira vez: o carro some e a rodinha gira enquanto monta (ela gira mesmo com a pagina ocupada)
    busy = true; $('wait').hidden = false;
    requestAnimationFrame(() => setTimeout(() => {
      try{ swap(); rig.update(); renderer.render(scene, camera); } finally { busy = false; $('wait').hidden = true; redesenhar(); }
    }, 30));
  });
  buttons.forEach(b => b.onclick = () => choose(b.dataset.version));
  document.querySelectorAll('[data-fin]').forEach(b => {
    b.style.background = b.dataset.fin;
    b.onclick = () => {
      fin = [b.dataset.fin, +(b.dataset.metal ?? 0.45)]; aplicar();
      document.querySelectorAll('[data-fin]').forEach(x => x.classList.toggle('on', x === b));
    };
  });
  document.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => {
    modo = b.dataset.mod;
    if(modo === 'montar'){ // abre a lista de itens
      document.body.classList.remove('no-panel', 'clean');
      if(innerWidth <= 900) document.body.classList.add('no-dock');
      chrome(); document.querySelector('[data-tab="pecas"]').hidden = false; document.querySelector('[data-tab="pecas"]').click();
    }
    aplicar();
  });
  document.querySelectorAll('[data-antenna]').forEach(b => b.onclick = () => { montagem.antenna = b.dataset.antenna; aplicar(); });
  document.querySelectorAll('[data-peca]').forEach(b => b.onclick = () => {
    const p = b.dataset.peca;
    if(!montagem.pecas.delete(p)) montagem.pecas.add(p);
    aplicar();
  });
  choose('life');
  go('geral', true); spin(true);
  renderer.setAnimationLoop(() => {
    if(flight){
      const k = Math.min(1, (performance.now() - flight.t0)/800), e = k*k*(3-2*k), {a,b,from} = flight;
      controls.target.lerpVectors(from, target, e);
      camera.position.setFromSphericalCoords(a.radius+(b.radius-a.radius)*e, a.phi+(b.phi-a.phi)*e, a.theta+(b.theta-a.theta)*e).add(controls.target);
      if(k === 1) flight = null;
    }
    fechado.value = rig.update() && !seat;
    if(flight || rig.vivo()) redesenhar();
    // longe do carro, afasta o plano de corte: no celular a profundidade tem pouca precisao
    // e o acabamento de dentro vazava pela lataria em pontinhos
    if(!seat){ const near = Math.max(0.25, camera.position.distanceTo(controls.target) - 6); if(Math.abs(near - camera.near) > 0.05){ camera.near = near; camera.updateProjectionMatrix(); } }
    if(seat){ camera.position.set(...SEATS[seat]); camera.position.y += LIFT + atual().altura/100; camera.rotation.set(pitch, yaw, 0, 'YXZ'); } else controls.update();
    if(sujo > 0){ sujo--; renderer.render(scene, camera); }
  });
  chrome();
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
addEventListener('resize', resize);

/* botoes de secao: abre as opcoes de uma e esconde as outras */
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  const menu = b.closest('.dock,.panel');
  menu.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
  menu.querySelectorAll('[data-sec]').forEach(s => s.hidden = s.dataset.sec !== b.dataset.tab);
  resize();
});
// testar o clique no carro inteiro custa dezenas de ms: so quando o mouse para
let parou = 0;
renderer.domElement.addEventListener('pointermove', e => {
  clearTimeout(parou);
  if(!e.buttons && e.pointerType === 'mouse') parou = setTimeout(() => renderer.domElement.style.cursor = panelUnder(e) ? 'pointer' : '', 140);
});

controls.addEventListener('start', () => { flight = null; spin(false); document.querySelectorAll('[data-view]').forEach(b => b.classList.remove('on')); });
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
  // clicar em Lado de novo, ja estando nele, mostra o outro lado
  if(b.dataset.view === 'lado' && b.classList.contains('on')) views.lado[0] *= -1;
  leave(); spin(false); go(b.dataset.view);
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
$('ride').oninput = () => { if(rig){ montagem.altura = +$('ride').value; altura(montagem.altura); } };
$('rideReset').onclick = () => { if(rig){ montagem.altura = 0; altura(0); } };
document.querySelectorAll('[data-wheel]').forEach(b => b.onclick = () => {
  if(modo === 'mod') rodaPronta = b.dataset.wheel; else montagem.wheel = b.dataset.wheel;
  aplicar();
});
/* poe no carro o que o modo atual manda e mostra so os controles que valem nele */
function aplicar(){
  if(!rig) return;
  const a = atual(), marca = (sel, f) => document.querySelectorAll(sel).forEach(b => { const on = f(b); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  rig.setMods(a.pecas); rig.setWheel(a.wheel); rig.setAntenna(a.antenna, ...fin); altura(a.altura);
  marca('[data-mod]', b => b.dataset.mod === modo);
  marca('[data-peca]', b => a.pecas.has(b.dataset.peca));
  marca('[data-wheel]', b => b.dataset.wheel === a.wheel);
  marca('[data-antenna]', b => b.dataset.antenna === a.antenna);
  document.querySelectorAll('[data-antenna]').forEach(b => b.hidden = modo !== 'montar');
  $('finColors').hidden = a.antenna !== 'tubarao';
  for(const [tab, some, volta] of [['rodas', modo === 'original', 'cor'], ['antena', modo === 'original', 'cor'], ['pecas', modo !== 'montar', 'luzes'], ['altura', modo !== 'montar', 'cor']]){
    const b = document.querySelector(`[data-tab="${tab}"]`); b.hidden = some;
    if(some && b.classList.contains('on')) document.querySelector(`[data-tab="${volta}"]`).click();
  }
  resize();
}
$('spin').onclick = () => { leave(); spin(!controls.autoRotate); };
setTimeout(() => unpack().then(start).catch(e => { console.error(e); $('loading').textContent = 'Não consegui carregar o carro: ' + e.message; }), 60);
