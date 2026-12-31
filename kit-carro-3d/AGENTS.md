# Kit carro 3D

## A entrega é um SITE FUNCIONANDO

O usuário quer **os arquivos de um site** como o visualizador do Celta: abre o `index.html` e o carro está lá em 3D, girando, com portas, luzes, interior, versões, os três modos (Original, Modificado, Montar o meu) e a altura em cm.

**Não vale como entrega:** imagem gerada, mockup, "direção visual", conceito de interface, lista de funcionalidades ou plano em texto. **Não gere nenhuma imagem.** Texto só para perguntar o que falta ou explicar o que foi entregue.

As fotos em `carro-3d/alvo/` são o site do Celta rodando: é isso que tem que sair, com o carro pedido.

## Como trabalhar

Quando o usuário disser um **modelo de carro e um ano**, leia `carro-3d/SKILL.md` inteiro e siga as etapas. Leia cada referência quando chegar na etapa. Comece a partir de `carro-3d/modelo-base/` e copie as técnicas de `carro-3d/exemplo-celta/`.

Sua primeira resposta é curta: as perguntas que faltam e o pedido do **modelo 3D do carro** (arquivo `.glb`, `.dae` ou `.obj`), com links de onde baixar se você puder pesquisar.

Crie o projeto novo numa pasta própria (ex.: `visualizador-gol-2011/`), fora deste kit. Não altere o kit.

## Se você está num chat, sem terminal com internet

Dá para fazer mesmo assim:

- Não use `npm` nem `import`. Carregue `three-kit.js` (copie de `modelo-base/`) e use `window.KIT`; seus arquivos são scripts comuns, carregados em ordem pelo `index.html`.
- Entregue **o projeto inteiro em um .zip** para baixar (ou cada arquivo completo, sem "resto do código aqui").
- Você não vê o site rodando: peça ao usuário para abrir e mandar print, e corrija a partir do print. Não diga que testou.
- Se o modelo 3D for grande demais para anexar, escreva o site para carregar o arquivo pelo botão "Abrir modelo", como em `modelo-base/`, e ajuste as medidas pelos prints.
