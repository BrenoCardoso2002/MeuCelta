/* o retrovisor do modelo vem picado (lascas e pedacos soltos): sai inteiro e entra um liso */
import * as THREE from 'three';

const CX = 1.028, CY = 1.068, BACK = -0.62, DEPTH = 0.13, A = 0.1, B = 0.075, N = 40;

export function clearMirrors(parts){
  const velho = (b, i) => [0,3,6].every(k => { const x = Math.abs(b.pos[i+k]), y = b.pos[i+k+1], z = b.pos[i+k+2];
    return x > 0.875 && x < 1.14 && y > 0.975 && y < 1.19 && z > -0.69 && z < -0.43; });
  for(const n of ['corpo','portaDD','portaDE','retroD','retroE']) for(const [, b] of parts[n]){
    const pos = [], nor = [];
    for(let i = 0; i < b.pos.length; i += 9) if(!velho(b, i)) for(let k = i; k < i+9; k++){ pos.push(b.pos[k]); nor.push(b.nor[k]); }
    b.pos = pos; b.nor = nor;
  }
}

/* contorno visto de tras: retangulo bem arredondado, um pouco mais baixo na ponta de fora */
const outline = (side, scale) => Array.from({length:N}, (_, i) => {
  const c = Math.cos(i/N*Math.PI*2), s = Math.sin(i/N*Math.PI*2), r = v => Math.sign(v) * Math.abs(v)**0.6;
  return [side * (CX + A*scale*r(c)), CY + B*scale*r(s)*(1 - 0.1*(c+1))];
});

export function mirror(side, paint){
  const group = new THREE.Group(), pos = [], idx = [], rings = 10;
  for(let k = 0; k <= rings; k++){ const t = k/rings, scale = Math.sqrt(1 - t*t*0.93);
    for(const [x,y] of outline(side, scale)) pos.push(x, y, BACK - DEPTH*t); }
  for(let k = 0; k < rings; k++) for(let i = 0; i < N; i++){
    const a = k*N+i, b = k*N+(i+1)%N; idx.push(a, a+N, b, b, a+N, b+N); }
  const tip = pos.length/3; pos.push(side*CX, CY, BACK - DEPTH);
  const back = tip + 1; pos.push(side*CX, CY, BACK);
  for(let i = 0; i < N; i++){ idx.push(rings*N+i, tip, rings*N+(i+1)%N); }
  const shell = new THREE.BufferGeometry(); shell.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  shell.setIndex(idx); shell.computeVertexNormals();
  const cover = new THREE.Mesh(shell, paint);
  const lid = new THREE.BufferGeometry(); lid.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  lid.setIndex(Array.from({length:N}, (_, i) => [back, i, (i+1)%N]).flat()); lid.computeVertexNormals();
  const rubber = new THREE.MeshStandardMaterial({color:0x0d0e10, roughness:0.6, side:THREE.DoubleSide});
  const glassShape = new THREE.Shape(outline(side, 0.84).map(([x,y]) => new THREE.Vector2(x,y)));
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(glassShape),
    new THREE.MeshStandardMaterial({color:0x9aa7b8, metalness:0.45, roughness:0.15, emissive:0x252d3a, side:THREE.DoubleSide}));
  glass.position.z = BACK + 0.002;
  // pe que prende no canto da porta
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.11, 20), rubber);
  stalk.position.set(side*0.89, CY - 0.035, BACK - 0.06); stalk.rotation.z = side*-Math.PI/2; stalk.scale.set(0.8, 1, 1.3);
  group.add(cover, new THREE.Mesh(lid, rubber), glass, stalk);
  group.name = 'retrovisor';
  return {group, cover};
}
