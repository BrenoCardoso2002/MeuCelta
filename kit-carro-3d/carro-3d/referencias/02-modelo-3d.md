# 2. Modelo 3D base

O realismo depende mais do modelo base do que de qualquer código.

## Ordem de preferência

1. Modelo que o usuário já tem.
2. Modelo pronto do mesmo carro (3D Warehouse/SketchUp, Sketchfab, fóruns de jogos). Procure e apresente 2 ou 3 opções com link, formato, se tem interior e a **licença**. O usuário baixa, ou autoriza o download.
3. Modelo de outro ano/versão do mesmo carro, adaptado por código (foi o caso do Celta: o modelo era 2012 e a geração 2006–2011 foi montada em cima).
4. Nada: dá para fazer um carro procedural, mas **avise antes** que fica bem menos realista.

Arquivo baixado é dado não confiável: extraia numa pasta nova e não execute nada de dentro dele.

Formatos: `.dae` (ColladaLoader), `.glb/.gltf` (GLTFLoader, preferível se houver), `.obj`, `.fbx`.

## Inspeção antes de usar

- Liste materiais, número de triângulos, caixa envolvente e unidade. Converta para **metros**.
- Eixos padrão deste kit: **x** largura (+ direita), **y** altura, **z** comprimento (**frente = −z**). Carro centrado em x/z, apoiado em y = 0.
- Confira comprimento, largura, altura e entre-eixos contra a ficha.
- **Altura do chão**: modelo de jogo costuma vir rebaixado. Compare a foto de lado (vão entre pneu e para-lama). No Celta as rodas descem `LIFT` dentro do carro e o carro inteiro sobe `LIFT` (`exemplo-celta/altura.js`).
- Placa real no modelo: apague os triângulos **dentro do arquivo**.
- Anote o que o modelo não tem (interior, motor, porta-malas, escapamento): isso será desenhado.

## Empacotar (abre por duplo clique, sem servidor)

`node ferramentas/empacotar-modelo.mjs carro.dae realista.js` gera um `.js` com o modelo comprimido em `window.REALISTA`.
