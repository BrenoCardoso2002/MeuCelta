/* pecas de modificacao, todas desenhadas aqui. Cada uma e um grupo que liga e desliga.
   Coordenadas do modelo (y sem o LIFT). */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {depthMap} from './depth.js';
import {LIFT} from './altura.js';

export const PECAS = ['spoilerD','spoilerT','milha','angel','pinca','bico','volante','bancos','manopla','multimidia','vermelho','som','motor','ponteira'];

const std = (color, metalness=0.2, roughness=0.5) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});
const add = (parent, geo, mat, x=0, y=0, z=0, rx=0, ry=0, rz=0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); parent.add(m); return m;
};
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const cyl = (r,h,s=32,r2=r) => new THREE.CylinderGeometry(r,r2,h,s);
const tor = (r,t,arc) => new THREE.TorusGeometry(r,t,12,48,arc);
function desenho(w, h, draw){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* gravata desenhada: contorno em um canvas */
function gravata(g, x, y, s, cor, cheia){
  const p = [[-1,-.22],[-.28,-.22],[-.28,-.42],[.38,-.42],[.38,-.22],[1,-.22],[.86,.22],[.28,.22],[.28,.42],[-.38,.42],[-.38,.22],[-1.14,.22]];
  g.beginPath(); p.forEach(([a,b],i) => g[i ? 'lineTo' : 'moveTo'](x+a*s, y+b*s)); g.closePath();
  if(cheia){ g.fillStyle = cor; g.fill(); } else { g.strokeStyle = cor; g.lineWidth = s*0.12; g.stroke(); }
}
const adesivo = (w, h, tex) => new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:tex, transparent:true, roughness:0.45}));

/* faixa que acompanha a curva do para-choque: perfil de pontos [y, avanco] repetido ao longo de x */
function faixa(xs, zs, perfil, mat){
  const pos = [], idx = [], n = perfil(0).length;
  xs.forEach((x,i) => perfil(i).forEach(([y, dz]) => pos.push(x, y, zs[i] + dz)));
  for(let i = 0; i < xs.length-1; i++) for(let k = 0; k < n; k++){
    const a = i*n+k, b = i*n+(k+1)%n, c = a+n, d = b+n;
    idx.push(a,c,b, b,c,d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const flat = g.toNonIndexed(); flat.computeVertexNormals();
  return new THREE.Mesh(flat, mat);
}

/* junta as malhas de mesmo material de um grupo parado: o mesmo desenho com muito menos chamadas */
export function juntar(grupo){
  grupo.updateMatrixWorld(true);
  const inv = grupo.matrixWorld.clone().invert(), lotes = new Map(), malhas = [];
  grupo.traverse(o => o.isMesh && malhas.push(o));
  for(const o of malhas){
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for(const nome of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(nome)) g.deleteAttribute(nome);
    if(!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2), 2));
    g.clearGroups(); g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    (lotes.get(o.material) || lotes.set(o.material, []).get(o.material)).push(g);
  }
  grupo.clear();
  for(const [mat, gs] of lotes) grupo.add(new THREE.Mesh(mergeGeometries(gs), mat));
}

