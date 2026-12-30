# Meu Celta

Visualizador 3D de um Chevrolet Celta (Life 2006–2011 e 2012): luzes, portas, capô, porta-malas e troca de cor.

Abra o `index.html` ou publique a raiz do repositório (ex.: Netlify, sem comando de build).

| Arquivo | O que é |
|---|---|
| `index.html` | a página |
| `app.js` | código empacotado que a página usa |
| `realista.js` | modelo 3D comprimido |
| `fonte.js`, `extras.js`, `pecas.js`, `mecanica.js`, `versoes.js` | código-fonte |

Para reempacotar depois de editar o código-fonte:

    npm install three fflate
    npx esbuild fonte.js --bundle --minify --format=iife --outfile=app.js
