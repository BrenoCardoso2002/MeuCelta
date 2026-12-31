# 5. Modificações (igual ao Celta)

## Três modos, sempre visíveis no topo

| Modo | O que mostra | O que o usuário mexe |
|---|---|---|
| **Original** | o carro de fábrica daquela versão | cor, vistas |
| **Modificado** | um kit completo pronto, na altura que o usuário escolher | só a roda e a cor da antena |
| **Montar o meu** | começa no original | liga e desliga peça por peça, roda, antena, **altura** |

- Cada modo guarda o próprio estado: ir ao Original e voltar não apaga a montagem. A montagem sobrevive a trocar versão e portas.
- Controles que não valem no modo ficam escondidos.
- A lista de peças aparece também **dentro do carro**.
- Implementação: um `PECAS = [...]`, um `THREE.Group` por peça, `set(ligadas, versao)` liga e desliga. Veja `aplicar()` em `fonte.js` e `mods.js`.

## Altura do carro (obrigatório no Montar o meu)

Um controle deslizante que sobe e desce a carroceria e diz **quantos cm ficam do chão**.

- O ponto de partida é o **vão livre de fábrica** da ficha técnica (Celta: 11,5 cm), não uma medida tirada do modelo, que costuma não ter a parte de baixo. Mostre também "X cm mais baixo/alto" e um botão para voltar ao original.
- Pesquise a regra do país do usuário e avise na tela quando passar dela. No Brasil, a Resolução Contran 916/2022 pede no mínimo 10 cm (confira se ainda vale).
- Só a carroceria se move. Pneus, rodas, calotas, ligas, freios, capa de pinça e tampa de bico **ficam no chão**: junte tudo num grupo que recebe o deslocamento contrário (`lowerWheels()` em `altura.js`, `setAltura()` em `extras.js`). Escape, motor, peças e luzes acompanham a carroceria; a mancha de luz continua no chão; a câmera de dentro acompanha.
- Confira os extremos de lado: o pneu não pode atravessar o para-lama.
- O controle não tem limite mínimo: vai até a carroceria encostar no chão (vão 0). O aviso legal informa, não trava.
- **Altura do Modificado** (`ALTURA_MOD` em `fonte.js`): rebaixado com **cerca de 2 cm entre o pneu e o para-lama** dianteiro, salvo se o usuário pedir outra. Meça a folga original no modelo (raio de cima para o pneu, de baixo para o para-lama, nas 4 rodas) e desconte. No Celta: folga de 10,2 cm na frente e 11,7 atrás, `ALTURA_MOD = -8.5` (3 cm de vão, abaixo do mínimo legal: diga isso ao usuário).
- No Montar o meu, quando o controle chega nessa altura, a tela diz **"mesma altura do Modificado"**.

## Catálogo base (adapte ao que se vende para o carro pesquisado)

| Peça | Como fazer | Detalhe que dá realismo |
|---|---|---|
| Spoiler dianteiro | faixa que segue a curva do para-choque (`faixa()` em `mods.js`) | pontas sobem acompanhando o canto |
| Spoiler traseiro | idem, atrás | recorte onde passa o escapamento |
| Kit milha | ver `04-realismo.md` | se a versão já vem com milha de fábrica, não duplique |
| Angel eyes | anel + halo dentro da lente | um por farol |
| Capa de pinça | arco extrudado vermelho com o nome | igual nos dois lados, com o nome legível |
| Tampa de bico | cilindro serrilhado com emblema | no lugar do bico, nas 4 rodas |
| Volante esportivo | base reta, marca no topo | troca o volante, não sobrepõe |
| Manopla | esfera com o desenho das marchas | diagrama de marchas certo do carro |
| Bancos de couro | troca textura e roughness, bordado no encosto | apoio de braço |
| Multimídia | tela desenhada em canvas no lugar do rádio | tamanho 2DIN real |
| Detalhes vermelhos | anéis nas saídas de ar e botões | alinhados com as saídas |
| Filtro cônico | no lugar da caixa de ar (esconda a original) | colmeia, base e aro |
| Ponteira | tubo cromado aberto | na ponta do escape, visível |
| Som | caixas moldadas e forradas **nas laterais** do porta-malas: sub de um lado, módulo embutido do outro | abre a tampa sozinho quando o usuário liga |
| Antena tubarão | barbatana no teto, cor escolhida à parte | tira a haste original |
| Rodas | 3 cores de um desenho esportivo, além da original | esconde a calota original |

Se o usuário mandar fotos de anúncios, faça **aqueles** itens, com aquele formato.
