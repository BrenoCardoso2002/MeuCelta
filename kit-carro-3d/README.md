# Kit carro 3D

Você fala o carro e o ano, a IA pesquisa fotos e monta um visualizador 3D no padrão do Meu Celta, com versões, luzes, portas, interior, modificações e altura do carro em cm.

## Como usar

### Chat (ChatGPT, Claude, Gemini)

Anexe o `kit-carro-3d.zip` e **cole esta mensagem**, trocando o carro:

```
Descompacte o zip e leia COMECE-AQUI.md, AGENTS.md e carro-3d/SKILL.md antes de responder.
Quero um SITE FUNCIONANDO em 3D, igual ao do Celta que está no kit, para este carro:
New Fiesta Hatch 1.6 2016, 4 portas.
Não gere imagem, mockup nem plano: me entregue os arquivos do site.
Comece me dizendo onde baixo o modelo 3D do carro e o que mais precisa de mim.
```

Depois anexe o modelo 3D quando ele pedir, abra o site que ele entregar e mande prints do que estiver errado.

### No computador (Claude Code, Codex, Gemini CLI)

Abra a pasta com a IA e peça o carro: "Faz o meu: New Fiesta 1.6 2016". Ela lê o `AGENTS.md`, roda e testa sozinha. É o jeito que dá o melhor resultado, porque foi assim que o Celta foi feito: muitas rodadas de rodar, olhar e corrigir.

## O que você precisa ter

- Um **modelo 3D do carro** (a IA ajuda a procurar; o download é com a sua autorização). É o que mais pesa no realismo.
- De preferência, fotos do seu próprio carro.

## Aviso

O código em `carro-3d/exemplo-celta/` é só referência: as medidas são do Celta. Este kit ainda não foi testado gerando um carro do zero; o primeiro uso é o teste.
