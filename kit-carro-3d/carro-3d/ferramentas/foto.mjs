// Uso: node foto.mjs <url ou arquivo.html> saida.png [largura] [altura] ["js"]
// Abre Edge ou Chrome sem janela, com a placa de video, roda o js e salva a imagem. Node 22+.
// CHROME=/caminho/do/navegador se ele nao for achado.
import {spawn} from 'node:child_process';
import {existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const [,, alvo, saida, L = '900', A = '600', passos = ''] = process.argv;
if(!alvo || !saida){ console.error('Uso: node foto.mjs <url> saida.png [largura] [altura] ["js"]'); process.exit(1); }
const url = /^(https?|file):/.test(alvo) ? alvo : pathToFileURL(resolve(alvo)).href;
const navegador = [process.env.CHROME,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(p => p && existsSync(p));
if(!navegador){ console.error('Nao achei Edge nem Chrome: defina a variavel CHROME.'); process.exit(1); }

const perfil = mkdtempSync(join(tmpdir(), 'foto-'));
const proc = spawn(navegador, ['--headless=new', '--ignore-gpu-blocklist', '--enable-gpu', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, 'about:blank'], {stdio:'ignore'});
const espera = ms => new Promise(r => setTimeout(r, ms));
let porta, pagina;
for(let i = 0; i < 60 && !pagina; i++){
  await espera(300);
  try{
    porta ??= readFileSync(join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0];
    pagina = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page');
  }catch{}
}
if(!pagina){ proc.kill(); console.error('O navegador nao abriu.'); process.exit(1); }

const ws = new WebSocket(pagina.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const fila = new Map(), erros = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if(m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  fila.get(m.id)?.(m); fila.delete(m.id);
};
const envia = (method, params = {}) => new Promise(r => { fila.set(++id, r); ws.send(JSON.stringify({id, method, params})); });
await envia('Runtime.enable');
const celular = +L < 500;
await envia('Emulation.setDeviceMetricsOverride', {width:+L, height:+A, deviceScaleFactor:2, mobile:celular});
if(celular) await envia('Emulation.setTouchEmulationEnabled', {enabled:true});
await envia('Page.navigate', {url});
await espera(+(process.env.ESPERA ?? 12000)); // carregar o carro
if(passos){ await envia('Runtime.evaluate', {expression:passos, awaitPromise:true}); await espera(3000); }
writeFileSync(saida, Buffer.from((await envia('Page.captureScreenshot', {format:'png'})).result.data, 'base64'));
console.log(erros.length ? 'ERROS:\n' + erros.join('\n') : 'ok, sem erros: ' + saida);
await envia('Browser.close');
await espera(500);
try{ rmSync(perfil, {recursive:true, force:true}); }catch{}
process.exit(erros.length ? 2 : 0);
