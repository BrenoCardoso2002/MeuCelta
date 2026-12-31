# Meu Celta

Visualizador 3D de um Chevrolet Celta (Life 2006–2011 e 2012, 2 ou 4 portas): luzes, portas, capô, porta-malas, visão de dentro por banco, troca de cor, de rodas e de antena. Três modos: carro original, modificado e “Montar o meu”, ligando peça por peça e ajustando a altura em cm do chão.

Abra o `index.html` ou publique a raiz do repositório (ex.: Netlify, sem comando de build).

| Arquivo | O que é |
|---|---|
| `index.html` | a página |
| `app.js` | código empacotado que a página usa |
| `realista.js` | modelo 3D comprimido |
| `fonte.js`, `extras.js`, `pecas.js`, `mecanica.js`, `versoes.js`, `interior.js`, `duasportas.js`, `limpeza.js`, `forro.js`, `malas.js`, `antena.js`, `volante.js`, `mods.js`, `retrovisor.js`, `rodas.js`, `altura.js`, `depth.js` | código-fonte |

Para reempacotar depois de editar o código-fonte:

    npm install three fflate
    npx esbuild fonte.js --bundle --minify --format=iife --outfile=app.js

A pasta `kit-carro-3d/` tem a skill e o contexto para uma IA montar o visualizador de outro carro.
