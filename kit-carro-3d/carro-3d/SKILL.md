---
name: carro-3d
description: Cria um visualizador 3D web realista de um carro específico a partir do modelo e do ano (pesquisa fotos, monta o 3D, versões, luzes, portas, interior e modificações). Use quando o usuário disser um carro e um ano e pedir o site, o visualizador, o "carro em 3D" ou para ver o carro com modificações.
---

# Carro 3D realista

## A entrega é um SITE FUNCIONANDO

O usuário quer **os arquivos de um site** como o visualizador do Celta: abre o `index.html` e o carro está lá em 3D, girando, com portas, luzes, interior, versões, os três modos (Original, Modificado, Montar o meu) e a altura em cm.

**Não vale como entrega:** imagem gerada, mockup, "direção visual", conceito de interface, lista de funcionalidades ou plano em texto. **Não gere nenhuma imagem.** Texto só para perguntar o que falta ou explicar o que foi entregue.

As fotos em `alvo/` são o site do Celta rodando: é isso que tem que sair, com o carro pedido.

Entrada: **modelo e ano** (ex.: "Gol G5 2011"). Saída: um site estático, que abre por `index.html`, com o carro em 3D **parecido com o de verdade**.

O padrão de qualidade é o visualizador de Celta em `exemplo-celta/`. O objetivo não é "um carro 3D": é o dono do carro olhar e reconhecer o dele.

## Antes de começar

Pergunte só o que a pesquisa não responde, tudo de uma vez:

1. Versão/acabamento (se a pesquisa mostrar versões visualmente diferentes) e número de portas.
2. Ele tem o carro ou pensa em comprar? Se tem, peça fotos (frente, traseira, lado, painel, porta-malas, motor). Foto do dono vale mais que foto de anúncio.
3. Modificações que interessam (ou "as populares desse carro").

Confira o que você consegue fazer: **buscar na web**, **ver imagens** e **rodar comandos**. Se faltar um, diga qual e o que o usuário precisa fazer no seu lugar (por exemplo, baixar fotos e anexar). Nunca finja que viu uma foto.

## Etapas (nesta ordem)

| # | Etapa | Referência | Só avance quando |
|---|---|---|---|
| 1 | Pesquisa e ficha do carro | `referencias/01-pesquisa.md` | a ficha tem fontes e fotos de todos os ângulos, e o usuário confirmou a versão |
| 2 | **Criar** o modelo do carro (grátis, por código) | `referencias/02-modelo-3d.md` | a vista de lado bate com a foto e as medidas com a ficha |
| 3 | Estrutura do código | `referencias/03-arquitetura.md` | o carro aparece girando, sem erro no console |
| 4 | Realismo | `referencias/04-realismo.md` | frente, traseira, lado e interior batem com as fotos |
| 5 | Interface | `referencias/06-interface.md` | funciona no computador e no celular |
| 6 | Modificações | `referencias/05-modificacoes.md` | os três modos funcionam |
| 7 | Desempenho | `referencias/07-desempenho.md` | parado não redesenha, e a abertura foi medida |
| 8 | Publicação (só se pedirem) | `referencias/09-publicacao.md` | o usuário aprovou |

`referencias/08-verificacao.md` vale em **todas** as etapas: cada mudança visual é conferida por screenshot antes de você dizer que ficou pronta.

Comece de `modelo-do-zero/`, que já gera o carro por código. Só use `modelo-base/` se houver um arquivo de modelo. Sem terminal, use `three-kit.js` (`window.KIT`) no lugar de `npm` e `import`.

**Tudo de graça:** nunca peça para comprar modelo, textura, plugin ou serviço.

## Regras

- **Foto antes de código.** Cada peça que você desenhar tem uma foto de referência. Sem foto, procure; não achou, diga que é uma aproximação.
- **Nada de adesivo chapado.** Peça tem volume, moldura, profundidade e material certo (veja `04-realismo.md`).
- **Versões diferentes são diferentes de verdade**: para-choque, grade, rodas, volante, painel, tecido, luz de freio, emblemas. Não troque só o nome no título.
- Fotos da internet são **referência**, não entram no site.
- Placa sempre genérica. Se o arquivo do modelo tiver uma placa real, apague de dentro do arquivo também.
- Baixar arquivo, publicar, fazer commit/push: só com autorização do usuário.
- Ao avisar que terminou, diga o que foi conferido, o que é aproximação e o que ficou de fora.
- Fale a língua do usuário, curto e direto. Quando ele reclamar de um detalhe ("o milha tá feio"), tire screenshot de perto, ache a causa, corrija e mostre.
