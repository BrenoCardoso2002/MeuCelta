/* O forro das portas e o porta-malas do modelo sao um emaranhado de triangulos que se quebra
   quando as pecas abrem. Aqui esse miolo sai (lataria, vidros e bancos ficam) e entram pecas limpas. */
import {PANELS, winding} from './pecas.js';
import {SAIL} from './forro.js';

const keepAlways = /^(Matte__FFFFFFFF|Translucent|emblema|int_(tecido|estampa|volante|carpete|caixa|teto))/;
const DOORS = ['portaDD','portaDE','portaTD','portaTE'];

const inPoly = (poly, sign, u, v) => poly.every((a,i) => { const b = poly[(i+1) % poly.length];
  return sign * ((b[0]-a[0])*(v-a[1]) - (b[1]-a[1])*(u-a[0])) / Math.hypot(b[0]-a[0], b[1]-a[1]) >= -0.04; });

function filter(bucket, drop, reach){
  const pos = [], nor = [], p = bucket.pos;
  for(let i = 0; i < p.length; i += 9){
    const c = [(p[i]+p[i+3]+p[i+6])/3, (p[i+1]+p[i+4]+p[i+7])/3, (p[i+2]+p[i+5]+p[i+8])/3];
    if(drop(c) || (reach && [0,3,6].some(o => reach([p[i+o], p[i+o+1], p[i+o+2]])))) continue;
    for(let k = 0; k < 9; k++){ pos.push(p[i+k]); nor.push(bucket.nor[i+k]); }
  }
  bucket.pos = pos; bucket.nor = nor;
}
const roda = ([x,y,z]) => Math.abs(x) > 0.6 && [-1.466, 1.648].some(w => Math.hypot(z-w, y-0.334) < 0.39);

export function cleanInterior(parts){
  const polys = DOORS.flatMap(n => PANELS[n].polys.map(poly => ({poly, sign:winding(poly)})));
  const doorway = ([x,y,z]) => Math.abs(x) > 0.60 && Math.abs(x) < 0.87 && y > 0.27 && y < 1.02 && !roda([x,y,z]) &&
    !(z < -0.62 && y > 0.62) && polys.some(({poly,sign}) => inPoly(poly, sign, z, y));
  const boot = ([x,y,z]) => Math.abs(x) < 0.74 && y > 0.40 && y < 1.16 && z > 1.46 && (z < 2.08 || (z < 2.17 && y > 0.74 && Math.abs(x) < 0.66));
  // no porta-malas basta uma ponta entrar: sao triangulos compridos que atravessam o vao
  for(const [mat, b] of parts.corpo){
    const tralha = !keepAlways.test(mat.name) || mat.name === 'int_caixa';
    if(tralha) filter(b, c => (!keepAlways.test(mat.name) && doorway(c)) || boot(c), v => v[2] > 1.53 && boot(v));
  }
  // nas portas sobra so a lataria, o vidro e o que fica acima da linha do vidro
  for(const n of DOORS) for(const [mat, b] of parts[n]) if(!keepAlways.test(mat.name)) filter(b, ([x,y]) => Math.abs(x) < 0.87 && y < 1.02);
  // acima da linha do vidro sobravam cacos apontando para dentro: sai o que passa do plano do vidro
  // (o acabamento de fora, como a coluna preta, fica)
  for(const n of DOORS){
    let zmin = 9, k = 0, sy = 0, sx = 0, syy = 0, sxy = 0;
    for(const [mat, b] of parts[n]) if(/^Translucent/.test(mat.name))
      for(let i = 0; i < b.pos.length; i += 3){ const x = Math.abs(b.pos[i]), y = b.pos[i+1]; k++; zmin = Math.min(zmin, b.pos[i+2]); sy += y; sx += x; syy += y*y; sxy += x*y; }
    if(k < 3) continue;
    const slope = (k*sxy - sx*sy) / (k*syy - sy*sy), base = (sx - slope*sy) / k;
    const front = /^portaD/.test(n); // no canto do retrovisor sai tudo: entra uma peca lisa
    const dentro = ([x,y,z]) => y > 0.95 && (Math.abs(x) < base + slope*y - 0.012 || (front && y < 1.3 && z < zmin + SAIL));
    for(const [mat, b] of parts[n]) if(/^(Matte__FF141414|int_)/.test(mat.name)) filter(b, dentro, dentro); // o espelho (cromado) fica
  }
  // pedacos de baixo, de dentro do porta-malas, que iam parar na tampa e subiam junto: voltam pro corpo
  for(const [mat, b] of parts.malas) if(mat.name.startsWith('Matte__FFFFFFFF')){
    const fica = {pos:[], nor:[]}, volta = {pos:[], nor:[]};
    for(let i = 0; i < b.pos.length; i += 9){
      const baixo = [0,3,6].every(o => b.pos[i+o+1] < 0.85 && b.pos[i+o+2] < 2.0), to = baixo ? volta : fica;
      to.pos.push(...b.pos.slice(i, i+9)); to.nor.push(...b.nor.slice(i, i+9));
    }
    const corpo = parts.corpo.get(mat);
    if(corpo){ corpo.pos = corpo.pos.concat(volta.pos); corpo.nor = corpo.nor.concat(volta.nor); }
    b.pos = fica.pos; b.nor = fica.nor;
  }
  // forro preto da caixa de roda que atravessava o pneu: encosta para dentro
  for(const [mat, b] of parts.corpo) if(mat.name === 'int_caixa')
    for(let i = 0; i < b.pos.length; i += 3){ const x = b.pos[i], y = b.pos[i+1], z = b.pos[i+2];
      if(Math.abs(x) > 0.7 && [-1.466, 1.648].some(w => Math.hypot(z - w, y - 0.219) < 0.39)) b.pos[i] = Math.sign(x) * 0.7; }
  // na tampa: so acompanha o que esta colado na lataria ou no vidro dela
  const near = new Map(), key = (x,y) => Math.round(x/0.08) + ',' + Math.round(y/0.08);
  for(const [mat, b] of parts.malas) if(/^(Matte__FFFFFFFF|Translucent)/.test(mat.name))
    for(let i = 0; i < b.pos.length; i += 3){ const k = key(b.pos[i], b.pos[i+1]); near.set(k, Math.max(near.get(k) ?? -9, b.pos[i+2])); }
  const colado = ([x,y,z]) => { for(const dx of [-0.08,0,0.08]) for(const dy of [-0.08,0,0.08]){ const n = near.get(key(x+dx, y+dy)); if(n !== undefined && z > n - 0.06) return true; } return false; };
  for(const [mat, b] of parts.malas) if(!/^(Matte__FFFFFFFF|Translucent|emblema)/.test(mat.name)) filter(b, c => !colado(c) || Math.abs(c[0]) > 0.62);
}
