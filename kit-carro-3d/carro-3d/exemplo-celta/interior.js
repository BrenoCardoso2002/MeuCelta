/* O modelo ja tem bancos, painel, volante e forros, mas tudo no mesmo preto chapado.
   Aqui cada triangulo do habitaculo ganha um material conforme a regiao onde esta. */
import * as THREE from 'three';

function weave(base, specks, n){ // tecido desenhado num canvas
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0,0,256,256);
  let s = 7; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647; // sempre o mesmo desenho
  for(let i = 0; i < n; i++){ g.fillStyle = specks[i % specks.length]; g.fillRect(rnd()*256, rnd()*256, 2+rnd()*6, 2+rnd()*2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/* caixa de roda: la o modelo tem lataria e acabamento no mesmo lugar, e os dois ficam piscando.
   Vira tudo um preto unico, sem sombreado, entao nao ha o que alternar. */
const caixa = new THREE.MeshBasicMaterial({name:'int_caixa', color:0x08080a, side:THREE.DoubleSide});
function naCaixaDeRoda({x, y, z}){
  const ax = Math.abs(x);
  return ax > 0.35 && ax < 0.82 && y < 0.84 && [-1.466, 1.648].some(w => Math.abs(z - w) < 0.47 && Math.hypot(z - w, y - 0.334) > 0.378 && Math.hypot(z - w, y - 0.334) < 0.52);
}

let M = null, panos = null;
/* tecido dos bancos de cada geracao: Life com salpicos azuis e vermelhos, 2012 cinza */
export function fabric(life, couro){
  if(!M) return;
  panos ||= {
    life:{estampa:weave('#3a3d47', ['#4c5a86','#83434c','#2c2e36','#5d6278'], 1500), tecido:weave('#2e3034', ['#393c42','#24262a'], 1400)},
    novo:{estampa:weave('#66676b', ['#7d7e83','#505155','#8b8c90','#5b5c60'], 2000), tecido:weave('#3c3d41', ['#494a4e','#313236'], 1400)},
  };
  panos.couro ||= {estampa:weave('#1c1d20', ['#222327','#17181a'], 900), tecido:weave('#141517', ['#1a1b1e','#101113'], 900)};
  const p = panos[couro ? 'couro' : life ? 'life' : 'novo']; M.estampa.map = p.estampa; M.tecido.map = p.tecido;
  M.estampa.roughness = couro ? 0.48 : 0.95; M.tecido.roughness = couro ? 0.42 : 0.96;
}
function materials(){
  const mat = (name, color, roughness, map) => { const m = new THREE.MeshStandardMaterial({name, color, roughness, metalness:0, side:THREE.DoubleSide, envMapIntensity:0.7,
      polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:4}); // onde encosta na lataria, a lataria ganha
    if(map){ m.map = map; m.userData.uv = true; } return m; };
  return {
    estampa: mat('int_estampa', 0xffffff, 0.95, weave('#373a43', ['#454d66','#3f465b','#2f323a','#525a70'], 1500)),
    tecido:  mat('int_tecido', 0xffffff, 0.96, weave('#303238', ['#3b3e45','#26282d'], 1400)),
    carpete: mat('int_carpete', 0xffffff, 1, weave('#2a2b2e', ['#35363a','#1e1f22'], 2200)),
    teto:    mat('int_teto', 0xffffff, 0.95, weave('#b4b3ad', ['#bdbcb6','#a9a8a2'], 1800)),
    painel:  mat('int_painel', 0x1e1f23, 0.7),
    volante: mat('int_volante', 0x121214, 0.45),
    forro:   mat('int_forro', 0x2c2e33, 0.8),
    coluna:  mat('int_coluna', 0x70727a, 0.8),
  };
}

export function restyle(mat, c, ny){
  if(/^Matte__(FF141414|FFFFFFFF)/.test(mat.name) && naCaixaDeRoda(c)) return caixa;
  if(mat.name !== 'Matte__FF141414') return mat;
  const x = Math.abs(c.x), {y, z} = c;
  if(x > 0.80 || y < 0.22 || y > 1.68 || z < -1.08 || z > 1.55) return mat; // fora do habitaculo
  if(Math.hypot(Math.abs(z - 0.09) - 1.557, y - 0.334) < 0.40 && x > 0.6) return mat; // pneus
  // rente ou acima do vidro da frente e peca de fora (limpadores, churrasqueira, moldura): nao repintar
  if(z < -0.45 && y > 0.99 + (z + 1.05)*0.75) return mat;
  if(z < -0.68 && y > 0.94 && x > 0.5) return mat; // cantos de baixo do para-brisa
  M ||= materials();
  if(y > 1.36 && x < 0.66 && z > -0.55 && z < 1.3 && Math.abs(ny) > 0.55) return M.teto;
  // volante antes dos bancos: o miolo dele cai na mesma faixa
  if(Math.hypot(c.x + 0.345, y - 0.93) < 0.24 && z > -0.68 && z < -0.24 && y > 0.70) return M.volante;
  if(z < -0.42 && x < 0.64 && y > 0.52 && y < 1.14) return M.painel; // nada de tecido no painel
  if(x > 0.06 && x < 0.67 && z > -0.5 && z < 0.55 && y > 0.40 && y < 1.45) return Math.abs(x - 0.345) < 0.13 ? M.estampa : M.tecido; // bancos da frente
  if(x > 0.64) return y > 1.04 ? mat /* colunas e molduras ficam pretas ate em cima */ : y > 0.47 ? M.forro : mat;
  if(z >= 0.6 && z < 1.45 && y > 0.40 && y < 1.34) return y > 1.0 && z > 1.2 ? M.forro : (Math.abs(x - 0.30) < 0.17 ? M.estampa : M.tecido);
  if(y < 0.52) return M.carpete;
  if(z <= -0.5 && y > 0.52 && y < 1.14){
    return M.painel;
  }
  return y > 1.04 ? M.coluna : mat;
}
