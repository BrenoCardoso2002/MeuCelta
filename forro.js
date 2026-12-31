/* forro de porta: chapa que segue o contorno, apoio de braco, porta-treco, alto-falante, macaneta e manivela */
import * as THREE from 'three';
const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});

export function doorCard(shape, s, warp){ // shape: [[z,y]], s: +1 lado direito, -1 esquerdo
  const plate = std(0x3b3e44, 0, 0.8), soft = std(0x26282d, 0, 0.9), dark = std(0x141518, 0, 0.7), chrome = std(0xb9bcc2, 0.8, 0.35);
  const g = new THREE.Group();
  const pts = shape.map(([z,y]) => new THREE.Vector2(z,y));
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), {depth:0.07, bevelEnabled:false});
  const p = geo.attributes.position;
  for(let k = 0; k < p.count; k++){ const z = p.getX(k), y = p.getY(k), d = p.getZ(k); p.setXYZ(k, s*(0.745 + d), y, warp(z, y)); }
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, plate));
  const zs = shape.map(q => q[0]), a = Math.min(...zs), b = Math.max(...zs);
  const at = t => a + (b-a)*t; // t: 0 = frente, 1 = tras
  const box = (mat, x, y, t0, t1, h, w) => {
    const z0 = warp(at(t0), y), z1 = warp(at(t1), y);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, z1-z0), mat); m.position.set(s*x, y, (z0+z1)/2); g.add(m); return m;
  };
  box(dark,  0.755, 0.955, 0.03, 0.97, 0.045, 0.06);   // soleira do vidro
  box(soft,  0.737, 0.800, 0.10, 0.90, 0.150, 0.018);  // tecido
  box(plate, 0.712, 0.700, 0.22, 0.86, 0.045, 0.075);  // apoio de braco
  box(dark,  0.728, 0.445, 0.20, 0.82, 0.105, 0.045);  // porta-treco
  box(chrome,0.732, 0.850, 0.60, 0.74, 0.030, 0.014);  // macaneta interna
  const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.02,32), dark);
  speaker.rotation.z = Math.PI/2; speaker.position.set(s*0.738, 0.52, warp(at(0.16), 0.52)); g.add(speaker);
  const crank = box(dark, 0.722, 0.655, 0.34, 0.37, 0.085, 0.022); crank.rotation.x = 0.7;
  return g;
}
