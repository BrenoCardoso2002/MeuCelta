/* volante e painel de cada geracao. 2012: o do modelo, com o aro serrilhado trocado por um liso.
   Life: fino, todo preto, tres raios, e mostradores em ambar. */
import * as THREE from 'three';
import {toGroup} from './pecas.js';
import {fabric} from './interior.js';

const C = [-0.345, 0.9105, -0.4185], TILT = -0.48, R = 0.238;

export function steering(corpo){
  const cos = Math.cos(TILT), sin = Math.sin(TILT), miolo = new Map();
  let painel = null;
  for(const [mat, b] of corpo){
    if(mat.name === '__auto_19') painel = mat; // riscos e numeros dos mostradores
    if(!/^(int_volante|int_painel|int_tecido|int_estampa|int_carpete|Matte__FF141414|__auto_3|__auto_4)$/.test(mat.name)) continue;
    const fica = {pos:[], nor:[]}, roda = {pos:[], nor:[]};
    for(let i = 0; i < b.pos.length; i += 9){
      const [x,y,z] = [0,1,2].map(k => (b.pos[i+k] + b.pos[i+3+k] + b.pos[i+6+k])/3 - C[k]);
      const up = y*cos + z*sin, off = z*cos - y*sin, r = Math.hypot(x, up); // coordenadas no plano do volante
      if(!/^__auto/.test(mat.name) && r > 0.214 && r < 0.29 && Math.abs(off) < 0.06) continue; // aro serrilhado
      // some no Life: o miolo, os raios e (so no int_volante) o fundo do miolo; o painel fica
      const fundo = mat.name === 'int_volante' ? -0.14 : -0.045;
      const to = r <= (mat.name === '__auto_4' ? 0.27 : 0.235) && off > fundo && off < 0.07 ? roda : fica;
      for(let k = i; k < i+9; k++){ to.pos.push(b.pos[k]); to.nor.push(b.nor[k]); }
    }
    b.pos = fica.pos; b.nor = fica.nor;
    if(roda.pos.length) miolo.set(mat, roda);
  }
  // cromados de dentro (saidas de ar, botoes, puxadores): foscos, um tom em cada geracao
  const aroMat = new THREE.MeshStandardMaterial({color:0x6a6e75, metalness:0.6, roughness:0.45, side:THREE.DoubleSide});
  const aros = {pos:[], nor:[]};
  for(const [mat, b] of corpo){
    if(mat.name !== '__auto_4') continue;
    const fica = {pos:[], nor:[]};
    for(let i = 0; i < b.pos.length; i += 9){
      const dentro = [0,3,6].every(k => Math.abs(b.pos[i+k]) < 0.66 && b.pos[i+k+1] > 0.4 && b.pos[i+k+1] < 1.12 && b.pos[i+k+2] > -0.8 && b.pos[i+k+2] < 0.4);
      const to = dentro ? aros : fica;
      for(let k = i; k < i+9; k++){ to.pos.push(b.pos[k]); to.nor.push(b.nor[k]); }
    }
    b.pos = fica.pos; b.nor = fica.nor;
  }
  // no 2012 o raio de baixo e preto, nao prata
  const baixo = {pos:[], nor:[]};
  for(const [mat, b] of miolo){
    if(mat.name !== '__auto_4') continue;
    const fica = {pos:[], nor:[]};
    for(let i = 0; i < b.pos.length; i += 9){
      const up = [0,3,6].reduce((s,k) => s + (b.pos[i+k+1]-C[1])*cos + (b.pos[i+k+2]-C[2])*sin, 0)/3;
      const to = up < -0.098 ? baixo : fica;
      for(let k = i; k < i+9; k++){ to.pos.push(b.pos[k]); to.nor.push(b.nor[k]); }
    }
    b.pos = fica.pos; b.nor = fica.nor;
  }
  const radio = radioUnit();
  const preto = new THREE.MeshStandardMaterial({color:0x151517, roughness:0.55});
  const wheel = () => { const g = new THREE.Group(); g.position.set(...C); g.rotation.x = TILT; return g; };
  const novo = new THREE.Group(), aro = wheel();
  aro.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 20, 72), preto));
  novo.add(toGroup(miolo), aro);

  const antigo = wheel();
  antigo.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.022, 16, 72), preto));
  const plastico = new THREE.MeshStandardMaterial({color:0x2a2b30, roughness:0.62});
  const placa = (pts, depth, z) => { // contorno arredondado e extrudado, no plano do volante
    const sh = new THREE.Shape(); sh.moveTo(...pts[0]); sh.splineThru([...pts.slice(1), pts[0]].map(q => new THREE.Vector2(...q)));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled:true, bevelSize:0.008, bevelThickness:0.008, bevelSegments:3, curveSegments:8}), plastico);
    m.position.z = z; antigo.add(m); return m;
  };
  const reta = pts => pts.flatMap((a,i) => { const b = pts[(i+1) % pts.length]; return [0, 0.2, 0.8].map(t => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]); });
  placa(reta([[-0.23,0.035],[-0.1,0.055],[0.1,0.055],[0.23,0.035],[0.23,-0.012],[0.09,-0.06],[-0.09,-0.06],[-0.23,-0.012]]), 0.012, -0.008); // raios de cima
  placa(reta([[-0.05,-0.04],[0.05,-0.04],[0.035,-0.228],[-0.035,-0.228]]), 0.012, -0.01);                                             // raio de baixo
  placa(reta([[-0.095,0.05],[0.095,0.05],[0.078,-0.04],[0.035,-0.072],[-0.035,-0.072],[-0.078,-0.04]]), 0.022, 0.006);             // miolo
  const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 20), preto); coluna.rotation.x = Math.PI/2; coluna.position.z = -0.085; antigo.add(coluna);
  const prata = new THREE.MeshStandardMaterial({color:0xc6c9ce, metalness:0.85, roughness:0.3});
  const selo = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 12, 36), prata); selo.position.set(0, -0.004, 0.038); antigo.add(selo);
  for(const [w,h] of [[0.046,0.012],[0.016,0.022]]){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), prata); m.position.set(0, -0.004, 0.039); antigo.add(m); }

  // volante esportivo: base reta, tres raios e a marca amarela no alto
  const sport = wheel();
  const couro = new THREE.MeshStandardMaterial({color:0x121214, roughness:0.5});
  const metal = new THREE.MeshStandardMaterial({color:0x9ea2a8, metalness:0.85, roughness:0.32});
  const volta = Array.from({length:60}, (_,i) => { const t = i/60*Math.PI*2; return new THREE.Vector3(R*Math.cos(t), Math.max(-R*0.74, R*Math.sin(t)), 0); });
  sport.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(volta, true), 120, 0.028, 18, true), couro));
  const marca = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0295, 18, 8, 0.11), new THREE.MeshStandardMaterial({color:0xf2b713, roughness:0.45}));
  marca.rotation.z = Math.PI/2 - 0.055; sport.add(marca);
  for(const [ang, len] of [[-0.06, 0.22], [Math.PI+0.06, 0.22], [-Math.PI/2, 0.17]]){
    const braco = new THREE.Group(); braco.rotation.z = ang; sport.add(braco);
    for(const [w,h,d,mat,y,z] of [[len,0.052,0.016,couro,0,0],[len-0.07,0.016,0.006,metal,0,0.011]]){ const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat); m.position.set(len/2, y, z); braco.add(m); }
  }
  const miolinho = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.035, 32), couro); miolinho.rotation.x = Math.PI/2; miolinho.position.z = 0.012; sport.add(miolinho);
  const ouro = new THREE.MeshStandardMaterial({color:0xd9a520, metalness:0.7, roughness:0.35});
  for(const [w,h] of [[0.062,0.017],[0.022,0.032]]){ const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.005), ouro); m.position.z = 0.032; sport.add(m); }
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 20), couro); eixo.rotation.x = Math.PI/2; eixo.position.z = -0.085; sport.add(eixo);
  sport.visible = false;

  const azul = painel && painel.color.clone();
  const inferior = toGroup(new Map([[preto, baixo]])); novo.add(inferior);
  const group = new THREE.Group(); group.add(novo, antigo, sport, toGroup(new Map([[aroMat, aros]])), radio);
  return {group, set(life, esportivo, couroNosBancos){
    antigo.visible = life && !esportivo; novo.visible = !life && !esportivo; sport.visible = !!esportivo;
    fabric(life, couroNosBancos); aroMat.color.set(life ? 0x82868d : 0x4d5056);
    if(painel){ painel.color.copy(life ? new THREE.Color(0xffa31a) : azul); if(painel.emissive) painel.emissive.copy(life ? new THREE.Color(0x7a4300) : new THREE.Color(0x000000)); }
  }};
}

/* toca-CD no console, embaixo dos botoes da ventilacao */
function radioUnit(){
  const g = new THREE.Group(); g.position.set(0.048, 0.722, -0.492);
  const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness});
  const peca = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  peca(new THREE.BoxGeometry(0.19, 0.066, 0.04), std(0x0c0d0f, 0.2, 0.4), 0, 0, 0);
  peca(new THREE.BoxGeometry(0.094, 0.026, 0.002), new THREE.MeshBasicMaterial({color:0x1d3b36}), 0.008, 0.008, 0.021);
  for(let i = 0; i < 6; i++) peca(new THREE.BoxGeometry(0.014, 0.008, 0.004), std(0x8c9097, 0.6, 0.4), -0.036 + i*0.018, -0.019, 0.021);
  peca(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 24), std(0xb9bdc3, 0.8, 0.3), -0.068, 0, 0.024).rotation.x = Math.PI/2;
  return g;
}
