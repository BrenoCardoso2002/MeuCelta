/* O modelo veio rebaixado. Tudo foi medido nele assim, entao em vez de mexer nas medidas
   as rodas descem LIFT dentro do carro e o carro inteiro sobe LIFT: pneu no chao, carroceria mais alta. */
export const LIFT = 0.115;
const AXLES = [-1.466, 1.648];

/* vao livre de fabrica do Celta, em cm (ficha tecnica: 114 a 115 mm) e o minimo do Contran 916/2022 */
export const VAO_FABRICA = 11.5, VAO_MINIMO = 10;

/* desce as rodas e devolve o que e roda separado, para a carroceria poder subir e descer sem elas */
export function lowerWheels(parts){
  const giram = new Map();
  for(const name in parts) for(const [mat, b] of parts[name]){
    if(/^(Matte__FFFFFFFF|int_)/.test(mat.name)) continue; // lataria e forro nunca sao roda
    const p = b.pos, fica = {pos:[], nor:[]};
    for(let i = 0; i < p.length; i += 9){ // so triangulos inteiros dentro do disco da roda
      const roda = AXLES.some(z => [0,3,6].every(k => Math.abs(p[i+k]) > 0.6 && Math.hypot(p[i+k+2] - z, p[i+k+1] - 0.334) < 0.376));
      if(roda) for(const k of [1,4,7]) p[i+k] -= LIFT;
      if(name === 'liga') continue; // as ligas ja sao um grupo proprio
      const to = roda ? giram.get(mat) || giram.set(mat, {pos:[], nor:[]}).get(mat) : fica;
      for(let k = i; k < i+9; k++){ to.pos.push(p[k]); to.nor.push(b.nor[k]); }
    }
    if(name !== 'liga'){ b.pos = fica.pos; b.nor = fica.nor; }
  }
  return giram;
}
