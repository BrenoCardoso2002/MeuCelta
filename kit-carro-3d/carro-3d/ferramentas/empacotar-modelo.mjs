// Uso: node empacotar-modelo.mjs carro.dae realista.js
// Comprime o modelo e grava como window.REALISTA, para o site abrir por file://
import {readFileSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const [,, entrada, saida = 'realista.js'] = process.argv;
if(!entrada){ console.error('Uso: node empacotar-modelo.mjs modelo.dae [realista.js]'); process.exit(1); }
const bruto = readFileSync(entrada);
const texto = gzipSync(bruto, {level:9}).toString('base64');
writeFileSync(saida, `window.REALISTA="${texto}";\n`);
console.log(`${saida}: ${(texto.length/1e6).toFixed(1)} MB (original ${(bruto.length/1e6).toFixed(1)} MB)`);
