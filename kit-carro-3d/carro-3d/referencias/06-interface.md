# 6. Interface

Referência: `exemplo-celta/index.html`.

- Topo esquerdo: nome do carro, geração, e os seletores de versão, portas e modo.
- Menus separados em **abas** (só as opções de uma aparecem por vez): Luzes / Abrir / Montar e Cor / Rodas / Antena / Vistas.
- Todo menu pode ser escondido ("Esconder tudo").
- Clicar direto na porta, capô ou tampa abre e fecha.
- Vistas: geral, frente, lado (clicar de novo mostra o outro lado), traseira, girar. A câmera gira em volta, nunca atravessa o carro.
- Entrar no carro: escolher o banco; dentro, esconder os menus mas deixar trocar de versão.

## Celular (conferir em 390×780)

- Um menu aberto por vez; o carro sobe para não ficar atrás da gaveta.
- Nada passa da largura da tela. Grade do painel com `minmax(0,1fr)` e texto que quebra linha.
- `canvas` fixo na tela, `viewport-fit=cover`, `env(safe-area-inset-bottom)`.
- Se a hospedagem puser um selo no canto (Netlify), suba os menus.
- Sem `backdrop-filter` por cima do 3D (`pointer: coarse`).
