/* antena: a original (haste) ou a tipo tubarao, no teto */
import * as THREE from 'three';
import {toGroup} from './pecas.js';

// tira do corpo os triangulos da haste e do pe dela, para poder esconder
function original(corpo){
  const mine = new Map();
  for(const [mat, b] of corpo){
    if(mat.name !== 'Matte__FF141414' && mat.name !== 'int_coluna') continue;
    const keep = {pos:[], nor:[]}, take = {pos:[], nor:[]};
    for(let i = 0; i < b.pos.length; i += 9){
      const is = [0,3,6].every(o => Math.abs(b.pos[i+o]) < 0.035 && b.pos[i+o+1] > 1.58 && b.pos[i+o+2] > 1.36 && b.pos[i+o+2] < 1.63);
      const to = is ? take : keep;
      for(let k = i; k < i+9; k++){ to.pos.push(b.pos[k]); to.nor.push(b.nor[k]); }
    }
    b.pos = keep.pos; b.nor = keep.nor;
    if(take.pos.length) mine.set(mat, take);
  }
  return toGroup(mine);
}

// altura do teto no meio do carro, na posicao z
function roof(p, z){
  let y = 0;
  for(let i = 0; i < p.length; i += 9){
    const ax = p[i], az = p[i+2], bx = p[i+3] - ax, bz = p[i+5] - az, cx = p[i+6] - ax, cz = p[i+8] - az, d = bx*cz - cx*bz;
    if(Math.abs(d) < 1e-9) continue;
    const u = (-ax*cz - cx*(z - az)) / d, v = (bx*(z - az) + ax*bz) / d;
    if(u < 0 || v < 0 || u + v > 1) continue;
    y = Math.max(y, p[i+1] + u*(p[i+4] - p[i+1]) + v*(p[i+7] - p[i+1]));
  }
  return y;
}

// barbatana: secoes [posicao no comprimento, altura, meia largura], da frente para tras
function shark(paint){
  const FIN = [[0,0.004,0.006],[0.08,0.016,0.022],[0.22,0.036,0.036],[0.42,0.060,0.046],[0.62,0.084,0.050],[0.76,0.100,0.044],[0.86,0.108,0.032],[0.93,0.096,0.026],[1,0.040,0.022]];
  const N = 12, pos = [], index = [];
  for(const [t,h,w] of FIN){ // meia elipse um pouco afinada no topo
    const z = 1.27 + t*0.30, y = roof(paint, z) - 0.008;
    for(let k = 0; k <= N; k++){ const a = Math.PI*k/N, c = Math.cos(a); pos.push(-w*c*(0.55 + 0.45*Math.abs(c)), y + h*Math.pow(Math.sin(a), 0.9), z); }
  }
  for(let i = 0; i+1 < FIN.length; i++) for(let k = 0; k < N; k++){
    const a = i*(N+1) + k, b = a + 1, c = b + N + 1, d = a + N + 1;
    index.push(a,b,c, a,c,d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({roughness:0.32, clearcoat:1, clearcoatRoughness:0.04, side:THREE.DoubleSide});
  const fin = new THREE.Mesh(g, mat);
  // tampa de tras
  const back = new THREE.BufferGeometry(), end = pos.slice(-(N+1)*3), tris = [];
  for(let k = 1; k < N; k++) tris.push(...end.slice(0,3), ...end.slice(k*3, k*3+6));
  back.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3)); back.computeVertexNormals();
  fin.add(new THREE.Mesh(back, mat));
  return fin;
}

/* chame antes de montar o corpo: devolve as duas antenas e a funcao que troca */
export function antennas(corpo){
  const paint = [...corpo].find(([m]) => m.name.startsWith('Matte__FFFFFFFF'))[1].pos;
  const comum = original(corpo), tubarao = shark(paint), group = new THREE.Group();
  group.add(comum, tubarao);
  // a barbatana tem cor propria, com o mesmo acabamento da pintura
  const set = (name, color = '#101114', metal = 0.45) => {
    comum.visible = name !== 'tubarao'; tubarao.visible = name === 'tubarao';
    tubarao.material.color.set(color); tubarao.material.metalness = metal;
  };
  set('original');
  return {group, set};
}
