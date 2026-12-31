/* Monta o carro articulado, as luzes e os botoes. */
import * as THREE from 'three';
import {PANELS, split, toGroup, doorShape} from './pecas.js';
import {engine, brakes, wheelWells, exhaust} from './mecanica.js';
import {versions} from './versoes.js';
import {depthMap} from './depth.js';
import {sportWheels} from './rodas.js';
import {cleanInterior} from './limpeza.js';
import {doorCard, windowTrim} from './forro.js';
import {steering} from './volante.js';
import {clearMirrors, mirror} from './retrovisor.js';
import {bootParts} from './malas.js';
import {antennas} from './antena.js';
import {LIFT, lowerWheels} from './altura.js';
import {warpZ, warpBuckets, quarter} from './duasportas.js';
import {modParts, juntar} from './mods.js';

const HINGES = { // eixo da dobradica [x,y,z], eixo de rotacao, angulo aberto
  portaDD:{at:[0.87,0,-0.90], axis:'y', open:1.05},
  portaDE:{at:[-0.87,0,-0.90], axis:'y', open:-1.05},
  portaTD:{at:[0.89,0,0.37], axis:'y', open:1.0},
  portaTE:{at:[-0.89,0,0.37], axis:'y', open:-1.0},
  capo:{at:[0,1.02,-1.155], axis:'x', open:0.78},
  malas:{at:[0,1.56,1.58], axis:'x', open:-1.25},
};

