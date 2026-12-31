/* O modelo veio rebaixado. Tudo foi medido nele assim, entao em vez de mexer nas medidas
   as rodas descem LIFT dentro do carro e o carro inteiro sobe LIFT: pneu no chao, carroceria mais alta. */
export const LIFT = 0.115;
const AXLES = [-1.466, 1.648];

export function lowerWheels(parts){
  for(const name in parts) for(const [mat, b] of parts[name]){
    if(/^(Matte__FFFFFFFF|int_)/.test(mat.name)) continue; // lataria e forro nunca sao roda
    const p = b.pos;
    for(let i = 0; i < p.length; i += 9){ // so triangulos inteiros dentro do disco da roda
      const roda = AXLES.some(z => [0,3,6].every(k => Math.abs(p[i+k]) > 0.6 && Math.hypot(p[i+k+2] - z, p[i+k+1] - 0.334) < 0.376));
      if(roda) for(const k of [1,4,7]) p[i+k] -= LIFT;
    }
  }
}
