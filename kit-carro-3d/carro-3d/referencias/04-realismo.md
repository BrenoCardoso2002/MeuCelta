# 4. Realismo

## Cena e materiais

- `ACESFilmicToneMapping`, ambiente `RoomEnvironment` (PMREM, intensidade ~0.75), um sol direcional, sombra de contato desenhada em canvas sob o carro, fundo escuro em degradê.
- Pintura: `MeshPhysicalMaterial` com `clearcoat: 1`, metalness alto na prata (0.75) e baixo no branco (0.15).
- Vidro escuro transparente (opacidade ~0.45), mais claro visto de dentro (0.16).
- Cromo: metalness 0.9–1, roughness 0.15–0.3. Plástico sem pintura: metalness 0, roughness 0.8. Borracha: quase preto, roughness alto. Feltro: roughness 0.97.

## Peça a peça

- **Farol**: a lente fica **transparente** e o conjunto mora **dentro** dela: refletor côncavo cromado, projetor (esfera de vidro), máscara. Aceso, quem brilha é o projetor, com brilho e mancha de luz no chão. Lente pintada de branco vira uma bolha.
- **Angel eyes**: um anel por farol, dentro da lente, inclinado como ela, com halo aditivo suave. Na frente da lente parece adesivo.
- **Farol de milha**: moldura preta com volume, lente redonda com refletor frisado e lâmpada, aro cromado, vidro abaulado. Apagado já tem que parecer farol; um aro com disco liso fica feio. O brilho sai do centro da própria lente.
- **Seta**: na posição certa do carro (no Celta é a parte de dentro do farol, não o canto). Pisca a ~380 ms.
- **Lanterna**: fraca com o farol, forte no freio. Luz de freio alta só nas versões que têm.
- **Rodas**: original igual à foto (calota de aço é diferente de liga). Disco e pinça visíveis pelos furos. **Os dois lados têm que ficar iguais**: gire e compare.
- **Grade e emblema**: modele barras com volume; é o que mais denuncia a versão errada.
- **Interior**: painel, volante, rádio, saídas de ar, câmbio, tecido dos bancos e forro das portas **por versão**, comparando com foto tirada do banco do motorista.
- **Porta-malas**: forração, tampão com cordinhas, amortecedor, trava, como na foto. Sem retalhos da porta ou do banco aparecendo.
- **Motor e escapamento**: simples, mas presentes e no lugar. A saída do escape precisa ser visível por trás.
- **Retrovisor**: encosta na porta, sem vão.

## Proporção

Antes de polir detalhe, sobreponha mentalmente a vista de lado à foto de lado: altura do chão, tamanho da roda, vão do para-lama, linha dos vidros. Usuário percebe "tá rebaixado" na hora.
