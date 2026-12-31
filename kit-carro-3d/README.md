# Kit carro 3D

Você fala o carro e o ano, a IA pesquisa fotos e monta um visualizador 3D no padrão do Meu Celta, com versões, luzes, portas, interior, modificações e altura do carro em cm.

## Como usar

### Chat (ChatGPT, Claude, Gemini)

Anexe o `kit-carro-3d.zip` e **cole esta mensagem**, trocando o carro:

```
Descompacte o zip e leia COMECE-AQUI.md, AGENTS.md e carro-3d/SKILL.md antes de responder.
Quero um SITE FUNCIONANDO em 3D, igual ao do Celta que está no kit, para este carro:
New Fiesta Hatch 1.6 2016, 4 portas.
Crie você o modelo do carro por código, a partir de pesquisa e fotos. Tudo de graça: não tenho
modelo 3D e não vou comprar nada. Não gere imagem, mockup nem plano: me entregue os arquivos do site.
```

Abra o site que ele entregar e mande prints (principalmente de lado) do que estiver errado.

### No computador (Claude Code, Codex, Gemini CLI)

Abra a pasta com a IA e peça o carro: "Faz o meu: New Fiesta 1.6 2016". Ela lê o `AGENTS.md`, roda e testa sozinha. É o jeito que dá o melhor resultado, porque foi assim que o Celta foi feito: muitas rodadas de rodar, olhar e corrigir.

## O que você precisa ter

Nada pago e nenhum modelo 3D: a IA cria o carro. Ajudam, se você tiver, fotos do seu carro. Um modelo pronto grátis, se existir, deixa mais realista.

## Aviso

O código em `carro-3d/exemplo-celta/` é só referência: as medidas são do Celta. O gerador em `carro-3d/modelo-do-zero/` foi testado com um New Fiesta de medidas aproximadas: fica reconhecível como hatch, mas não no nível do Celta. Ainda não foi testado numa conversa com outra IA.