export function modParts(root, scene){
  const all = new THREE.Group(); scene.add(all); // fora do root: nao entra nas medicoes nem no clique
  const G = {}; for(const n of [...PECAS, 'farol']){ G[n] = new THREE.Group(); G[n].visible = false; all.add(G[n]); }
  const preto = std(0x101113, 0.25, 0.45), fosco = std(0x0b0b0c, 0.1, 0.8), cromo = std(0xc9ccd1, 0.9, 0.25), vermelho = std(0xc4111c, 0.45, 0.35);

  /* --- tampa de bico: preta, serrilhada, com a gravata --- */
  const tampa = desenho(128, 128, g => { g.fillStyle = '#0c0c0e'; g.fillRect(0,0,128,128); gravata(g, 64, 64, 42, '#eee'); });
  for(const s of [-1,1]) for(const z of [-1.466, 1.648]){
    const y = 0.334 - LIFT - 0.155, zz = z + 0.135, x = s*0.905;
    add(G.bico, cyl(0.011,0.034,10), cromo, x, y, zz, 0,0,Math.PI/2);
    add(G.bico, cyl(0.017,0.04,12), preto, x + s*0.028, y, zz, 0,0,Math.PI/2);
    add(G.bico, new THREE.CircleGeometry(0.015,24), new THREE.MeshStandardMaterial({map:tampa, roughness:0.35}), x + s*0.0485, y, zz, 0, s*Math.PI/2);
  }

  /* --- capa de pinca vermelha nas rodas da frente --- */
  const nome = desenho(512, 96, g => { gravata(g, 62, 48, 46, '#fff'); g.fillStyle = '#fff'; g.font = 'bold 56px Arial'; g.textBaseline = 'middle'; g.fillText('CHEVROLET', 130, 52); });
  for(const s of [-1,1]){
    const sh = new THREE.Shape(); sh.absarc(0,0,0.215,-0.72,0.72,false); sh.absarc(0,0,0.125,0.6,-0.6,true);
    add(G.pinca, new THREE.ExtrudeGeometry(sh, {depth:0.035, bevelEnabled:true, bevelSize:0.008, bevelThickness:0.008, bevelSegments:2, curveSegments:24}), vermelho,
      s > 0 ? 0.857 : -0.822, 0.334 - LIFT, -1.466, 0, -Math.PI/2); // a extrusao anda para -x
    const t = adesivo(0.19, 0.036, nome); t.position.set(s*0.868, 0.334 - LIFT, -1.466 + 0.17); t.rotation.set(0, s*Math.PI/2, 0); t.rotateZ(s*Math.PI/2); G.pinca.add(t);
    for(const a of [-0.55, 0.55]) add(G.pinca, cyl(0.011,0.012,6), cromo, s*0.866, 0.334 - LIFT + 0.17*Math.sin(a), -1.466 + 0.17*Math.cos(a), 0,0,Math.PI/2);
  }

  /* --- manopla com o desenho das marchas --- */
  const marchas = desenho(256, 256, g => {
    g.fillStyle = '#0d0d0f'; g.fillRect(0,0,256,256); g.strokeStyle = '#eee'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(52,128); g.lineTo(204,128);
    for(const [x,a,b] of [[52,70,128],[104,56,200],[156,56,200],[204,70,128]]){ g.moveTo(x,a); g.lineTo(x,b); }
    g.stroke(); g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for(const [t,x,y] of [['R',52,68],['1',104,52],['3',156,52],['5',204,68],['2',104,202],['4',156,202]]){
      g.fillStyle = '#eee'; g.beginPath(); g.arc(x,y,24,0,7); g.fill(); g.fillStyle = '#111'; g.fillText(t,x,y+2); }
  });
  add(G.manopla, new THREE.SphereGeometry(0.041,32,24), preto, -0.03, 0.678, -0.376).scale.set(1,1.08,1);
  add(G.manopla, new THREE.CircleGeometry(0.029,32), new THREE.MeshStandardMaterial({map:marchas, roughness:0.2}), -0.03, 0.7235, -0.376, -Math.PI/2);
  add(G.manopla, tor(0.03,0.003), cromo, -0.03, 0.7225, -0.376, Math.PI/2);

  /* --- central multimidia no lugar do radio --- */
  const tela = desenho(512, 300, g => {
    const f = g.createLinearGradient(0,0,512,300); f.addColorStop(0,'#c4243a'); f.addColorStop(0.5,'#6a2d9c'); f.addColorStop(1,'#1668c8'); g.fillStyle = f; g.fillRect(0,0,512,300);
    g.fillStyle = '#0009'; g.fillRect(0,0,58,300);
    const apps = [['#3fae5a','Mapas'],['#1db954','Música'],['#34c759','Fone'],['#2bb3ff','Msg'],['#f2f2f2','Tocando'],['#31506b','Wi-Fi'],['#9b4dd6','Podcast'],['#e8a13a','Câmera']];
    g.font = '18px Arial'; g.textAlign = 'center';
    apps.forEach(([cor,t],i) => { const x = 88 + (i%4)*104, y = 40 + Math.floor(i/4)*124; g.fillStyle = cor; g.beginPath(); g.roundRect(x,y,70,70,16); g.fill(); g.fillStyle = '#fff'; g.fillText(t, x+35, y+92); });
  });
  add(G.multimidia, box(0.214,0.128,0.03), preto, 0.046, 0.73, -0.466);
  add(G.multimidia, new THREE.PlaneGeometry(0.19,0.11), new THREE.MeshBasicMaterial({map:tela, toneMapped:false}), 0.046, 0.73, -0.45);

  /* --- aneis vermelhos nas saidas de ar e nos botoes --- */
  for(const x of [-0.035, 0.117]) add(G.vermelho, tor(0.044,0.0065), vermelho, x, 0.964, -0.574);
  for(const x of [-0.03, 0.046, 0.119]) add(G.vermelho, tor(0.022,0.0045), vermelho, x, 0.827, -0.474);

  /* --- bancos: gravata bordada no encosto e apoio de braco (o couro vem da textura) --- */
  const bordado = desenho(256, 128, g => gravata(g, 128, 64, 90, '#b9bcc2'));
  for(const x of [-0.345, 0.345]){ const b = adesivo(0.1, 0.05, bordado); b.position.set(x, 0.985, 0.207); b.rotation.set(0.27, Math.PI, 0, 'YXZ'); G.bancos.add(b); }
  const couro = std(0x1a1b1e, 0.05, 0.42);
  add(G.bancos, box(0.12,0.2,0.09), fosco, 0, 0.43, 0.16);
  add(G.bancos, new THREE.CapsuleGeometry(0.045,0.19,6,16), couro, 0, 0.56, 0.11, Math.PI/2).scale.set(1.45,1,0.9);

  /* --- som no porta-malas: caixas moldadas nas laterais, forradas; sub de um lado e modulo do outro --- */
  const feltro = std(0x232427, 0, 0.97), friso = std(0x0b0b0d, 0.15, 0.6);
  const face = z => 0.405 + (z - 1.47)*0.2;          // a face fica meio virada para quem olha de tras
  const perfil = [[1.475,0.566],[2.05,0.566],[2.055,0.88],[1.96,0.985],[1.8,1.035],[1.475,1.045]];
  for(const s of [-1,1]){
    const sh = new THREE.Shape(perfil.map(([z,y]) => new THREE.Vector2(z,y)));
    const g = new THREE.ExtrudeGeometry(sh, {depth:1, bevelEnabled:false}), p = g.attributes.position;
    for(let i = 0; i < p.count; i++){ const z = p.getX(i), y = p.getY(i), t = p.getZ(i); p.setXYZ(i, s*(0.645 + (face(z) - 0.645)*t), y, z); }
    g.computeVertexNormals(); add(G.som, g, feltro);
    // costura acompanhando a borda
    const borda = new THREE.CatmullRomCurve3(perfil.map(([z,y]) => new THREE.Vector3(s*face(z), y, z)), true, 'catmullrom', 0.08);
    add(G.som, new THREE.TubeGeometry(borda, 90, 0.008, 8, true), friso);
  }
  const naFace = (s, y, z) => { // grupo apoiado na lateral, com +z saindo da face
    const g = new THREE.Group(); g.position.set(s*(face(z) - 0.002), y, z); g.rotation.y = -s*(Math.PI/2 - Math.atan(0.2)); G.som.add(g); return g;
  };
  const sub = naFace(-1, 0.775, 1.75);
  add(sub, tor(0.152,0.02), feltro, 0,0,0.004);                       // ressalto moldado em volta
  add(sub, tor(0.128,0.015), preto, 0,0,0.012);
  add(sub, new THREE.CircleGeometry(0.128,48), fosco, 0,0,0.004);
  add(sub, cyl(0.108,0.028,48,0.046), preto, 0,0,0.006, -Math.PI/2);
  add(sub, tor(0.105,0.004), vermelho, 0,0,0.021);
  add(sub, new THREE.SphereGeometry(0.044,24,16,0,Math.PI*2,0,Math.PI/2), std(0x2a2c31,0.5,0.35), 0,0,0.008, Math.PI/2).scale.y = 0.5;
  for(let i = 0; i < 8; i++) add(sub, cyl(0.006,0.008,8), cromo, 0.128*Math.cos(i*Math.PI/4), 0.128*Math.sin(i*Math.PI/4), 0.028, Math.PI/2);
  const amp = naFace(1, 0.775, 1.75);
  add(amp, box(0.34,0.23,0.008), fosco, 0,0,0.002);                   // vao onde o modulo fica embutido
  for(const [w,h,x,y] of [[0.37,0.022,0,0.122],[0.37,0.022,0,-0.122],[0.022,0.23,-0.174,0],[0.022,0.23,0.174,0]]) add(amp, box(w,h,0.026), feltro, x,y,0.01);
  add(amp, box(0.29,0.17,0.014), std(0x17181b,0.7,0.35), 0,0,0.008);
  for(let i = -6; i <= 6; i++) if(Math.abs(i) > 2) add(amp, box(0.008,0.15,0.012), std(0x9a9ea5,0.9,0.3), i*0.021, 0, 0.018); // aletas
  const marca = adesivo(0.085, 0.032, desenho(256, 96, g => { g.fillStyle = '#e8e9eb'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('800 W', 128, 48); }));
  marca.position.set(0, 0.012, 0.017); amp.add(marca);
  add(amp, box(0.05,0.008,0.004), new THREE.MeshBasicMaterial({color:0x3d8bff, toneMapped:false}), 0,-0.035,0.017);

  /* --- ponteira cromada no escapamento --- */
  add(G.ponteira, new THREE.CylinderGeometry(0.042,0.042,0.11,32,1,true), cromo, -0.5, 0.224, 2.29, Math.PI/2);
  add(G.ponteira, tor(0.042,0.006), cromo, -0.5, 0.224, 2.345);
  add(G.ponteira, new THREE.CircleGeometry(0.04,32), fosco, -0.5, 0.224, 2.31);

  /* --- motor: filtro conico no lugar da caixa e capa com a gravata --- */
  const trama = desenho(64, 64, g => { g.fillStyle = '#8e1d1d'; g.fillRect(0,0,64,64); g.fillStyle = '#4c0d0d'; for(let x = 0; x < 64; x += 8) g.fillRect(x,0,4,64); });
  trama.wrapS = THREE.RepeatWrapping; trama.repeat.set(5,1);
  const filtro = new THREE.Group(); filtro.position.set(-0.37, 0.685, -1.76); filtro.rotation.z = Math.PI/2; G.motor.add(filtro);
  add(filtro, cyl(0.062,0.19,40,0.092), new THREE.MeshStandardMaterial({map:trama, roughness:0.7}), 0, 0.03, 0);
  add(filtro, cyl(0.097,0.022,40), preto, 0, -0.06 - 0.01, 0);
  add(filtro, cyl(0.066,0.03,40), cromo, 0, 0.135, 0);
  add(G.motor, cyl(0.042,0.14,24), preto, -0.17, 0.685, -1.76, 0,0,Math.PI/2);
  add(G.motor, box(0.46,0.022,0.16), preto, 0.05, 0.682, -1.66);
  const capa = adesivo(0.15, 0.075, desenho(256, 128, g => gravata(g, 128, 64, 100, '#e9eaec'))); capa.position.set(0.02, 0.695, -1.66); capa.rotation.x = -Math.PI/2; G.motor.add(capa);

  /* --- o que acompanha o formato da frente e da traseira (muda com a versao) --- */
  /* farol por dentro da lente: refletor cromado, projetor e o anel do angel eyes */
  const refletor = new THREE.MeshStandardMaterial({color:0xdfe3e8, metalness:1, roughness:0.16, side:THREE.DoubleSide});
  const mascara = std(0x16181c, 0.6, 0.35);
  const projetor = new THREE.MeshPhysicalMaterial({color:0x8fa4b8, metalness:0.6, roughness:0.03, clearcoat:1, envMapIntensity:1.6});
  const aceso = new THREE.MeshBasicMaterial({color:0xeaf6ff, toneMapped:false});
  const halo = new THREE.MeshBasicMaterial({transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, map:desenho(256, 256, g => {
    const f = g.createRadialGradient(128,128,40,128,128,128);
    f.addColorStop(0,'rgba(40,110,255,0)'); f.addColorStop(0.28,'rgba(70,140,255,.35)'); f.addColorStop(0.45,'rgba(150,200,255,.95)'); f.addColorStop(0.62,'rgba(60,130,255,.35)'); f.addColorStop(1,'rgba(40,110,255,0)');
    g.fillStyle = f; g.fillRect(0,0,256,256); })});
  /* lente do milha: refletor frisado com a lampada no meio; a mesma imagem serve para acender */
  const lenteTex = desenho(256, 256, g => {
    const f = g.createRadialGradient(128,150,10,128,128,128); f.addColorStop(0,'#f4f7fa'); f.addColorStop(0.45,'#b9c1ca'); f.addColorStop(0.8,'#7d8691'); f.addColorStop(1,'#31353b');
    g.fillStyle = f; g.fillRect(0,0,256,256);
    for(let x = 8; x < 256; x += 18){ g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(x,0,4,256); g.fillStyle = 'rgba(20,24,30,.28)'; g.fillRect(x+4,0,3,256); }
    g.fillStyle = '#3a3f46'; g.beginPath(); g.arc(128,128,30,0,7); g.fill();
    g.fillStyle = '#e9edf2'; g.beginPath(); g.arc(128,122,17,0,7); g.fill(); });
  const lenteMilha = new THREE.MeshStandardMaterial({map:lenteTex, emissiveMap:lenteTex, emissive:0x000000, metalness:0.35, roughness:0.18, side:THREE.DoubleSide});
  const vidro = new THREE.MeshPhysicalMaterial({color:0xffffff, transparent:true, opacity:0.14, roughness:0.02, clearcoat:1, envMapIntensity:2, depthWrite:false});
  for(const n of PECAS) juntar(G[n]); // o que nao muda com a versao (os outros grupos ainda estao vazios)
  const frente = {}, lentes = {}; let feito = null;
  function contorno(map, xs, y, padrao){ // z da superficie em cada x, sem buracos nem saltos
    let z = padrao;
    return xs.map(x => { const v = map(x, y + scene.position.y); if(v !== null && Math.abs(v - z) < 0.16) z = v; return z; });
  }
  function medir(versao){
    if(feito === versao) return;
    feito = versao;
    if(!frente[versao]){
      const g = frente[versao] = {spoilerD:new THREE.Group(), spoilerT:new THREE.Group(), milha:new THREE.Group(), angel:new THREE.Group(), farol:new THREE.Group()};
      const F = depthMap(root, true), T = depthMap(root, false), meio = Array.from({length:17}, (_,i) => i*0.05);
      const lado = (map, y, z0) => { const z = contorno(map, meio, y, z0); return [[...meio.slice(1).reverse().map(x => -x), ...meio], [...z.slice(1).reverse(), ...z]]; };
      let [xs, zs] = lado(F, 0.21, -2.31);
      // as pontas sobem um pouco e voltam, acompanhando o canto
      xs = [-0.87, ...xs, 0.87]; zs = [zs[0] + 0.13, ...zs, zs.at(-1) + 0.13];
      g.spoilerD.add(faixa(xs, zs, i => { const ponta = Math.abs(xs[i]) > 0.62 ? 0.02 : 0; return [[0.215,0.004],[0.205,-0.03],[0.155,-0.05-ponta],[0.1,-0.045-ponta],[0.095,0.07],[0.18,0.05]]; }, preto));
      [xs, zs] = lado(T, 0.31, 2.29);
      xs = [-0.86, ...xs, 0.86]; zs = [zs[0] - 0.13, ...zs, zs.at(-1) - 0.13];
      g.spoilerT.add(faixa(xs, zs, i => { const escape = xs[i] > -0.61 && xs[i] < -0.39, fundo = escape ? 0.265 : Math.abs(xs[i]) > 0.62 ? 0.185 : 0.205;
        return [[0.34,-0.004],[0.33,0.022],[(0.33+fundo)/2,0.032],[fundo,0.02],[fundo,-0.07],[0.31,-0.05]]; }, preto));
      for(const s of [-1,1]){
        // a moldura fica na frente do ponto mais saliente do para-choque naquela area
        let z = F(s*0.72, 0.32 + scene.position.y) ?? -2.14;
        for(let dx = -0.09; dx <= 0.101; dx += 0.01) for(let y = 0.265; y <= 0.39; y += 0.01){
          const v = F(s*(0.72+dx), y + scene.position.y); if(v !== null && v < -1.9) z = Math.min(z, v - dx*0.223);
        }
        const moldura = new THREE.Group(); moldura.position.set(s*0.72, 0.325, z - 0.004); moldura.rotation.y = -s*0.22; g.milha.add(moldura);
        // moldura preta, mais larga para o lado de fora, como a do kit
        const forma = new THREE.Shape([[-0.082,-0.052],[0.07,-0.062],[0.105,-0.035],[0.108,0.038],[0.075,0.062],[-0.072,0.058],[-0.092,0.02],[-0.094,-0.022]].map(([x,y]) => new THREE.Vector2(s*x,y)));
        add(moldura, new THREE.ExtrudeGeometry(forma, {depth:0.012, bevelEnabled:true, bevelSize:0.006, bevelThickness:0.005, bevelSegments:3}), preto, 0,0,-0.012);
        const farolete = new THREE.Group(); farolete.position.set(-s*0.012, 0, -0.019); moldura.add(farolete);
        add(farolete, new THREE.CircleGeometry(0.046,48), lenteMilha, 0,0,0, 0, Math.PI);
        add(farolete, tor(0.048,0.0055), cromo, 0,0,-0.001);
        add(farolete, new THREE.SphereGeometry(0.046,40,12,0,Math.PI*2,0,Math.PI/2), vidro, 0,0,-0.001, -Math.PI/2).scale.y = 0.28;
        moldura.updateMatrix(); (lentes[versao] ??= []).push(farolete.position.clone().add(new THREE.Vector3(0,0,-0.035)).applyMatrix4(moldura.matrix));
      }
      for(const s of [-1,1]){
        // um conjunto em cada farol, inclinado como a lente e um pouco para dentro dela
        const Y = 0.668, X = 0.73, z = (x, y) => F(s*x, y + scene.position.y);
        const c = z(X, Y) ?? -2.08, dx = ((z(X+0.06, Y) ?? c+0.05) - (z(X-0.06, Y) ?? c-0.05))/0.12, dy = ((z(X, Y+0.04) ?? c) - (z(X, Y-0.04) ?? c))/0.08;
        const lado = new THREE.Group(); lado.position.set(s*X, Y, c + 0.034);
        lado.rotation.set(Math.atan(dy), -s*Math.atan(dx), 0, 'YXZ');
        const conj = lado.clone(), anel = lado.clone(); g.farol.add(conj); g.angel.add(anel);
        add(conj, new THREE.SphereGeometry(0.066,40,20,0,Math.PI*2,0,Math.PI/2), refletor, 0,0,-0.004, Math.PI/2).scale.set(1.35,0.5,1);
        add(conj, tor(0.036,0.007), mascara, 0,0,-0.008);
        add(conj, new THREE.SphereGeometry(0.031,32,20), projetor, 0,0,0).scale.z = 0.6;
        add(anel, tor(0.055,0.0068), aceso, 0,0,-0.016);
        add(anel, new THREE.PlaneGeometry(0.2,0.2), halo, 0,0,-0.019, 0, Math.PI);
      }
      for(const n in g){ G[n].add(g[n]); juntar(g[n]); }
    }
    for(const v in frente) for(const n in frente[v]) frente[v][n].visible = v === versao;
  }

  return {
    altura(d){ G.bico.position.y = G.pinca.position.y = -d; }, // ficam na roda
    lentes:versao => lentes[versao], // onde brilha o milha instalado
    aceso(on, milha){
      projetor.emissive.set(on ? 0xfff2d0 : 0x000000).multiplyScalar(1.3);
      lenteMilha.emissive.set(milha ? 0xfff0cc : 0x000000).multiplyScalar(0.8);
    },
    set(ligadas, versao){
      medir(versao);
      for(const n of PECAS) G[n].visible = ligadas.has(n);
      G.farol.visible = true;
      if(versao !== 'life') G.milha.visible = false; // o 2012 ja vem com farol de milha
    },
  };
}
