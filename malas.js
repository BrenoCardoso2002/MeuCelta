/* porta-malas como o do carro de verdade: lateral na cor do carro com o ressalto da roda,
   carpete, encosto do banco, borracha em volta da abertura, tampao com cordinhas e amortecedores */
import * as THREE from 'three';
import {depthMap} from './depth.js';

const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});
// contorno da abertura visto de tras (x, y), o mesmo do corte da tampa
const OPENING = [[-0.53,1.545],[0.53,1.545],[0.66,1.21],[0.605,1.05],[0.605,0.70],[-0.605,0.70],[-0.605,1.05],[-0.66,1.21]];

export function bootParts(root, pivot, inner, paint){
  const carpet = std(0x1b1c1f, 0, 0.97), quilt = std(0x24262a, 0, 0.95), board = std(0x3b3e44, 0, 0.9), black = std(0x0e0f10, 0.1, 0.65), chrome = std(0xb9bcc2, 0.85, 0.3);
  const bare = paint.clone(); bare.color = paint.color; // mesma cor do carro, sem o cinza do avesso
  bare.onBeforeCompile = () => {}; bare.customProgramCacheKey = () => 'lata-nua'; bare.metalness = 0.4; bare.roughness = 0.45;
  const add = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); parent.add(m); return m; };
  const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);

  add(root, box(1.24,0.02,0.64), carpet, 0,0.555,1.76);                    // assoalho
  add(root, box(1.24,0.50,0.03), quilt, 0,0.81,1.45);                      // encosto do banco traseiro
  for(let i = -5; i <= 5; i++) add(root, box(0.012,0.42,0.008), carpet, i*0.108, 0.80, 1.468); // costuras
  for(const s of [-1,1]){
    const wall = new THREE.Shape([[1.44,0.555],[2.06,0.555],[2.07,0.95],[1.88,1.04],[1.44,1.06]].map(([z,y]) => new THREE.Vector2(z,y)));
    const geo = new THREE.ShapeGeometry(wall), p = geo.attributes.position;
    for(let k = 0; k < p.count; k++) p.setXYZ(k, s*0.645, p.getY(k), p.getX(k));
    geo.computeVertexNormals(); root.add(new THREE.Mesh(geo, bare));
    // ressalto da caixa de roda e torre do amortecedor
    const hump = add(root, new THREE.CylinderGeometry(0.21,0.21,0.14,32,1,false,0,Math.PI), bare, s*0.575, 0.565, 1.69);
    hump.rotation.z = Math.PI/2; // meio cilindro deitado, curva pra cima
    add(root, new THREE.CylinderGeometry(0.055,0.075,0.09,24), bare, s*0.585, 0.80, 1.63);
    add(root, new THREE.CylinderGeometry(0.03,0.03,0.035,20), black, s*0.585, 0.86, 1.63);
    add(root, box(0.05,0.035,0.36), board, s*0.615, 1.035, 1.64);           // apoio do tampao
  }
  add(root, box(1.24,0.15,0.03), bare, 0,0.625,2.075);                     // parede de carga
  add(root, box(0.16,0.035,0.045), black, 0,0.70,2.075);                   // fecho

  // borracha em volta da abertura, na profundidade da tampa
  const map = depthMap(inner, false);
  const edge = (shrink, back) => OPENING.map(([x,y]) => {
    const px = x*shrink, py = 1.12 + (y-1.12)*shrink;
    let z = null;
    for(const k of [1, 0.97, 0.93, 0.88]){ z = map(x*k, 1.12 + (y-1.12)*k); if(z !== null) break; }
    return new THREE.Vector3(px, py, (z ?? 1.95) - back);
  });
  const loop = pts => new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.12);
  add(root, new THREE.TubeGeometry(loop(edge(0.975, 0.075)), 160, 0.022, 10, true), black, 0,0,0);

  // na tampa: borda pintada, caixa preta do limpador e trava
  const lid = new THREE.Group(); lid.position.set(-pivot.position.x, -pivot.position.y, -pivot.position.z); pivot.add(lid);
  add(lid, new THREE.TubeGeometry(loop(edge(0.95, 0.045)), 160, 0.016, 10, true), bare, 0,0,0);
  const at = y => (map(0, y) ?? 2.1) - 0.055;
  add(lid, box(0.20,0.11,0.06), black, 0, 1.085, at(1.085));
  add(lid, box(0.07,0.05,0.05), chrome, 0, 0.735, at(0.735));
  lid.traverse(o => o.userData.panel = 'malas');

  // tampao: preso na frente, levanta um pouco puxado pelas cordinhas
  const shelf = new THREE.Group(); shelf.position.set(0, 1.065, 1.45); root.add(shelf);
  const top = new THREE.Shape([[-0.60,0],[0.60,0],[0.56,0.46],[-0.56,0.46]].map(([x,z]) => new THREE.Vector2(x,z)));
  const tg = new THREE.ExtrudeGeometry(top, {depth:0.022, bevelEnabled:false}); tg.rotateX(Math.PI/2);
  add(shelf, tg, board, 0,0.011,0);

  const rod = (r, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,8), mat); root.add(m); return m; };
  const up = new THREE.Vector3(0,1,0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  const stretch = (m, from, to) => { d.subVectors(to, from); m.scale.y = d.length(); m.position.copy(from).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); };
  const onLid = (out, x, y, z) => out.set(x, y, z).sub(pivot.position0).applyQuaternion(pivot.quaternion).add(pivot.position);
  pivot.position0 = pivot.position.clone();
  const sides = [-1,1].map(s => ({s, strut:rod(0.011, black), cord:rod(0.003, black)}));
  return k => { // k: 0 fechada, 1 aberta
    shelf.rotation.x = -0.32*k;
    for(const {s, strut, cord} of sides){
      stretch(strut, a.set(s*0.60, 1.10, 1.87), onLid(b, s*0.575, 1.24, 1.93));
      strut.visible = k > 0.25;
      a.set(s*0.52, 0.012, 0.44).applyEuler(shelf.rotation).add(shelf.position);
      stretch(cord, a, onLid(b, s*0.50, 1.12, at(1.12) + 0.02));
      cord.visible = k > 0.25;
    }
  };
}
