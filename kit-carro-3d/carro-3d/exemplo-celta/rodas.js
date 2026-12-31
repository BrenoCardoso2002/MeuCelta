/* Rodas esportivas no estilo das OZ aro 15 (6 pares de raios), em tres cores. */
import * as THREE from 'three';

export const CORES = {bronze:0x8a6a46, grafite:0x60656d, prata:0xc9ccd1};

/* um raio: barra que afina e vem para a frente do cubo ate a borda. a = angulo, r = distancia do centro */
function spoke(r0, a0, r1, a1, w0, w1){
  const pts = [];
  for(const [r, a, w, z, t] of [[r0,a0,w0,0.014,0.024], [r1,a1,w1,0.05,0.016]]){
    const cx = r*Math.cos(a), cy = r*Math.sin(a), dx = -Math.sin(a)*w/2, dy = Math.cos(a)*w/2;
    pts.push([cx-dx, cy-dy, z-t], [cx+dx, cy+dy, z-t], [cx+dx*0.6, cy+dy*0.6, z], [cx-dx*0.6, cy-dy*0.6, z]);
  }
  const faces = [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[3,2,1,0],[4,5,6,7]];
  const g = new THREE.BufferGeometry().setFromPoints(faces.flatMap(([a,b,c,d]) => [a,b,c,a,c,d].map(i => new THREE.Vector3(...pts[i]))));
  g.computeVertexNormals();
  return g;
}

export function sportWheels(){
  const metal = new THREE.MeshStandardMaterial({color:CORES.bronze, metalness:0.85, roughness:0.3, side:THREE.DoubleSide});
  const barrel = new THREE.MeshStandardMaterial({color:0x3a3c40, metalness:0.7, roughness:0.45, side:THREE.DoubleSide});
  const black = new THREE.MeshStandardMaterial({color:0x0b0b0c, metalness:0.3, roughness:0.4});
  const cap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#101012'; g.fillRect(0,0,128,128); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#e8e8ea'; g.font = 'bold 56px Arial'; g.fillText('OZ',64,58); g.fillStyle = '#d22'; g.fillRect(30,90,68,8);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map:t, roughness:0.35}); })();

  const one = new THREE.Group();
  const add = (geo, mat, z = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.z = z; m.rotation.x = rx; one.add(m); return m; };
  const D = Math.PI/180;
  for(let i = 0; i < 6; i++) for(const s of [-1,1]) add(spoke(0.075, (i*60 + s*6)*D, 0.256, (i*60 + s*19)*D, 0.028, 0.019), metal);
  add(new THREE.TorusGeometry(0.264,0.012,12,72), metal, 0.05);
  add(new THREE.RingGeometry(0.245,0.266,72), metal, 0.048);
  add(new THREE.CylinderGeometry(0.256,0.256,0.15,56,1,true), barrel, -0.028, Math.PI/2);
  add(new THREE.CylinderGeometry(0.094,0.104,0.03,40), metal, 0.006, Math.PI/2);
  add(new THREE.CylinderGeometry(0.036,0.036,0.022,32), black, 0.026, Math.PI/2);
  add(new THREE.CircleGeometry(0.033,32), cap, 0.0385);

  const group = new THREE.Group();
  for(const s of [-1,1]) for(const z of [-1.466, 1.648]){
    const w = one.clone(); w.position.set(s*0.885, 0.334, z); w.rotation.y = s*Math.PI/2; group.add(w);
  }
  return {group, set(name){ group.visible = name in CORES; if(group.visible) metal.color.set(CORES[name]); }};
}
