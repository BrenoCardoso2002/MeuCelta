/* Carroceria feita do zero a partir das medidas do carro. Frente = -z, x = largura, y = altura (metros).
   Tudo que e do carro esta em CARRO: troque pelos numeros tirados da ficha e das fotos.
   Nas curvas, o primeiro numero e a posicao no comprimento: 0 = ponta da frente, 1 = ponta de tras. */
const {THREE} = KIT;

const CARRO = { // exemplo: New Fiesta hatch 2016 (medidas de catalogo; o resto foi estimado, confira nas fotos)
  comprimento:3.969, entreEixos:2.489, balancoDianteiro:0.83, raioRoda:0.305, bitola:1.47,
  topo: [[0,0.66],[0.03,0.76],[0.1,0.86],[0.24,0.99],[0.3,1.07],[0.44,1.41],[0.55,1.464],[0.7,1.44],[0.82,1.38],[0.9,1.22],[0.97,0.98],[1,0.8]],
  ombro:[[0,0.62],[0.05,0.73],[0.15,0.84],[0.3,0.94],[0.5,0.99],[0.7,1.05],[0.85,1.1],[0.94,1.05],[1,0.78]],
  base: [[0,0.3],[0.03,0.2],[0.1,0.17],[0.9,0.19],[0.97,0.27],[1,0.36]],
  meiaLargura:[[0,0.52],[0.025,0.70],[0.08,0.81],[0.2,0.855],[0.8,0.861],[0.92,0.83],[0.98,0.74],[1,0.62]],
  meioTeto:   [[0,0.34],[0.1,0.55],[0.3,0.70],[0.45,0.59],[0.7,0.60],[0.85,0.56],[1,0.46]],
  capo:[0.04,0.285], tampa:0.87,
  parabrisa:[0.295,0.45], vidroTraseiro:[0.875,0.955],
  portas:[[0.31,0.55],[0.55,0.78]],           // comeco e fim de cada porta
  janelas:[[0.36,0.54],[0.565,0.75],[0.785,0.845]], // vidros laterais
  farol:[0.012,0.125], lanterna:[0.905,0.99],
};

const L = CARRO.comprimento, zDe = u => (u - 0.5)*L;
function curva(t){ return u => { // interpolacao suave (Catmull-Rom) sobre os pontos da tabela
  let i = 0; while(i < t.length-2 && u > t[i+1][0]) i++;
  const [x0,y0] = t[i], [x1,y1] = t[i+1], a = t[i-1] ?? t[i], b = t[i+2] ?? t[i+1];
  const h = x1-x0, k = Math.max(0, Math.min(1, (u-x0)/h));
  const m0 = (y1-a[1])/(x1-a[0])*h, m1 = (b[1]-y0)/(b[0]-x0)*h, k2 = k*k, k3 = k2*k;
  return (2*k3-3*k2+1)*y0 + (k3-2*k2+k)*m0 + (-2*k3+3*k2)*y1 + (k3-k2)*m1;
}; }
const topo = curva(CARRO.topo), ombro = curva(CARRO.ombro), base = curva(CARRO.base), larg = curva(CARRO.meiaLargura), teto = curva(CARRO.meioTeto);
const zF = -L/2 + CARRO.balancoDianteiro, eixos = [zF, zF + CARRO.entreEixos], R = CARRO.raioRoda;

/* meia secao do carro em u: 10 pontos [x,y], do meio do assoalho ao meio do teto */
function secao(u){
  const w = larg(u), y0 = base(u), yb = ombro(u), yt = Math.max(topo(u), yb + 0.004), xt = Math.min(teto(u), w*0.9);
  const p = [[0,y0],[w*0.86,y0],[w*0.975,y0+0.09],[w,y0+(yb-y0)*0.6],[w*0.975,yb-0.035],[w*0.93,yb],
    [w*0.93+(xt-w*0.93)*0.45, yb+(yt-yb)*0.56],[xt,yb+(yt-yb)*0.9],[xt*0.62,yt-0.006],[0,yt]];
  for(const z of eixos){ // caixa de roda
    const d = zDe(u) - z, r = R + 0.055;
    if(Math.abs(d) < r){ const arco = R + Math.sqrt(r*r - d*d); for(let i = 1; i <= 4; i++) p[i][1] = Math.max(p[i][1], Math.min(arco, yb - 0.04*(5-i))); }
  }
  return p;
}
/* ponto da superficie: linha r pode ser quebrada (3.5 = entre a 3 e a 4) */
function ponto(u, r, lado, folga = 0){
  const p = secao(u), i = Math.min(8, Math.floor(r)), k = r - i;
  const x = p[i][0] + (p[i+1][0]-p[i][0])*k, y = p[i][1] + (p[i+1][1]-p[i][1])*k;
  return new THREE.Vector3(lado*(x + folga), y + (r > 6 ? folga : 0), zDe(u));
}

