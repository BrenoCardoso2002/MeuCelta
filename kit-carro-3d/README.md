# Kit carro 3D

Você fala o carro e o ano, a IA pesquisa fotos e monta um visualizador 3D no padrão do Meu Celta, com versões, luzes, portas, interior, modificações e altura do carro em cm.

## Como usar

Abra esta pasta com a IA e escreva, por exemplo:

> Faz o meu: Gol G5 1.0 2011, 4 portas. Quero ver com as modificações também.

| IA | Como |
|---|---|
| **Claude Code** | abra a pasta; ele lê o `CLAUDE.md`. Para usar em qualquer pasta, copie `carro-3d/` para `~/.claude/skills/carro-3d/` |
| **Gemini CLI** | abra a pasta; ele lê o `GEMINI.md` |
| **ChatGPT / Codex** | o Codex lê o `AGENTS.md`. No ChatGPT comum, anexe o kit em um zip e diga "siga o AGENTS.md" |

A IA precisa **buscar na web e ver imagens**; para montar e testar, também precisa rodar comandos (Node 22+). No chat sem terminal ela pesquisa e escreve o código, mas quem roda e manda os prints é você.

## O que você precisa ter

- Um **modelo 3D do carro** (a IA ajuda a procurar; o download é com a sua autorização). É o que mais pesa no realismo.
- De preferência, fotos do seu próprio carro.

## Aviso

O código em `carro-3d/exemplo-celta/` é só referência: as medidas são do Celta. Este kit ainda não foi testado gerando um carro do zero; o primeiro uso é o teste.
