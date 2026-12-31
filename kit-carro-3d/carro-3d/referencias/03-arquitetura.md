# 3. Arquitetura (a do Celta)

three.js, empacotado com esbuild em um único `app.js` (formato `iife`, funciona por `file://`). Sem framework.

    npm install three fflate
    npx esbuild fonte.js --bundle --minify --format=iife --outfile=app.js

## Módulos em `exemplo-celta/`

| Arquivo | Papel | Reaproveitar |
|---|---|---|
| `fonte.js` | cena, câmera, luz, materiais, menus, modos, vista de dentro, loop | quase tudo |
| `depth.js` | z da superfície num ponto (x, y), pela frente ou por trás | igual |
| `pecas.js` | corta a malha em porta, capô, tampa, lentes | a lógica; os polígonos são do Celta |
| `extras.js` | monta o carro: dobradiças, luzes, placa, liga os módulos | a estrutura |
| `versoes.js` | o que muda entre gerações | a ideia |
| `mods.js` | peças de modificação | as receitas; posições são do Celta |
| `interior.js`, `forro.js`, `volante.js`, `retrovisor.js` | cabine | receitas |
| `malas.js`, `mecanica.js` | porta-malas, motor, escapamento, freios | receitas |
| `antena.js`, `rodas.js`, `altura.js`, `limpeza.js`, `duasportas.js` | antena, rodas, altura, consertos do modelo, 2 portas | conforme o carro |

**Todo número de posição no exemplo é do Celta.** Copie a técnica, meça de novo no carro novo.

## Técnicas centrais

- **Cortar a malha**: polígonos desenhados sobre uma foto/vista ortográfica definem cada painel; `split()` recorta os triângulos. Cada painel móvel ganha um pivô na dobradiça (`pivot` + `inner` com a posição negativa).
- **Medir, não chutar**: `depthMap(objeto, frente)` diz onde está a superfície. Para peça grande (moldura, spoiler), amostre uma grade e use o ponto **mais saliente**, senão o para-choque atravessa a peça.
- **Ordem**: meça tudo com o carro na posição original e só no fim suba o carro (`LIFT`). Malha dentro de `root` usa coordenada local; `y do mundo = y local + LIFT`. Misturar as duas é o erro mais comum.
- **Peças de modificação** ficam num grupo fora do `root`: não entram nas medições nem no clique.
- **Avesso da lataria**: o shader `insideFace` pinta de cinza o lado da pintura virado para a cabine.
- **Vista de dentro**: câmera fixa em cada banco, arrastar para olhar, pinça/scroll para zoom, FOV maior em tela em pé.
- **Trocar de carroceria** (2/4 portas): monta uma vez, guarda, e depois só liga e desliga, com rodinha de carregando na primeira vez.
- **Texturas** (placa, emblema, tela da multimídia, tecido, lente) são desenhadas em `<canvas>`.
