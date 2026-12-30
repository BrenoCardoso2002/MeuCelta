/* Geracao 2006-2011 (Life) montada a partir do modelo 2012.
   Muda: grade com barra cromada e emblema redondo, calotas e, no Life, plasticos sem pintura. */
import * as THREE from 'three';

export function versions(root, malas, pieces, brakeLight){
  const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});
  const chrome = std(0xe8eaee,1,0.18), dark = std(0x08090a,0.2,0.75), plastic = std(0x34363a,0,0.85), gold = std(0xd2a62c,0.85,0.3), silver = std(0xb9bdc3,0.7,0.38);
  const ray = new THREE.Raycaster(); ray.camera = new THREE.PerspectiveCamera();
  root.updateMatrixWorld(true);
  const depth = (x,y) => { ray.set(new THREE.Vector3(x,y,-6), new THREE.Vector3(0,0,1)); return ray.intersectObject(root,true).find(h => h.object.isMesh && h.object.visible)?.point.z ?? -2.28; };
  const old = new THREE.Group(); // pecas que so existem na geracao antiga

  // fundo escuro que une as duas aberturas numa grade so, acompanhando a curva do para-choque
  const cols = 24, rows = 6, half = 0.385;
  const sheet = new THREE.PlaneGeometry(1,1,cols,rows), p = sheet.attributes.position;
  for(let k = 0; k < p.count; k++){
    const u = p.getX(k)*2, v = p.getY(k)+0.5; // u: -1..1, v: 0..1
    const x = u*half, y = 0.628 + v*0.11 - (u*u)*0.008;
    p.setXYZ(k, x, y, depth(x,y) - 0.012);
  }
  sheet.computeVertexNormals(); old.add(new THREE.Mesh(sheet, dark));

  const bar = [];
  for(let i = 0; i <= 20; i++){ const u = i/10 - 1, x = u*0.40, y = 0.672 - u*u*0.014; bar.push(new THREE.Vector3(x, y, depth(x,y) - 0.02)); }
  old.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bar), 48, 0.013, 10), plastic));

  // tampas lisas no lugar dos farois de milha
  for(const s of [-1,1]){
    const geo = new THREE.PlaneGeometry(1,1,14,10), q = geo.attributes.position;
    for(let k = 0; k < q.count; k++){ const x = s*0.805 + q.getX(k)*0.23, y = 0.325 + q.getY(k)*0.17; q.setXYZ(k, x, y, depth(x,y) - 0.008); }
    // na quina o raio passa do para-choque e acerta a roda: descarta esses triangulos
    const idx = geo.index.array, keep = [];
    for(let t = 0; t < idx.length; t += 3){
      const z = [0,1,2].map(j => q.getZ(idx[t+j]));
      if(Math.max(...z) < -1.98 && Math.max(...z) - Math.min(...z) < 0.09) keep.push(idx[t], idx[t+1], idx[t+2]);
    }
    geo.setIndex(keep); geo.computeVertexNormals(); old.add(new THREE.Mesh(geo, plastic));
  }

  function bowtie(w){ // gravata da Chevrolet
    const s = new THREE.Shape(), a = w/2, h = w*0.17, c = w*0.16;
    [[-a,-h],[-c,-h],[-c,-h*1.8],[c*0.8,-h*1.8],[c,-h],[a,-h],[a*0.92,h],[c,h],[c,h*1.8],[-c*0.8,h*1.8],[-c,h],[-a*0.92,h]].forEach(([x,y],i) => i ? s.lineTo(x,y) : s.moveTo(x,y));
    return new THREE.ShapeGeometry(s);
  }
  const front = depth(0,0.672) - 0.028;
  const badge = (geo, mat, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(0,0.672,z); old.add(m); return m; };
  badge(new THREE.CylinderGeometry(0.058,0.058,0.014,40), dark, front).rotation.x = Math.PI/2;
  badge(new THREE.TorusGeometry(0.058,0.01,12,48), chrome, front - 0.006);
  badge(bowtie(0.082), gold, front - 0.012).rotation.y = Math.PI;
  root.add(old);

  // aro redondo em volta da gravata traseira
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068,0.008,10,48), chrome);
  ray.set(new THREE.Vector3(0,1.075,6), new THREE.Vector3(0,0,-1));
  ring.position.set(0, 0.999, (ray.intersectObject(malas,true).find(h => h.object.isMesh)?.point.z ?? 2.2) + 0.022);
  ring.userData.panel = 'malas'; malas.add(ring);

  // calotas sobre rodas de aco (os furos deixam ver o freio)
  const cap = new THREE.Shape().absarc(0,0,0.248,0,Math.PI*2);
  for(let i = 0; i < 8; i++){
    const a0 = i*Math.PI/4 + 0.12, a1 = a0 + Math.PI/4 - 0.3, hole = new THREE.Path();
    hole.absarc(0,0,0.195,a0,a1,false); hole.absarc(0,0,0.105,a1,a0,true); cap.holes.push(hole);
  }
  const capGeo = new THREE.ExtrudeGeometry(cap, {depth:0.014, bevelEnabled:true, bevelSize:0.006, bevelThickness:0.006, curveSegments:24});
  const wheels = new THREE.Group();
  for(const s of [-1,1]) for(const z of [-1.466, 1.648]){
    const w = new THREE.Group(); w.position.set(s*0.875, 0.334, z); w.rotation.y = s*Math.PI/2;
    w.add(new THREE.Mesh(capGeo, silver));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.062,0.03,32), silver); hub.rotation.x = Math.PI/2; hub.position.z = 0.024; w.add(hub);
    const logo = new THREE.Mesh(bowtie(0.06), gold); logo.position.z = 0.041; w.add(logo);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.256,0.012,10,48), dark); w.add(rim);
    wheels.add(w);
  }
  root.add(wheels);

  const trim = [...pieces.paraF, ...pieces.paraT, ...pieces.retro].map(m => ({m, paint:m.material}));
  return function set(version){ // 'life' | '2012'
    const antiga = version !== '2012';
    old.visible = ring.visible = wheels.visible = antiga;
    [...pieces.liga, ...pieces.emblemaF, ...pieces.vhce].forEach(m => m.visible = !antiga);
    brakeLight.visible = !antiga; // o Life nao tem brake light nem o emblema VHC E
    trim.forEach(t => t.m.material = version === 'life' ? plastic : t.paint);
  };
}