export function assemble(parent, meshes, doors = 4){
  const scene = new THREE.Group(); parent.add(scene); // tudo deste carro fica junto, para poder trocar
  const parts = split(meshes), pivots = {}, lamps = {}, pieces = {paraF:[], paraT:[], retro:[], liga:[], emblemaF:[], vhce:[]}, root = new THREE.Group();
  cleanInterior(parts);
  const hinges = {...HINGES};
  if(doors === 2){ // porta de tras e macaneta dela viram parte fixa da lataria
    delete hinges.portaTD; delete hinges.portaTE;
    for(const name of ['portaTD','portaTE','macTD','macTE'])
      for(const [mat, b] of parts[name]){
        const to = parts.corpo.get(mat) || parts.corpo.set(mat, {pos:[], nor:[]}).get(mat);
        for(const k of ['pos','nor']) for(const v of b[k]) to[k].push(v);
        parts[name].delete(mat);
      }
    warpBuckets(parts);
  }
  if(doors === 2){ const paint = [...parts.corpo.keys()].find(m => m.name.startsWith('Matte__FFFFFFFF')); root.add(quarter(parts.corpo.get(paint), paint)); }
  const rodas = new THREE.Group(); // tudo que fica no chao quando a altura muda
  rodas.add(toGroup(lowerWheels(parts))); root.add(rodas);
  const antenna = antennas(parts.corpo); // antes de montar o corpo
  clearMirrors(parts);
  const volante = steering(parts.corpo);
  const body = toGroup(parts.corpo);
  const freios = brakes(); freios.position.y = -LIFT; // os freios acompanham as rodas
  root.add(body, engine(), exhaust(), wheelWells(), volante.group); rodas.add(freios);
  for(const name in PANELS){
    if(/^(retro|mac|vhce)/.test(name)) continue; // entra na porta, logo abaixo
    if(name in pieces){ const g = toGroup(parts[name]); pieces[name].push(...g.children); (name === 'liga' ? rodas : root).add(g); continue; }
    if(doors === 2 && /^portaT/.test(name)) continue;
    if(hinges[name]){
      const h = hinges[name], pivot = new THREE.Group(), inner = toGroup(parts[name]);
      pivot.position.set(...h.at); inner.position.set(-h.at[0], -h.at[1], -h.at[2]);
      inner.traverse(o => o.userData.panel = name);
      pivot.add(inner); root.add(pivot); pivots[name] = {pivot, inner, ...h, k:0, target:0};
    } else {
      // cada lente ganha copia propria do material para poder acender sozinha
      const mats = [];
      const g = toGroup(parts[name], m => { const c = m.clone(); c.userData.base = {color:c.color.clone(), opacity:c.opacity}; mats.push(c); return c; });
      // a lente traseira acompanha a carroceria (nao a tampa)
      root.add(g); lamps[name] = {mats, box:new THREE.Box3().setFromObject(g)};
    }
  }
  for(const [retro, porta] of [['retroD','portaDD'],['retroE','portaDE'],['macDD','portaDD'],['macDE','portaDE'],['macTD','portaTD'],['macTE','portaTE']]){
    if(!pivots[porta]) continue;
    const g = toGroup(parts[retro]); pieces.retro.push(...g.children);
    g.traverse(o => o.userData.panel = porta); pivots[porta].inner.add(g);
  }
  const pintura = [...parts.corpo.keys()].find(m => m.name.startsWith('Matte__FFFFFFFF'));
  for(const [side, porta] of [[1,'portaDD'],[-1,'portaDE']]){
    const {group, cover} = mirror(side, pintura);
    group.traverse(o => o.userData.panel = porta); pieces.retro.push(cover); pivots[porta].inner.add(group);
  }
  const vhce = toGroup(parts.vhce); pieces.vhce.push(...vhce.children);
  vhce.traverse(o => o.userData.panel = 'malas'); pivots.malas.inner.add(vhce);
  // forro interno das portas
  for(const [name, i, side] of [['portaDD',0,1],['portaDE',0,-1],['portaTD',1,1],['portaTE',1,-1]]){
    if(!pivots[name]) continue;
    const card = doorCard(doorShape[i], side, (z,y) => doors === 2 ? warpZ(0.83, y, z) : z);
    card.traverse(o => o.userData.panel = name); pivots[name].inner.add(card);
    const trim = windowTrim(parts[name], side, i === 0);
    trim.traverse(o => o.userData.panel = name); pivots[name].inner.add(trim);
  }
  // haste do capo
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,0.62,8), new THREE.MeshStandardMaterial({color:0x999ca2, metalness:0.9, roughness:0.3}));
  rod.position.set(0.52,0.98,-1.93); rod.rotation.x = -0.12; rod.visible = false; root.add(rod);
  scene.add(root); root.updateMatrixWorld(true);
  root.add(antenna.group);

  /* --- luzes --- */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(0.18,'rgba(255,255,255,.55)'); r.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); })();
  const maps = {true:depthMap(root, true), false:depthMap(root, false)};
  function surface(x, y, front){ // acha a face do para-choque/lente naquele ponto
    const z = maps[front](x, y) ?? (front ? -2.15 : 2.15);
    return new THREE.Vector3(x, y, z + (front ? -0.025 : 0.025));
  }
  function glow(pos, color, size){
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color, blending:THREE.AdditiveBlending, transparent:true, depthWrite:false}));
    s.position.copy(pos); s.scale.setScalar(size); s.visible = false; scene.add(s); return s;
  }
  function pool(x, z, w, d, color){ // mancha de luz no chao
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w,d), new THREE.MeshBasicMaterial({map:glowTex, color, blending:THREE.AdditiveBlending, transparent:true, depthWrite:false, opacity:0.55, toneMapped:false}));
    m.rotation.x = -Math.PI/2; m.position.set(x,0.006 - LIFT,z); m.visible = false; scene.add(m); return m;
  }
  const lights = {};
  const both = f => [-1,1].map(f);
  lights.farol = {glows:both(s => glow(surface(s*0.73,0.668,true), 0xfff1cf, 0.34)), pools:both(s => pool(s*0.7,-4.1,1.7,4.2,0xfff1cf))};
  lights.milha = {glows:both(s => glow(surface(s*0.80,0.32,true), 0xfff4dc, 0.24)), pools:both(s => pool(s*1.1,-3.1,1.8,2.0,0xdde8ff))};
  lights.setas = {};
  for(const [s,k] of [[-1,'E'],[1,'D']]) lights.setas[k] = {glows:[glow(surface(s*0.53,0.66,true), 0xff7a00, 0.34), glow(surface(s*0.70,1.03,false), 0xff9500, 0.34)], pools:[pool(s*1.05,-2.4,1.0,1.0,0xff8800), pool(s*1.0,2.45,1.0,1.0,0xff8800)]};
  lights.freio = {glows:both(s => glow(surface(s*0.72,0.90,false), 0xff1408, 0.46)), pools:both(s => pool(s*0.7,2.85,1.5,1.7,0xff1005))};

  // brake light: terceira luz de freio no alto do vidro traseiro, presa na tampa
  const brakeLight = new THREE.Group(), led = new THREE.MeshStandardMaterial({color:0x7a0a0a, roughness:0.25, emissive:0x000000});
  brakeLight.add(new THREE.Mesh(new THREE.BoxGeometry(0.23,0.038,0.022), new THREE.MeshStandardMaterial({color:0x101012, roughness:0.5})));
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.19,0.022,0.012), led); lens.position.z = 0.009; brakeLight.add(lens);
  const halo = glow(new THREE.Vector3(0,0,0.035), 0xff0000, 0.34); halo.scale.set(0.46,0.2,1); brakeLight.add(halo);
  brakeLight.position.set(0, 1.465, (depthMap(pivots.malas.inner, false)(0, 1.465) ?? 1.72) + 0.008);
  brakeLight.traverse(o => o.userData.panel = 'malas');
  pivots.malas.inner.add(brakeLight);

  // placa generica (CELTA nao tem formato de placa real); a original foi apagada do modelo
  const plateTex = (() => { const c = document.createElement('canvas'); c.width = 800; c.height = 260; const g = c.getContext('2d');
    g.fillStyle = '#f2f2ef'; g.fillRect(0,0,800,260); g.fillStyle = '#123c9c'; g.fillRect(0,0,800,62);
    g.strokeStyle = '#222'; g.lineWidth = 10; g.strokeRect(5,5,790,250);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.fillText('BRASIL',400,35);
    g.fillStyle = '#17181a'; g.font = 'bold 150px "Arial Narrow", Arial'; g.fillText('CELTA',400,166,720);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const plateMat = new THREE.MeshStandardMaterial({map:plateTex, roughness:0.5, envMapIntensity:0.5});
  const plate = (y, z, tiltX, turnY) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.405,0.14), plateMat);
    m.rotation.order = 'YXZ'; m.rotation.set(tiltX, turnY, 0); m.position.set(0, y, z);
    return m;
  };
  const frontPlate = plate(0.41, -2.346, 0, Math.PI), rearPlate = plate(0.84, 2.232, -0.178, 0);
  rearPlate.userData.panel = 'malas';
  root.add(frontPlate); pivots.malas.inner.add(rearPlate);

  function paintLens(name, color, power){
    for(const m of lamps[name].mats){
      const {color:base, opacity} = m.userData.base;
      m.emissive.set(color).multiplyScalar(power); m.color.copy(base); m.opacity = opacity;
      if(power > 0){ m.color.lerp(new THREE.Color(color), 0.7); m.opacity = Math.max(opacity, 0.85); }
    }
  }
  // lente do farol cristalina, para o conjunto de dentro aparecer
  for(const n of ['farolE','farolD','setaFE','setaFD']) for(const m of lamps[n].mats){
    m.userData.base = {color:new THREE.Color(0x8796a8), opacity:0.2}; m.color.copy(m.userData.base.color); m.opacity = 0.2;
  }
  function acender(name, on){
    for(const m of lamps[name].mats){ const {color, opacity} = m.userData.base; m.color.copy(color); m.opacity = on ? 0.3 : opacity; m.emissive.set(0xfff3d6).multiplyScalar(on ? 0.45 : 0); }
  }
  const state = {farol:false, milha:false, freio:false, seta:null}; // seta: 'E' | 'D' | 'alerta'
  let t0 = performance.now();
  function refresh(now){
    const blink = Math.floor((now - t0) / 380) % 2 === 0;
    const show = (l, on) => [...l.glows, ...l.pools].forEach(o => o.visible = on);
    show(lights.farol, state.farol); show(lights.milha, state.milha); show(lights.freio, state.freio);
    halo.visible = state.freio; pecas.aceso(state.farol, state.milha); led.emissive.set(state.freio ? 0xff0000 : 0x000000).multiplyScalar(1.1);
    for(const k of ['E','D']){
      const on = blink && (state.seta === k || state.seta === 'alerta');
      show(lights.setas[k], on);
      paintLens('setaF'+k, 0xff7000, on ? 1.15 : 0); paintLens('setaT'+k, 0xff9500, on ? 1.6 : 0);
      acender('farol'+k, state.farol); // a lente continua transparente: quem brilha e o projetor
      paintLens('freio'+k, 0xff1005, state.freio ? 1.4 : state.farol ? 0.45 : 0); // lanterna fraca junto com o farol
    }
  }

  const setTrim = versions(root, pivots.malas.inner, pieces, brakeLight, rodas);
  const pecas = modParts(root, scene);
  let ligadas = new Set();
  const applyVersion = (v, original) => {
    setTrim(v, original); volante.set(v !== '2012', ligadas.has('volante'), ligadas.has('bancos'));
    root.traverse(o => { if(o.name === 'filtro') o.visible = !ligadas.has('motor'); });
  };
  const sport = sportWheels(); sport.group.position.y = -LIFT; juntar(sport.group); rodas.add(sport.group); // depois das medicoes da frente
  let current = 'life', wheel = 'original';
  const refreshWheels = () => { applyVersion(current, wheel === 'original'); sport.set(wheel); if(scene.position.y) pecas.set(ligadas, current); };
  const milha = () => { // o Life so tem farol de milha quando ele e instalado
    const b = document.querySelector('[data-light="milha"]');
    b.disabled = current === 'life' && !ligadas.has('milha'); b.title = b.disabled ? 'O Life original não tem farol de milha' : '';
    if(b.disabled && state.milha){ state.milha = false; sync(); }
    // no Life o brilho sai da lente instalada; no 2012, do farol de milha de fabrica
    const lentes = current === 'life' ? pecas.lentes('life') : null;
    lights.milha.glows.forEach((g,i) => lentes ? g.position.copy(lentes[i]) : g.position.copy(surface((i ? 1 : -1)*0.80, 0.32, true)));
  };
  const setVersion = v => { current = v; refreshWheels(); };

  const paintMat = [...parts.corpo.keys()].find(m => m.name.startsWith('Matte__FFFFFFFF'));
  const moveBoot = bootParts(root, pivots.malas.pivot, pivots.malas.inner, paintMat);

  /* --- botoes e clique --- */
  const buttons = [...document.querySelectorAll('[data-light],[data-open]')];
  const sync = () => buttons.forEach(b => {
    const l = b.dataset.light, o = b.dataset.open;
    const on = l ? (l.startsWith('seta:') ? state.seta === l.slice(5) : state[l])
                 : o === 'tudo' ? Object.values(pivots).every(p => p.target) : !!pivots[o]?.target;
    b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on);
  });
  const toggle = name => { pivots[name].target = pivots[name].target ? 0 : 1; sync(); };
  const bind = () => buttons.forEach(b => { b.hidden = /^portaT/.test(b.dataset.open) && doors === 2; b.onclick = () => {
    const l = b.dataset.light, o = b.dataset.open;
    if(l){
      if(l.startsWith('seta:')){ state.seta = state.seta === l.slice(5) ? null : l.slice(5); t0 = performance.now(); }
      else state[l] = !state[l];
    } else if(o === 'tudo'){ const v = Object.values(pivots).every(p => p.target) ? 0 : 1; Object.values(pivots).forEach(p => p.target = v); }
    else return toggle(o);
    sync();
  }; });

  bind(); sync();
  scene.position.y = LIFT; scene.updateMatrixWorld(true); // so depois de medir tudo
  let last = performance.now();
  return {
    root, toggle, doors, setAntenna:antenna.set,
    setWheel(name){ wheel = name; refreshWheels(); },
    // cm em relacao ao original: a carroceria sobe ou desce, rodas e freios ficam no chao
    setAltura(cm){
      const d = cm/100;
      scene.position.y = LIFT + d; rodas.position.y = -d; pecas.altura(d);
      for(const l of [lights.farol, lights.milha, lights.freio, ...Object.values(lights.setas)]) l.pools.forEach(p => p.position.y = 0.006 - LIFT - d);
    },
    // o carro montado fica guardado: trocar de 4 para 2 portas depois so liga e desliga
    show(on){
      scene.visible = on;
      if(!on) return;
      Object.assign(state, {farol:false, milha:false, freio:false, seta:null}); // volta fechado e apagado
      Object.values(pivots).forEach(p => p.target = p.k = 0);
      last = performance.now(); bind(); sync();
    },
    setVersion(v){
      setVersion(v); milha();
    },
    setMods(novas){
      const abrir = novas.has('som') && !ligadas.has('som') && ligadas.size + 1 === novas.size; // so quando liga o som sozinho
      ligadas = new Set(novas); refreshWheels(); milha();
      if(abrir){ pivots.malas.target = 1; sync(); }
    },
    vivo:() => !!state.seta || Object.values(pivots).some(p => p.k !== p.target), // algo se mexendo ou piscando
    panelAt(raycaster){ const h = raycaster.intersectObject(root, true)[0]; return h?.object.userData.panel; },
    update(){
      const now = performance.now(), dt = Math.min(0.1, (now - last)/1000); last = now;
      for(const p of Object.values(pivots)){
        p.k += Math.sign(p.target - p.k) * Math.min(Math.abs(p.target - p.k), dt*1.3);
        p.pivot.rotation[p.axis] = p.open * p.k*p.k*(3-2*p.k);
      }
      rod.visible = pivots.capo.k > 0.98;
      moveBoot(pivots.malas.k);
      refresh(now);
      return Object.values(pivots).every(p => p.k === 0); // tudo fechado?
    },
  };
}
