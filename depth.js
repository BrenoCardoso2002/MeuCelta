/* Profundidade (z) da superficie em um ponto (x,y), de frente ou de tras.
   Os triangulos vao para uma grade de 5 cm e a conta e no plano: milhares de vezes mais rapido
   que lancar raios contra o carro inteiro. */
import * as THREE from 'three';

export function depthMap(object, front){
  const cell = 0.05, grid = new Map(), v = new THREE.Vector3();
  object.updateWorldMatrix(true, true);
  object.traverse(o => {
    if(!o.isMesh || !o.visible) return;
    const p = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : p.count;
    for(let i = 0; i + 2 < n; i += 3){
      const t = [];
      for(let k = 0; k < 3; k++){ v.fromBufferAttribute(p, idx ? idx.getX(i+k) : i+k).applyMatrix4(o.matrixWorld); t.push(v.x, v.y, v.z); }
      if(front ? Math.min(t[2],t[5],t[8]) > -1.7 : Math.max(t[2],t[5],t[8]) < 1.5) continue;
      for(let x = Math.floor(Math.min(t[0],t[3],t[6])/cell); x <= Math.floor(Math.max(t[0],t[3],t[6])/cell); x++)
        for(let y = Math.floor(Math.min(t[1],t[4],t[7])/cell); y <= Math.floor(Math.max(t[1],t[4],t[7])/cell); y++){
          const key = x*1000 + y; (grid.get(key) || grid.set(key, []).get(key)).push(t);
        }
    }
  });
  return (x, y) => {
    let best = null;
    for(const [ax,ay,az, bx,by,bz, cx,cy,cz] of grid.get(Math.floor(x/cell)*1000 + Math.floor(y/cell)) || []){
      const d = (by-cy)*(ax-cx) + (cx-bx)*(ay-cy);
      if(Math.abs(d) < 1e-9) continue;
      const a = ((by-cy)*(x-cx) + (cx-bx)*(y-cy))/d, b = ((cy-ay)*(x-cx) + (ax-cx)*(y-cy))/d, c = 1-a-b;
      if(a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
      const z = a*az + b*bz + c*cz;
      if(best === null || (front ? z < best : z > best)) best = z;
    }
    return best;
  };
}
