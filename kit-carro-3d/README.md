# Kit carro 3D

Você fala o carro e o ano, a IA pesquisa fotos e monta um visualizador 3D no padrão do Meu Celta, com versões, luzes, portas, interior, modificações e altura do carro em cm.

## Como usar

### Chat (ChatGPT, Claude, Gemini)

Anexe o `kit-carro-3d.zip` e **cole esta mensagem**, trocando o carro:

```
Descompacte o zip e leia COMECE-AQUI.md, AGENTS.md e carro-3d/SKILL.md antes de responder.
Quero um SITE FUNCIONANDO em 3D, igual ao do Celta que está no kit, para este carro:
New Fiesta Hatch 1.6 2016, 4 portas.
Primeiro me peça um modelo 3D grátis e faça o seu questionário. Se eu não tiver modelo, crie o
carro por código, a partir de pesquisa e fotos. Tudo de graça, não vou comprar nada.
Não gere imagem, mockup nem plano: a entrega são os arquivos do site.
```

Ela vai pedir um modelo 3D e fazer várias perguntas. Responda o que souber (ou "não sei") e anexe o modelo, se achar um. Depois abra o site que ela entregar e mande prints (principalmente de lado) do que estiver errado.

### No computador (Claude Code, Codex, Gemini CLI)

Abra a pasta com a IA e peça o carro: "Faz o meu: New Fiesta 1.6 2016". Ela lê o `AGENTS.md`, roda e testa sozinha. É o jeito que dá o melhor resultado, porque foi assim que o Celta foi feito: muitas rodadas de rodar, olhar e corrigir.

## O que você precisa ter

Nada pago. Um modelo 3D grátis do seu carro é o que mais deixa realista; sem ele, a IA cria o carro por código. Fotos do seu carro também ajudam.

## Aviso

O código em `carro-3d/exemplo-celta/` é só referência: as medidas são do Celta. O gerador em `carro-3d/modelo-do-zero/` foi testado com um New Fiesta de medidas aproximadas: fica reconhecível como hatch, mas não no nível do Celta. Ainda não foi testado numa conversa com outra IA.
