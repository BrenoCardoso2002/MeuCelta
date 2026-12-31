/* Recorta o carro (que vem em uma peca so) em portas, capo, tampa traseira e lentes das luzes.
   Os contornos foram medidos nas vistas lateral, superior e traseira do proprio modelo.
   Metros: x = largura (+ lado direito do carro), y = altura, z = comprimento (frente em -z). */
import * as THREE from 'three';
import {restyle} from './interior.js';

const side = pts => pts.map(([px,py]) => [(700-px)/290, 0.72+(450-py)/290]); // (z,y)
const top  = pts => pts.map(([px,py]) => [(px-700)/290, (450-py)/290]);       // (z,x)
const rear = pts => pts.map(([px,py]) => [(px-700)/450, 0.72+(450-py)/450]);  // (x,y)
const rect = (x0,y0,x1,y1) => [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

const frontDoor = [side([[568,205],[700,212],[785,240],[865,292],[940,365],[595,372]]), side([[595,372],[940,365],[976,425],[972,495],[955,588],[588,588]])];
const rearDoor  = [side([[568,205],[595,372],[248,372],[258,335],[295,270],[345,218],[430,205]]), side([[248,372],[595,372],[592,450],[262,405]]),
                   side([[262,405],[592,450],[588,588],[345,510]]), side([[345,510],[588,588],[360,588]])];
const hood  = [top([[365,265],[365,635],[200,616],[90,596],[55,550],[45,450],[55,350],[90,304],[200,284]])];
const hatch = [rear([[452,72],[948,72],[1010,228],[982,300],[418,300],[390,228]]), rear([[418,300],[982,300],[982,474],[418,474]])];

const isLens = n => !n.startsWith('Matte__FFFFFFFF');
const paintOnly = n => n.startsWith('Matte__FFFFFFFF');
const disc = (z,y,r) => Array.from({length:12}, (_,i) => [z + r*Math.cos(i*Math.PI/6), y + r*Math.sin(i*Math.PI/6)]);
// maçanetas (elipses medidas na vista lateral): pretas no Life
const oval = (z,y,a,b) => Array.from({length:16}, (_,i) => [z + a*Math.cos(i*Math.PI/8), y + b*Math.sin(i*Math.PI/8)]);
const handle = (z,y,s) => ({polys:[oval(z,y,0.118,0.062)], axes:[2,1], test:c => s*c.x > 0.8, only:paintOnly});
export const PANELS = {
  macDD:handle(0.168,0.832,1), macDE:handle(0.168,0.832,-1), macTD:handle(1.332,0.905,1), macTE:handle(1.332,0.905,-1),
  // pecas que mudam conforme a versao (os retrovisores vem antes para nao irem junto com a porta)
  retroD:{polys:[rect(-0.86,0.96,-0.42,1.2)], axes:[2,1], test:c => c.x > 0.925, only:paintOnly, moves:false},
  retroE:{polys:[rect(-0.86,0.96,-0.42,1.2)], axes:[2,1], test:c => c.x < -0.925, only:paintOnly},
  paraF:{polys:[rect(-1.1,0,1.1,0.566), rect(-0.47,0.566,0.47,0.756)], axes:[0,1], test:c => c.z < -1.75, only:paintOnly},
  paraT:{polys:[rect(-1.1,0,1.1,0.668)], axes:[0,1], test:c => c.z > 1.95, only:paintOnly},
  vhce:{polys:[rect(0.39,0.712,0.6,0.764)], axes:[0,1], test:c => c.z > 2.15, only:n => n === '__auto_4' || n === 'emblema_verde' || n === 'Matte__FF141414'},
  emblemaF:{polys:[rect(-0.16,0.6,0.16,0.76)], axes:[0,1], test:c => c.z < -2.0, only:n => n === '__auto_3'},
  liga:{polys:[disc(-1.466,0.334,0.262), disc(1.648,0.334,0.262)], axes:[2,1], test:c => Math.abs(c.x) > 0.66, only:n => n === '__auto_4' || n === '__auto_3'},
  portaDD:{side:1, polys:frontDoor, axes:[2,1], moves:true, test:c => c.x > 0.6},
  portaDE:{side:-1, polys:frontDoor, axes:[2,1], moves:true, test:c => c.x < -0.6},
  portaTD:{side:1, polys:rearDoor,  axes:[2,1], moves:true, test:c => c.x > 0.6},
  portaTE:{side:-1, polys:rearDoor,  axes:[2,1], moves:true, test:c => c.x < -0.6},
  capo:   {polys:hood,  axes:[2,0], moves:true, test:c => c.y > 0.755 && c.z < -1.1},
  malas:  {polys:hatch, axes:[0,1], moves:true, test:c => c.z > (c.y > 1.3 ? 1.5 : 1.75)},
};
// lentes: so pintam um pedaco, nao se mexem
for(const [s, k] of [[1,'D'],[-1,'E']]){
  const r = (a,b,y0,y1) => [s > 0 ? rect(a,y0,b,y1) : rect(-b,y0,-a,y1)];
  PANELS['farol'+k]   = {polys:r(0.60,0.95,0.56,0.82), axes:[0,1], test:c => c.z < -1.7, only:n => n.startsWith('Translucent')};
  PANELS['setaF'+k]   = {polys:r(0.44,0.60,0.56,0.82), axes:[0,1], test:c => c.z < -1.6, only:n => n.startsWith('Translucent')};
  PANELS['setaT'+k]   = {polys:r(0.60,0.86,0.963,1.13), axes:[0,1], test:c => c.z > 1.8, only:isLens};
  PANELS['freio'+k]   = {polys:r(0.60,0.86,0.845,0.963), axes:[0,1], test:c => c.z > 1.85, only:isLens};
  PANELS['re'+k]      = {polys:r(0.60,0.86,0.72,0.845), axes:[0,1], test:c => c.z > 1.85, only:isLens};
}

/* divide um poligono 3D pela reta a-b do plano escolhido: [dentro, fora] */
export function cut(poly, a, b, [u,v], sign){
  const dist = p => sign * ((b[0]-a[0])*(p[v]-a[1]) - (b[1]-a[1])*(p[u]-a[0]));
  const inside = [], outside = [];
  for(let i = 0; i < poly.length; i++){
    const p = poly[i], q = poly[(i+1) % poly.length], dp = dist(p), dq = dist(q);
    if(dp >= 0) inside.push(p);
    if(dp <= 0) outside.push(p);
    if(dp * dq < 0){ const t = dp/(dp-dq), m = p.map((x,k) => x + (q[k]-x)*t); inside.push(m); outside.push(m); }
  }
  return [inside, outside];
}
export const winding = pts => Math.sign(pts.reduce((s,p,i) => { const q = pts[(i+1) % pts.length]; return s + p[0]*q[1] - q[0]*p[1]; }, 0));

const inside2d = (poly, sign, u, v, slack=0.035) => poly.every((a,i) => { const b = poly[(i+1) % poly.length];
  return sign * ((b[0]-a[0])*(v-a[1]) - (b[1]-a[1])*(u-a[0])) / Math.hypot(b[0]-a[0], b[1]-a[1]) >= -slack; });

/* meshes -> { nomeDaPeca: Map(material -> {pos, nor}) }, com 'corpo' para o resto */
export function split(meshes){
  const out = {corpo:new Map()};
  Object.keys(PANELS).forEach(k => out[k] = new Map());
  const caixa = poly => { const u = poly.map(p => p[0]), v = poly.map(p => p[1]); return [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)]; };
  const list = Object.entries(PANELS).map(([name,p]) => ({name, ...p, signs:p.polys.map(winding), caixas:p.polys.map(caixa)}));
  const longe = (piece, [u,v], [a,b,c,d]) => piece.every(p => p[u] < a) || piece.every(p => p[u] > b) || piece.every(p => p[v] < c) || piece.every(p => p[v] > d);
  const emit = (name, mat, poly) => {
    let b = out[name].get(mat); if(!b) out[name].set(mat, b = {pos:[], nor:[]});
    for(let i = 1; i + 1 < poly.length; i++) for(const p of [poly[0], poly[i], poly[i+1]]){ b.pos.push(p[0],p[1],p[2]); b.nor.push(p[3],p[4],p[5]); }
  };
  const v = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3(), nm = new THREE.Matrix3();
  for(const o of meshes){
    const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, idx = o.geometry.index;
    const total = idx ? idx.count : P.count, groups = o.geometry.groups.length ? o.geometry.groups : [{start:0, count:total, materialIndex:0}];
    nm.getNormalMatrix(o.matrixWorld);
    for(const g of groups){
      const original = [o.material].flat()[g.materialIndex];
      if(!original || original.name.startsWith('vehiclelights')) continue; // bolinhas marcadoras do modelo
      for(let i = g.start; i + 2 < Math.min(g.start+g.count, total); i += 3){
        const tri = [0,1,2].map(k => { const j = idx ? idx.getX(i+k) : i+k;
          v.fromBufferAttribute(P,j).applyMatrix4(o.matrixWorld); if(N) n.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();
          return [v.x,v.y,v.z,n.x,n.y,n.z]; });
        c.set(0,0,0); tri.forEach(p => c.x += p[0]/3); tri.forEach(p => c.y += p[1]/3); tri.forEach(p => c.z += p[2]/3);
        const mat = restyle(original, c, (tri[0][4] + tri[1][4] + tri[2][4])/3);
        const trim = !/^(Translucent|emblema|Matte__FFFFFFFF)/.test(mat.name);
        let rest = [tri];
        for(const panel of list){
          if(!rest.length || mat.name === 'int_caixa' || (panel.only && !panel.only(original.name))) continue;
          // nas portas o acabamento e cortado num plano: so o que esta junto da lataria abre com ela
          if(panel.side && /^int_(tecido|estampa|carpete|painel|volante)/.test(mat.name)) continue; // nunca abrem junto
          const clip = panel.side && /^(Matte__FF14|int_(forro|coluna|teto))/.test(mat.name);
          if(clip ? !tri.some(p => p[0]*panel.side > 0.675) : !panel.test(c)) continue;
          if(trim && !clip && panel.moves && !tri.every(p => panel.test({x:p[0], y:p[1], z:p[2]}) &&
             panel.polys.some((poly, pi) => inside2d(poly, panel.signs[pi], p[panel.axes[0]], p[panel.axes[1]])))) continue;
          const inner = [];
          if(clip){
            const x = panel.side*0.675, outer = [];
            for(const piece of rest){
              const [a, b] = cut(piece, [x,-9], [x,9], [0,2], -panel.side); if(a.length > 2) outer.push(a);
              if(b.length > 2){ // a soleira fica na carroceria: so o que esta acima dela abre
                const [up, sill] = cut(b, [-9,0.47], [9,0.47], [2,1], 1); if(up.length > 2) inner.push(up); if(sill.length > 2) outer.push(sill); }
            }
            rest = outer;
          }
          panel.polys.forEach((poly, pi) => {
            const next = [];
            for(let piece of rest){
              if(longe(piece, panel.axes, panel.caixas[pi])){ next.push(piece); continue; }
              const left = [];
              for(let e = 0; e < poly.length && piece.length > 2; e++){
                const [inside, outside] = cut(piece, poly[e], poly[(e+1) % poly.length], panel.axes, panel.signs[pi]);
                if(outside.length > 2) left.push(outside);
                piece = inside;
              }
              if(piece.length > 2) emit(panel.name, mat, piece);
              next.push(...left);
            }
            rest = next.filter(p => p.length > 2);
          });
          rest.push(...inner);
        }
        rest.forEach(p => emit('corpo', mat, p));
      }
    }
  }
  return out;
}

export function toGroup(buckets, material = m => m){
  const group = new THREE.Group();
  for(const [mat, b] of buckets){
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    if(mat.userData.uv){ // tecido: projeta a textura
      const uv = [];
      for(let i = 0; i < b.pos.length; i += 3) uv.push(b.pos[i]*3.2, (b.pos[i+1] + b.pos[i+2])*3.2);
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    }
    group.add(new THREE.Mesh(g, material(mat)));
  }
  return group;
}
export const doorShape = [side([[598,385],[935,378],[960,430],[955,495],[940,575],[598,575]]), side([[262,385],[578,385],[576,575],[368,575],[350,505],[268,405]])];
