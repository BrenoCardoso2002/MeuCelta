/* Geracao 2006-2011 (Life) montada a partir do modelo 2012.
   Muda: grade com barra cromada e emblema redondo, calotas e, no Life, plasticos sem pintura. */
import * as THREE from 'three';
import {depthMap} from './depth.js';
import {LIFT} from './altura.js';

export function versions(root, malas, pieces, brakeLight, rodas){
  const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness, side:THREE.DoubleSide});
  const chrome = std(0xe8eaee,1,0.18), dark = std(0x08090a,0.2,0.75), plastic = std(0x41444a,0,0.8), gold = std(0xe6b94a,0.55,0.32), silver = std(0xb9bdc3,0.7,0.38);
  const map = depthMap(root, true);
  const depth = (x,y) => map(x,y) ?? -2.28;
  const old = new THREE.Group(); // pecas que so existem na geracao antiga

  /* grade da geracao antiga: fundo preto, quatro aletas grossas de cada lado e moldura,
     tampando a tela da grade 2012. u: -1..1 na largura, v: 0..1 de baixo para cima */
  const gx = (u,v) => u * (0.37 + 0.055*v);
  const gy = (u,v) => (1-v)*(0.566 + 0.03*u*u) + v*(0.751 - 0.012*u*u);
  const front = (x,y) => { // ponto mais a frente por perto, para nao afundar nos furos da tela
    let z = null;
    for(const dx of [-0.02,0,0.02]) for(const dy of [-0.018,0,0.018]){ const h = map(x+dx, y+dy); if(h !== null && (z === null || h < z)) z = h; }
    return z ?? -2.2;
  };
  const cols = 36, rows = 8, zs = [];
  for(let r = 0; r <= rows; r++) for(let c = 0; c <= cols; c++){ const u = c/cols*2-1, v = r/rows; zs.push(front(gx(u,v), gy(u,v))); }
  for(let pass = 0; pass < 6; pass++){ const copy = zs.slice();
    for(let r = 0; r <= rows; r++) for(let c = 1; c < cols; c++){ const i = r*(cols+1)+c; zs[i] = (copy[i-1] + 2*copy[i] + copy[i+1])/4; } }
  const zAt = (u,v) => { // profundidade ja alisada
    const c = Math.max(0, Math.min(cols-1e-6, (u+1)/2*cols)), r = Math.max(0, Math.min(rows-1e-6, v*rows)), C = Math.floor(c), R = Math.floor(r), W = cols+1;
    const lerp = (a,b,t) => a + (b-a)*t;
    return lerp(lerp(zs[R*W+C], zs[R*W+C+1], c-C), lerp(zs[(R+1)*W+C], zs[(R+1)*W+C+1], c-C), r-R);
  };
  /* faixa curva entre duas alturas; lift = quanto sai para a frente nas bordas de baixo e de cima */
  const strip = (u0, u1, v0, v1, lift0, lift1, mat) => {
    const pos = [], idx = [], n = 36;
    for(let k = 0; k <= n; k++){ const u = u0 + (u1-u0)*k/n;
      for(const [v, lift] of [[v0,lift0],[v1,lift1]]) pos.push(gx(u,v), gy(u,v), zAt(u,v) - lift);
      if(k < n){ const i = k*2; idx.push(i, i+2, i+1, i+1, i+2, i+3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    old.add(new THREE.Mesh(g, mat));
  };
  for(let r = 0; r < rows; r++) strip(-1, 1, r/rows, (r+1)/rows, 0.034, 0.034, dark);
  const edge = std(0x1c1d20, 0, 0.7);
  for(const v of [0.17, 0.49, 0.81]) for(const [u0,u1] of [[-0.98,-0.14],[0.14,0.98]]){
    strip(u0, u1, v - 0.105, v - 0.045, 0.02, 0.046, edge); // face de baixo, na sombra
    strip(u0, u1, v - 0.045, v + 0.075, 0.046, 0.038, plastic); // face que pega luz
    strip(u0, u1, v + 0.075, v + 0.105, 0.038, 0.02, plastic);
  }
  const outline = [];
  for(let k = 0; k <= 20; k++) outline.push([k/10-1, 1]);
  for(let k = 20; k >= 0; k--) outline.push([k/10-1, 0]);
  const loop = new THREE.CatmullRomCurve3(outline.map(([u,v]) => new THREE.Vector3(gx(u,v), gy(u,v), zAt(u,v) - 0.03)), true, 'catmullrom', 0.1);
  old.add(new THREE.Mesh(new THREE.TubeGeometry(loop, 160, 0.015, 10, true), plastic));
  // para-choque liso embaixo da grade, cobrindo o bico em V da grade 2012
  strip(-0.93, 0.93, -0.27, -0.015, 0.012, 0.016, plastic);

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
    const s = new THREE.Shape(), a = w/2, h = w*0.125, c = w*0.15;
    [[-a,-h],[-c,-h],[-c,-h*1.45],[c*0.8,-h*1.45],[c,-h],[a,-h],[a*0.92,h],[c,h],[c,h*1.45],[-c*0.8,h*1.45],[-c,h],[-a*0.92,h]].forEach(([x,y],i) => i ? s.lineTo(x,y) : s.moveTo(x,y));
    return new THREE.ShapeGeometry(s);
  }
  // emblema: aro cromado grande com a gravata dourada
  const EY = 0.664, ez = zAt(0, 0.53) - 0.05;
  const badge = (geo, mat, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(0,EY,z); old.add(m); return m; };
  badge(new THREE.CylinderGeometry(0.076,0.076,0.02,48), dark, ez + 0.006).rotation.x = Math.PI/2;
  badge(new THREE.TorusGeometry(0.078,0.0105,16,64), chrome, ez - 0.006);
  badge(bowtie(0.152), chrome, ez - 0.012).rotation.y = Math.PI;
  badge(bowtie(0.137), gold, ez - 0.015).rotation.y = Math.PI;
  root.add(old);

  // aro redondo em volta da gravata traseira
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068,0.008,10,48), chrome);
  ring.position.set(0, 0.999, (depthMap(malas, false)(0, 1.075) ?? 2.2) + 0.022);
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
  wheels.position.y = -LIFT;
  rodas.add(wheels);

  const trim = [...pieces.paraF, ...pieces.paraT, ...pieces.retro].map(m => ({m, paint:m.material}));
  return function set(version, original = true){ // 'life' | '2012'; original = rodas de fabrica
    const antiga = version !== '2012';
    old.visible = ring.visible = antiga;
    wheels.visible = antiga && original;
    [...pieces.emblemaF, ...pieces.vhce].forEach(m => m.visible = !antiga);
    pieces.liga.forEach(m => m.visible = !antiga && original);
    brakeLight.visible = !antiga; // o Life nao tem brake light nem o emblema VHC E
    trim.forEach(t => t.m.material = version === 'life' ? plastic : t.paint);
  };
}
