# 7. Desempenho

Meça antes e depois. Referência medida no Celta (notebook com vídeo integrado):

| Problema | Solução | Efeito medido |
|---|---|---|
| redesenhar 60x/s com o carro parado | desenhar só quando algo muda (`redesenhar()` em `fonte.js`) | 0 desenhos parado |
| raycast no carro inteiro a cada movimento do mouse (~35 ms) | testar só quando o mouse para (140 ms) | fim do engasgo ao passar o mouse |
| muitas malhas pequenas | `juntar()` em `mods.js`: une por material o que não se mexe sozinho | 488 → 378 draw calls no modo modificado |
| abertura lenta | `DecompressionStream`, `renderer.debug.checkShaderErrors = false`, não cortar triângulo longe da peça | ~6,5 s → ~5,4 s |
| blur dos menus no celular | fundo sólido em `pointer: coarse` | menos trabalho por quadro |

Cuidados:

- Com desenho sob demanda, tudo que muda a tela precisa chamar `redesenhar()`: animação, pisca, resize, troca assíncrona. Teste seta piscando, porta abrindo e giro.
- Não junte malha que é escondida ou movida sozinha (haste do capô, cordinhas, filtro de ar).
- `pixelRatio` no máximo 2.
- Próximo ganho, se precisar: converter o modelo para binário/GLB com Draco em vez de ler Collada no navegador.
