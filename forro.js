/* forro de porta do Celta: plastico moldado, faixa de tecido, apoio de braco em curva,
   porta-treco, alto-falante, macaneta no vao e manivela do vidro */
import * as THREE from 'three';
const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});

function rounded(pts, r = 0.3){ // poligono com os cantos arredondados
  const s = new THREE.Shape(), n = pts.length, mix = (a,b,k) => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k];
  for(let i = 0; i < n; i++){
    const p = pts[i], a = mix(p, pts[(i+n-1)%n], r), b = mix(p, pts[(i+1)%n], r);
    i ? s.lineTo(...a) : s.moveTo(...a);
    s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  return s;
}

export function doorCard(shape, s, warp){ // shape: [[z,y]], s: +1 lado direito, -1 esquerdo
  const plate = std(0x44474e, 0, 0.78), soft = std(0x2a2d36, 0, 0.95), arm = std(0x33353b, 0, 0.6), dark = std(0x131417, 0, 0.7), chrome = std(0xc3c6cc, 0.85, 0.3);
  const g = new THREE.Group(), zs = shape.map(q => q[0]), a = Math.min(...zs), b = Math.max(...zs);
  const Z = (t, y) => warp(a + (b-a)*t, y); // t: 0 = frente, 1 = tras
  /* extruda um contorno [t,y] a partir de |x| = face, crescendo para dentro da cabine */
  const piece = (form, face, depth, mat, bevel = 0.008) => {
    const geo = new THREE.ExtrudeGeometry(form, {depth, bevelEnabled:bevel > 0, bevelSize:bevel, bevelThickness:bevel, bevelSegments:3, curveSegments:10});
    const p = geo.attributes.position;
    for(let k = 0; k < p.count; k++){ const t = p.getX(k), y = p.getY(k), d = p.getZ(k); p.setXYZ(k, s*(face - d), y, Z(t, y)); }
    geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, mat));
  };
  const outline = shape.map(([z,y]) => [(z-a)/(b-a), y]);
  piece(rounded(outline, 0.08), 0.815, 0.07, plate);
  piece(rounded([[0.02,0.985],[0.98,0.985],[0.98,0.93],[0.02,0.93]], 0.12), 0.76, 0.05, dark, 0.012);      // soleira do vidro
  piece(rounded([[0.30,0.90],[0.93,0.90],[0.93,0.75],[0.38,0.76]], 0.25), 0.736, 0.008, soft);              // faixa de tecido
  piece(rounded([[0.10,0.80],[0.34,0.70],[0.92,0.735],[0.92,0.665],[0.36,0.625],[0.10,0.73]], 0.28), 0.736, 0.05, arm, 0.014); // apoio de braco
  piece(rounded([[0.22,0.545],[0.93,0.545],[0.86,0.40],[0.30,0.40]], 0.22), 0.736, 0.03, plate, 0.012);     // porta-treco
  piece(rounded([[0.27,0.525],[0.87,0.525],[0.86,0.505],[0.28,0.505]], 0.3), 0.69, 0.004, dark, 0.003);     // boca do porta-treco
  piece(rounded([[0.09,0.905],[0.27,0.895],[0.27,0.825],[0.09,0.83]], 0.35), 0.736, 0.006, dark);           // vao da macaneta
  piece(rounded([[0.12,0.878],[0.24,0.872],[0.24,0.852],[0.12,0.855]], 0.4), 0.724, 0.012, chrome, 0.005);  // macaneta

  const round = (r, len, mat, x, y, t) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,32), mat); m.rotation.z = Math.PI/2; m.position.set(s*x, y, Z(t,y)); g.add(m); return m; };
  round(0.085, 0.022, dark, 0.732, 0.52, 0.11);                                                              // alto-falante
  for(const r of [0.082, 0.056, 0.03]){ const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), arm); ring.rotation.y = Math.PI/2; ring.position.set(s*0.72, 0.52, Z(0.11,0.52)); g.add(ring); }
  round(0.028, 0.03, dark, 0.722, 0.585, 0.36);                                                              // manivela
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.026, 0.11), arm); haste.position.set(s*0.708, 0.575, Z(0.36,0.57) + 0.045); haste.rotation.x = 0.25; g.add(haste);
  round(0.017, 0.045, dark, 0.692, 0.561, 0.36).position.z += 0.092;
  return g;
}
