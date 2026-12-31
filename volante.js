/* o aro do volante do modelo e serrilhado: sai e entra um aro liso no mesmo lugar */
import * as THREE from 'three';

const C = [-0.345, 0.9105, -0.4185], TILT = -0.48, R = 0.238;

export function steering(corpo){
  const cos = Math.cos(TILT), sin = Math.sin(TILT);
  for(const [mat, b] of corpo){
    if(!/^(int_volante|int_painel|Matte__FF141414)$/.test(mat.name)) continue;
    const pos = [], nor = [];
    for(let i = 0; i < b.pos.length; i += 9){
      const [x,y,z] = [0,1,2].map(k => (b.pos[i+k] + b.pos[i+3+k] + b.pos[i+6+k])/3 - C[k]);
      const up = y*cos + z*sin, off = z*cos - y*sin, r = Math.hypot(x, up); // coordenadas no plano do volante
      if(r > 0.214 && r < 0.29 && Math.abs(off) < 0.06) continue;
      for(let k = i; k < i+9; k++){ pos.push(b.pos[k]); nor.push(b.nor[k]); }
    }
    b.pos = pos; b.nor = nor;
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 20, 72), new THREE.MeshStandardMaterial({color:0x151517, roughness:0.55}));
  rim.position.set(...C); rim.rotation.x = TILT;
  return rim;
}
