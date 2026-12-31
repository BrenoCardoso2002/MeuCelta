/* Celta 2 portas: a porta da frente fica mais comprida, a coluna vai para tras
   e o vidro de tras vira fixo. Medidas tiradas de fotos de lado do 2 portas. */
import * as THREE from 'three';
import {cut, winding} from './pecas.js';

const FROM = [-0.95, 0.38, 1.62], TO = [-0.95, 0.68, 1.62]; // coluna central: 0.38 -> 0.68
const clamp = v => Math.max(0, Math.min(1, v));
export function warpZ(x, y, z){
  if(z <= FROM[0] || z >= FROM[2]) return z;
  if(Math.abs(x) > 0.915 && y > 0.95 && y < 1.22 && z < -0.4) return z; // o retrovisor nao estica junto com a porta
  const i = z < FROM[1] ? 0 : 1, to = TO[i] + (z - FROM[i]) / (FROM[i+1] - FROM[i]) * (TO[i+1] - TO[i]);
  const lateral = clamp((Math.abs(x) - (0.57 - 0.05*clamp((y - 1.0)/0.15))) / 0.06);
  const roda = clamp((Math.hypot(z - 1.648, y - 0.334) - 0.37) / 0.05);
  return z + (to - z) * lateral * roda;
}
export function warpBuckets(parts){
  // bancos, painel e carpete ficam no lugar; o resto da lateral acompanha a coluna
  for(const name in parts) for(const [mat, b] of parts[name]) if(!/^int_(tecido|estampa|painel|volante|carpete)/.test(mat.name))
    for(let i = 0; i < b.pos.length; i += 3){
      b.pos[i+2] = warpZ(b.pos[i], b.pos[i+1], b.pos[i+2]);
    }
}

const lerp = (table, y) => { // tabela [[y,z], ...] com y crescente
  if(y <= table[0][0]) return table[0][1];
  for(let i = 1; i < table.length; i++) if(y <= table[i][0]){ const [a,za] = table[i-1], [b,zb] = table[i]; return za + (zb-za)*(y-a)/(b-a); }
  return table.at(-1)[1];
};
const DOOR = [[0.24,0.386],[0.72,0.36],[0.99,0.362],[1.565,0.455]];       // borda de tras da porta (modelo 4p)