const mat = {
  pintura:new THREE.MeshPhysicalMaterial({color:0xf4f5f6, metalness:0.2, roughness:0.3, clearcoat:1, clearcoatRoughness:0.05, side:THREE.DoubleSide}),
  vidro:new THREE.MeshPhysicalMaterial({color:0x1b232b, metalness:0.2, roughness:0.03, transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide}),
  preto:new THREE.MeshStandardMaterial({color:0x0d0e10, roughness:0.6, side:THREE.DoubleSide}),
  tecido:new THREE.MeshStandardMaterial({color:0x2a2c31, roughness:0.95}),
  pneu:new THREE.MeshStandardMaterial({color:0x0c0c0d, roughness:0.85, side:THREE.DoubleSide}),
  liga:new THREE.MeshStandardMaterial({color:0x6b7079, metalness:0.9, roughness:0.28, side:THREE.DoubleSide}),
  farol:new THREE.MeshPhysicalMaterial({color:0xc9d8e6, metalness:0.7, roughness:0.04, clearcoat:1, side:THREE.DoubleSide}),
  lanterna:new THREE.MeshPhysicalMaterial({color:0x8f0d0d, roughness:0.08, clearcoat:1, side:THREE.DoubleSide}),
};

/* malha a partir de uma grade de pontos [estacao][linha], com normais suaves; quem = material e peca de cada quadrado */
function grade(pts, quem, destino){
  const n = pts.map(c => c.map(() => new THREE.Vector3())), a = new THREE.Vector3(), b = new THREE.Vector3();
  for(let i = 0; i < pts.length-1; i++) for(let j = 0; j < pts[i].length-1; j++){
    a.subVectors(pts[i+1][j+1], pts[i][j]); b.subVectors(pts[i][j+1], pts[i+1][j]); const f = a.cross(b);
    for(const [x,y] of [[i,j],[i+1,j],[i,j+1],[i+1,j+1]]) n[x][y].add(f);
  }
  for(let i = 0; i < pts.length-1; i++) for(let j = 0; j < pts[i].length-1; j++){
    const d = destino(quem(i,j));
    for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){ d.pos.push(...pts[x][y].toArray()); d.nor.push(...n[x][y].clone().normalize().toArray()); }
  }
}

const dentro = (u, [a,b]) => u >= a && u <= b;

