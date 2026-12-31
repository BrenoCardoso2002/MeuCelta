/* Partes que o modelo nao tem: motor, forro do porta-malas e freios. */
import * as THREE from 'three';
const std = (color, metalness=0.2, roughness=0.6) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});
function add(parent, geo, mat, x, y, z, rx=0, ry=0, rz=0){
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); parent.add(m); return m;
}
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);
const cyl = (r,h,s=28) => new THREE.CylinderGeometry(r,r,h,s);

export function engine(){
  const g = new THREE.Group();
  const bay = std(0x141518), alu = std(0x8d9096,0.8,0.45), plastic = std(0x1d1e21,0.1,0.5), red = std(0xc11820), white = std(0xd9dcd2,0,0.35);
  add(g, box(1.16,0.02,0.86), bay, 0,0.36,-1.66);                  // assoalho do cofre
  add(g, box(1.16,0.34,0.02), bay, 0,0.53,-1.22);                  // parede corta-fogo
  for(const x of [-0.58,0.58]) add(g, box(0.02,0.28,0.86), bay, x,0.50,-1.66);
  add(g, box(0.52,0.22,0.30), alu, 0.05,0.49,-1.66);               // bloco
  add(g, box(0.48,0.07,0.20), plastic, 0.05,0.635,-1.66);          // tampa de valvulas
  add(g, cyl(0.035,0.02), std(0xe3a400), 0.19,0.68,-1.66);         // bocal de oleo
  for(let i=0;i<4;i++) add(g, new THREE.TorusGeometry(0.1,0.022,10,20,Math.PI), plastic, -0.12+i*0.11,0.56,-1.53, 0,Math.PI/2,0); // coletor
  add(g, box(0.26,0.11,0.22), plastic, -0.38,0.63,-1.76);          // caixa do filtro de ar
  add(g, cyl(0.04,0.22), plastic, -0.2,0.64,-1.74, 0,0,Math.PI/2);
  add(g, box(0.2,0.18,0.15), plastic, 0.44,0.52,-1.45);            // bateria
  add(g, cyl(0.014,0.035), red, 0.39,0.625,-1.45);
  add(g, cyl(0.014,0.035), alu, 0.49,0.625,-1.45);
  add(g, box(0.82,0.24,0.04), std(0x34363a,0.6,0.5), 0,0.49,-2.09); // radiador
  add(g, cyl(0.055,0.11), white, -0.46,0.6,-1.34);                 // reservatorio de agua
  add(g, cyl(0.03,0.015), std(0x1556c0), -0.46,0.665,-1.34);
  add(g, cyl(0.045,0.08), white, 0.34,0.63,-1.3);                  // fluido de freio
  add(g, cyl(0.022,0.6,12), plastic, -0.14,0.6,-1.93, 0.1,0,1.25);  // mangueira
  return g;
}

export function trunk(){
  const g = new THREE.Group(), carpet = std(0x232428,0,0.95), board = std(0x34363b,0,0.9), rubber = std(0x101112,0,0.8);
  add(g, box(1.16,0.02,0.64), carpet, 0,0.555,1.77);                      // assoalho
  add(g, box(1.20,0.52,0.03), carpet, 0,0.81,1.45);                       // costas do banco traseiro
  for(const x of [-0.59,0.59]){
    add(g, box(0.03,0.36,0.62), carpet, x,0.73,1.77);                     // laterais
    add(g, box(0.10,0.20,0.34), carpet, x*0.89,0.66,1.70);                // caixa de roda por dentro
  }
  add(g, box(1.16,0.14,0.03), board, 0,0.625,2.085);                      // borda de carga
  add(g, box(1.16,0.03,0.05), rubber, 0,0.70,2.09);                       // borracha
  add(g, box(1.14,0.035,0.50), board, 0,1.075,1.70);                      // tampao
  add(g, new THREE.TorusGeometry(0.11,0.012,8,32), std(0x3a3d44), 0,0.57,1.80, Math.PI/2); // tampa do estepe
  return g;
}

/* disco e pinca na frente, tambor atras, como no Celta */
export function brakes(){
  const g = new THREE.Group();
  const iron = std(0x9a9da3,0.9,0.35), dark = std(0x34353a,0.7,0.55), red = std(0xc5101c,0.5,0.35);
  for(const s of [-1,1]){
    const x = s*0.80, y = 0.334;
    add(g, cyl(0.19,0.028,48), iron, x,y,-1.466, 0,0,Math.PI/2);
    add(g, cyl(0.085,0.075), dark, x,y,-1.466, 0,0,Math.PI/2);
    const caliper = new THREE.Mesh(new THREE.TorusGeometry(0.165,0.034,14,24,1.35), red);
    caliper.rotation.y = Math.PI/2; caliper.position.set(x+s*0.02,y,-1.466);
    caliper.rotateZ(Math.PI - 0.55); g.add(caliper);
    add(g, cyl(0.15,0.09,40), dark, s*0.79,y,1.648, 0,0,Math.PI/2);
    add(g, new THREE.TorusGeometry(0.11,0.008,8,40), iron, s*0.838,y,1.648, 0,Math.PI/2);
  }
  return g;
}

/* forro das caixas de roda: tampa o miolo bagunçado do modelo atras das rodas */
export function wheelWells(){
  const g = new THREE.Group(), black = new THREE.MeshBasicMaterial({color:0x08080a, side:THREE.DoubleSide});
  const r = 0.412, from = -0.3, arc = Math.PI + 0.6;
  for(const s of [-1,1]) for(const z of [-1.466, 1.648]){
    add(g, new THREE.CylinderGeometry(r, r, 0.19, 48, 1, true, from, arc), black, s*0.755, 0.334, z, 0, 0, Math.PI/2);
    add(g, new THREE.CircleGeometry(r, 48, from, arc), black, s*0.66, 0.334, z, 0, Math.PI/2);
  }
  return g;
}