/* lataria lisa por cima da emenda e da macaneta da porta traseira */
export function quarter(bucket, paint){
  const group = new THREE.Group();
  /* a que profundidade a lataria esta em cada (y,z): os triangulos vao para uma grade de 6 cm
     e a conta e feita no plano, bem mais rapido que lancar raios contra o modelo */
  const cell = 0.06, grid = {'-1':new Map(), '1':new Map()}, p = bucket.pos;
  for(let i = 0; i < p.length; i += 9){
    const s = p[i] > 0 ? 1 : -1, t = [p[i]*s, p[i+1], p[i+2], p[i+3]*s, p[i+4], p[i+5], p[i+6]*s, p[i+7], p[i+8]];
    if(Math.max(t[0],t[3],t[6]) < 0.6 || Math.max(t[1],t[4],t[7]) < 0.25 || Math.min(t[1],t[4],t[7]) > 1.47 ||
       Math.max(t[2],t[5],t[8]) < 0.55 || Math.min(t[2],t[5],t[8]) > 1.85) continue;
    for(let y = Math.floor(Math.min(t[1],t[4],t[7])/cell); y <= Math.floor(Math.max(t[1],t[4],t[7])/cell); y++)
      for(let z = Math.floor(Math.min(t[2],t[5],t[8])/cell); z <= Math.floor(Math.max(t[2],t[5],t[8])/cell); z++){
        const k = y*1000 + z; (grid[s].get(k) || grid[s].set(k, []).get(k)).push(t);
      }
  }
  const hit = (s, y, z) => {
    let best = 0;
    for(const [ax,ay,az, bx,by,bz, cx,cy,cz] of grid[s].get(Math.floor(y/cell)*1000 + Math.floor(z/cell)) || []){
      const d = (by-cy)*(az-cz) + (cz-bz)*(ay-cy);
      if(Math.abs(d) < 1e-9) continue;
      const u = ((by-cy)*(z-cz) + (cz-bz)*(y-cy))/d, v = ((cy-ay)*(z-cz) + (az-cz)*(y-cy))/d, w = 1-u-v;
      if(u >= -1e-4 && v >= -1e-4 && w >= -1e-4) best = Math.max(best, u*ax + v*bx + w*cx);
    }
    return best;
  };
  /* tira da lataria antiga o que esta dentro do contorno (um trapezio convexo por linha) */
  const erase = (s, ys, z0, z1) => {
    for(let r = 0; r + 1 < ys.length; r++){
      const a = ys[r], b = ys[r+1], poly = [[z0(a), a], [z1(a), a], [z1(b), b], [z0(b), b]], sign = winding(poly);
      const pos = [], nor = [];
      for(let i = 0; i < bucket.pos.length; i += 9){
        const P = bucket.pos, N = bucket.nor;
        const tri = [0,3,6].map(k => [P[i+k], P[i+k+1], P[i+k+2], N[i+k], N[i+k+1], N[i+k+2]]);
        const keep = [];
        if(tri.every(p => p[0]*s > 0.7) && Math.max(tri[0][1],tri[1][1],tri[2][1]) > a && Math.min(tri[0][1],tri[1][1],tri[2][1]) < b){
          let piece = tri;
          for(let e = 0; e < 4 && piece.length > 2; e++){
            const [inside, outside] = cut(piece, poly[e], poly[(e+1) % 4], [2,1], sign);
            if(outside.length > 2) keep.push(outside);
            piece = inside;
          }
        } else keep.push(tri);
        for(const q of keep) for(let j = 1; j + 1 < q.length; j++) for(const p of [q[0], q[j], q[j+1]]){ pos.push(p[0],p[1],p[2]); nor.push(p[3],p[4],p[5]); }
      }
      bucket.pos = pos; bucket.nor = nor;
    }
  };

  const Y0 = 0.29, Y1 = 0.985, rows = 34, cols = 40;
  const edge = y => warpZ(0.9, y, lerp(DOOR, y)) + 0.012;
  const arch = y => Math.abs(y - 0.334) < 0.43 ? 1.648 - Math.sqrt(0.43**2 - (y-0.334)**2) : 1.74;
  const levels = Array.from({length:rows+1}, (_,r) => Y0 + (Y1-Y0)*r/rows);
  for(const s of [-1,1]){
    const exact = [], xs = [], zs = [], ys = [], W = cols + 1;
    for(const y of levels){
      const a = edge(y), b = arch(y);
      for(let c = 0; c <= cols; c++){
        const z = a + (b-a)*c/cols;
        ys.push(y); zs.push(z); exact.push(hit(s, y, z));
        xs.push(Math.max(...[-0.14,-0.07,-0.03,0,0.03,0.07,0.14].map(d => hit(s, y, Math.max(a, Math.min(b, z+d))))));
      }
    }
    // o friso da porta antiga sai: a coluna e refeita entre a linha de baixo e a de cima dele
    const band = levels.map((y,r) => y > 0.47 && y < 0.64 ? r : -1).filter(r => r >= 0), r0 = band[0] - 1, r1 = band.at(-1) + 1;
    for(let c = 0; c <= cols; c++) for(const r of band) xs[r*W+c] = xs[r0*W+c] + (xs[r1*W+c] - xs[r0*W+c]) * (r-r0)/(r1-r0);
    for(let pass = 0; pass < 20; pass++){ // alisa so no comprimento, para manter o vinco da lateral
      const copy = xs.slice();
      for(let r = 0; r <= rows; r++) for(let c = 1; c < cols; c++){ const i = r*W + c; xs[i] = (copy[i-1] + copy[i]*2 + copy[i+1]) / 4; }
    }
    const pos = [], index = [];
    for(let i = 0; i < xs.length; i++){
      const r = Math.floor(i/W), c = i % W;
      // nas bordas de tras, de cima e de baixo encosta na lataria original, sem degrau
      const k = Math.min(1, (cols - c)/11, r/3, (rows - r)/3);
      pos.push(s*(exact[i] > 0.6 ? exact[i] + (xs[i] - exact[i])*k : xs[i]), ys[i], zs[i]);
    }
    for(let r = 0; r < rows; r++) for(let c = 0; c < cols; c++){
      const i = r*W + c, q = [i, i+1, i+W+1, i+W];
      if(q.some(k => Math.abs(pos[k*3]) < 0.6)) continue;
      index.push(q[0],q[1],q[2], q[0],q[2],q[3]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, paint));
    erase(s, levels, edge, arch);
  }
  return group;
}