function carroceria(){
  const grupo = new THREE.Group(), lotes = new Map(), pecas = {};
  const destino = ({peca, m}) => {
    let p = lotes.get(peca); if(!p) lotes.set(peca, p = new Map());
    let d = p.get(m); if(!d) p.set(m, d = {pos:[], nor:[]}); return d;
  };
  // estacoes: regulares mais as bordas de cada peca, para os cortes ficarem retos
  const marcas = [...CARRO.capo, CARRO.tampa, ...CARRO.parabrisa, ...CARRO.vidroTraseiro, ...CARRO.portas.flat(), ...CARRO.janelas.flat()];
  const us = [...new Set([...Array.from({length:161}, (_,i) => i/160), ...marcas])].sort((a,b) => a-b);
  for(const lado of [-1,1]){
    const s = lado > 0 ? 'D' : 'E';
    grade(us.map(u => secao(u).map(([x,y]) => new THREE.Vector3(lado*x, y, zDe(u)))), (i,j) => {
      const u = (us[i] + us[i+1])/2, porta = CARRO.portas.findIndex(f => dentro(u, f));
      let peca = 'corpo', m = 'pintura';
      if(j <= 1) m = 'preto'; // saia e parte de baixo dos para-choques
      if(j >= 5 && j < 7 && CARRO.janelas.some(f => dentro(u, f))) m = 'vidro';
      else if(j >= 5 && j < 7 && u > CARRO.janelas[0][0] && u < CARRO.janelas.at(-1)[1]) m = 'preto'; // colunas
      if(j >= 7 && (dentro(u, CARRO.parabrisa) || dentro(u, CARRO.vidroTraseiro))) m = 'vidro';
      if(porta >= 0 && j >= 1 && j < 7) peca = 'porta' + (porta ? 'T' : 'D') + s;
      if(j >= 5 && dentro(u, CARRO.capo)) peca = 'capo';
      if(j >= 4 && u > CARRO.tampa) peca = 'tampa';
      return {peca, m};
    }, destino);
  }
  // fecha a frente e a traseira
  for(const u of [0,1]){
    const p = secao(u), meio = [0, (p[0][1] + p[9][1])/2], contorno = [...p, ...p.slice(0,-1).reverse().map(([x,y]) => [-x,y])];
    const d = destino({peca:u ? 'tampa' : 'corpo', m:'pintura'});
    for(let i = 0; i < contorno.length-1; i++) for(const [x,y] of u ? [meio, contorno[i], contorno[i+1]] : [meio, contorno[i+1], contorno[i]]){ d.pos.push(x, y, zDe(u)); d.nor.push(0, 0, u ? 1 : -1); }
  }

  // pecas moveis: dobradica [x, y, z], eixo e abertura
  const dobradicas = {capo:{em:[0, ombro(CARRO.capo[1]), zDe(CARRO.capo[1])], eixo:'x', abre:0.8},
    tampa:{em:[0, topo(CARRO.tampa), zDe(CARRO.tampa)], eixo:'x', abre:-1.2}};
  CARRO.portas.forEach(([a], i) => { for(const [lado,s] of [[1,'D'],[-1,'E']])
    dobradicas['porta'+(i ? 'T' : 'D')+s] = {em:[lado*larg(a)*0.97, 0, zDe(a)], eixo:'y', abre:lado*1.05}; });

  for(const [peca, porMaterial] of lotes){
    const conteudo = new THREE.Group();
    for(const [m, d] of porMaterial){
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.nor, 3));
      conteudo.add(new THREE.Mesh(g, mat[m]));
    }
    const h = dobradicas[peca];
    if(!h){ grupo.add(conteudo); continue; }
    const pivo = new THREE.Group(); pivo.position.set(...h.em); conteudo.position.set(-h.em[0], -h.em[1], -h.em[2]);
    conteudo.traverse(o => o.userData.peca = peca); pivo.add(conteudo); grupo.add(pivo);
    pecas[peca] = {pivo, conteudo, eixo:h.eixo, abre:h.abre};
  }

  const add = (pai, geo, m, x=0, y=0, z=0, rx=0, ry=0, rz=0) => { const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); pai.add(o); return o; };
  const remendo = (faixaU, r0, r1, m) => { // pedaco colado na superficie (farol, lanterna)
    for(const lado of [-1,1]){
      const nu = 16, nr = 8, pts = Array.from({length:nu+1}, (_,i) => {
        const t = i/nu, u = faixaU[0] + (faixaU[1]-faixaU[0])*t, aperto = 0.3*Math.abs(t-0.5); // pontas afinam
        return Array.from({length:nr+1}, (_,j) => ponto(u, r0+aperto + (r1-r0-2*aperto)*j/nr, lado, 0.006));
      });
      const dados = {pos:[], nor:[]}; grade(pts, () => 0, () => dados);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dados.pos, 3)); g.computeVertexNormals();
      add(grupo, g, m);
    }
  };
  remendo(CARRO.farol, 3.55, 5.3, mat.farol);
  remendo(CARRO.lanterna, 3.9, 6.6, mat.lanterna);

  // vincos das portas e do capo
  const traco = new THREE.LineBasicMaterial({color:0x3a3d42});
  const vinco = (pai, pts) => pai.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), traco));
  for(const [lado,s] of [[-1,'E'],[1,'D']]){
    CARRO.portas.forEach(([a,b], i) => {
      const sobe = u => [1.2,2,3,4,5].map(r => ponto(u, r, lado, 0.003)), ao = Array.from({length:12}, (_,k) => ponto(a + (b-a)*k/11, 1.2, lado, 0.003));
      const porta = pecas['porta'+(i ? 'T' : 'D')+s]; if(porta) vinco(porta.conteudo, [...sobe(a+0.003).reverse(), ...ao, ...sobe(b-0.003)]);
    });
    vinco(grupo, Array.from({length:14}, (_,k) => ponto(CARRO.capo[0] + (CARRO.capo[1]-CARRO.capo[0])*k/13, 5, lado, 0.003)));
  }

  // grade e tomada de ar na frente
  const trapezio = (cima, baixo, alto) => new THREE.ShapeGeometry(new THREE.Shape([[-baixo,0],[baixo,0],[cima,alto],[-cima,alto]].map(([x,y]) => new THREE.Vector2(x,y))));
  add(grupo, trapezio(0.36,0.25,0.15), mat.preto, 0, 0.47, -L/2-0.004);
  add(grupo, trapezio(0.33,0.40,0.11), mat.preto, 0, 0.29, -L/2-0.004);

  // retrovisores, presos nas portas dianteiras
  const uR = CARRO.portas[0][0] + 0.025;
  for(const [lado,s] of [[1,'D'],[-1,'E']]){
    const pai = pecas['portaD'+s]?.conteudo ?? grupo, p = ponto(uR, 5, lado);
    const casco = add(pai, new THREE.SphereGeometry(0.09,24,16), mat.pintura, p.x + lado*0.13, p.y + 0.07, p.z);
    casco.scale.set(1.25,0.72,0.75); casco.userData.peca = 'portaD'+s;
    add(pai, new THREE.BoxGeometry(0.12,0.03,0.06), mat.preto, p.x + lado*0.04, p.y + 0.04, p.z);
  }

  // cabine simples: assoalho, painel, volante e bancos
  add(grupo, new THREE.BoxGeometry(1.45,0.03,2.0), mat.preto, 0, 0.3, 0.2);
  add(grupo, new THREE.BoxGeometry(1.45,0.2,0.3), mat.preto, 0, 0.82, zDe(CARRO.parabrisa[0]) + 0.2);
  add(grupo, new THREE.TorusGeometry(0.17,0.022,12,40), mat.preto, -0.36, 0.87, zDe(CARRO.parabrisa[0]) + 0.45, -0.35);
  for(const x of [-0.36,0.36]){
    add(grupo, new THREE.BoxGeometry(0.46,0.14,0.48), mat.tecido, x, 0.5, 0.18);
    add(grupo, new THREE.BoxGeometry(0.44,0.62,0.13), mat.tecido, x, 0.86, 0.46, 0.2);
    add(grupo, new THREE.BoxGeometry(0.22,0.16,0.09), mat.tecido, x, 1.24, 0.55);
  }
  add(grupo, new THREE.BoxGeometry(1.3,0.16,0.45), mat.tecido, 0, 0.52, 0.98);
  add(grupo, new THREE.BoxGeometry(1.3,0.55,0.13), mat.tecido, 0, 0.84, 1.26, 0.2);

  // rodas e caixas de roda
  const rodas = new THREE.Group(); grupo.add(rodas);
  for(const lado of [-1,1]) for(const z of eixos){
    const w = new THREE.Group(); w.position.set(lado*CARRO.bitola/2, R, z); w.rotation.y = lado*Math.PI/2; rodas.add(w); // +z = para fora
    const perfil = [[R*0.66,-0.09],[R*0.93,-0.1],[R,-0.06],[R,0.06],[R*0.93,0.1],[R*0.66,0.09]].map(([x,y]) => new THREE.Vector2(x,y));
    add(w, new THREE.LatheGeometry(perfil, 64), mat.pneu, 0,0,0, Math.PI/2);
    add(w, new THREE.CylinderGeometry(R*0.66,R*0.66,0.15,48,1,true), mat.liga, 0,0,0, Math.PI/2);
    add(w, new THREE.TorusGeometry(R*0.645,0.012,10,64), mat.liga, 0,0,0.082);
    add(w, new THREE.CircleGeometry(R*0.65,48), mat.preto, 0,0,-0.03);
    add(w, new THREE.CircleGeometry(R*0.45,48), mat.liga, 0,0,0.01); // disco de freio
    for(let i = 0; i < 10; i++){ const a = i*Math.PI/5; add(w, new THREE.BoxGeometry(0.028, R*0.62, 0.02), mat.liga, -Math.sin(a)*R*0.33, Math.cos(a)*R*0.33, 0.07, 0, 0, a); }
    add(w, new THREE.CylinderGeometry(0.055,0.065,0.05,32), mat.liga, 0,0,0.065, Math.PI/2);
    add(grupo, new THREE.CylinderGeometry(R+0.045,R+0.045,0.18,40,1,true,0,Math.PI), mat.preto, lado*(CARRO.bitola/2 - 0.08), R, z, 0, 0, Math.PI/2);
  }
  return {grupo, pecas, rodas, mat};
}
