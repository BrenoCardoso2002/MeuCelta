# 8. Verificação: ver antes de dizer que está pronto

## Screenshots

`node ferramentas/foto.mjs <url> saida.png <largura> <altura> "<js>"` abre Edge/Chrome com GPU, roda o JS e salva a imagem.

Para posicionar a câmera, gere uma cópia de teste do bundle que exponha `window.D = {THREE, scene, camera, controls, rig, renderer}` (nunca publique essa cópia) e desligue `controls.autoRotate`.

Comparar antes/depois de refatoração: `python ferramentas/comparar.py antes.png depois.png`.

## Checklist por entrega

- [ ] frente, traseira, os dois lados, teto, de baixo do para-lama
- [ ] de perto: a peça que mudou, apagada e acesa
- [ ] cada porta, capô e tampa abertos
- [ ] os quatro bancos
- [ ] cada versão, 2 e 4 portas, os três modos
- [ ] altura no mínimo e no máximo, com roda original e esportiva; o valor se mantém ao trocar de modo, versão e portas
- [ ] celular 390×780
- [ ] nenhum erro no console

## Erros que já aconteceram (procure por eles)

| Sintoma que o usuário relata | Causa |
|---|---|
| "tá rebaixado", roda colada na lataria | modelo sem altura de rodagem |
| "atrás da roda fica piscando" | superfícies sobrepostas (z-fighting) |
| "as rodas tão diferentes" | peça espelhada com o sinal errado (extrusão vai para um lado só) |
| peça flutuando ou alta demais | usou y do mundo onde era local (`LIFT`) |
| pedaços atravessando a moldura | posicionou por um ponto só, não pelo mais saliente |
| "parece adesivo" | peça chapada, ou na frente da lente |
| farol vira bolha branca | lente opaca quando acesa |
| pontinhos cinza nas frestas no celular | avesso da pintura vazando; `near` muito pequeno |
| retrovisor esticado no 2 portas | a deformação da porta pegou o retrovisor |
| coisas saindo da porta / do porta-malas | recorte de painel levou acabamento junto |
| barriguinha no para-brisa, frisos tracejados | falhas do modelo: tampe com geometria própria |
| interior "igual" entre versões | não pesquisou o painel de cada uma |

Se não conseguir consertar um defeito do modelo base, diga ao usuário onde está.
