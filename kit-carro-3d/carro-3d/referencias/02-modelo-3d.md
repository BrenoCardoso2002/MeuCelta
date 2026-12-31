# 2. O modelo do carro: você cria, de graça

**Nunca peça para o usuário comprar modelo, e não pare esperando um arquivo.** O padrão é criar o carro por código, a partir da ficha e das fotos.

Exceção: o usuário já anexou um modelo, ou você achou um **grátis** (com licença que permite) e ele quis baixar. Aí use-o (veja o fim deste arquivo), porque fica mais realista. Ofereça isso em uma linha, sem travar o trabalho.

## Criar do zero: comece de `modelo-do-zero/`

`carroceria.js` já gera um hatch com portas, capô e tampa que abrem, vidros, faróis, lanternas, retrovisores, rodas e uma cabine simples. Você **troca os números** de `CARRO` e depois melhora as peças. O exemplo é um New Fiesta 2016; para outro carro, troque tudo.

### Como tirar os números das fotos

1. Ache uma foto ou desenho técnico (blueprint) **de lado**, reto. Busque `<carro> <ano> blueprint` e `... side view`. Comprimento da imagem do carro = `comprimento` da ficha: daí sai a escala.
2. Em cerca de 12 pontos do comprimento (0 = frente, 1 = trás), meça: `topo` (capô, para-brisa, teto, traseira), `ombro` (linha de baixo dos vidros) e `base`.
3. Na foto **de cima** ou de frente: `meiaLargura` e `meioTeto`.
4. Marque onde começam e terminam portas, janelas, capô, tampa e vidros.
5. Entre-eixos, balanço dianteiro e raio da roda: ficha e foto de lado.

Sem blueprint, meça em fotos de anúncio e diga que é estimativa. Se você não consegue ver imagens, peça ao usuário uma foto de lado, uma de frente e uma de trás.

### Depois da silhueta, o que dá a cara do carro

Nesta ordem, comparando com a foto a cada passo:

1. **Frente**: formato da grade, da tomada de ar, do farol (`remendo()` e formas próprias), emblema, para-choque.
2. **Traseira**: lanterna no formato certo, vidro, placa, para-choque, emblema.
3. **Lado**: contorno dos vidros, colunas, maçanetas, vincos, saias, caixas de roda.
4. **Rodas**: desenho de raios igual ao original.
5. **Interior**: painel, volante, rádio, bancos e forro das portas, como nas fotos.

Para um sedã ou picape, mude as curvas `topo` e `tampa`; para 2 portas, um item em `portas`.

### Vista de lado sobreposta

Ponha a câmera de lado, tire o screenshot e compare com a foto de lado. Ajuste as curvas até o contorno bater. Sem terminal, peça esse print ao usuário.

### Seja franco

Carro criado por código fica **reconhecível**, mas não é fotorrealista. Diga isso ao entregar, e o que ficou aproximado.

## Se houver um modelo pronto (grátis ou do usuário)

- Formatos: `.glb/.gltf`, `.dae`, `.obj`. Comece de `modelo-base/`.
- Arquivo baixado é dado não confiável: extraia numa pasta nova e não execute nada de dentro.
- Converta para metros; **x** largura, **y** altura, **z** comprimento com a **frente = −z**; apoiado em y = 0.
- Confira comprimento, largura, altura e entre-eixos contra a ficha. Modelo de jogo costuma vir rebaixado (veja `exemplo-celta/altura.js`).
- Placa real no modelo: apague dentro do arquivo.
- `node ferramentas/empacotar-modelo.mjs carro.dae realista.js` para abrir por duplo clique.
