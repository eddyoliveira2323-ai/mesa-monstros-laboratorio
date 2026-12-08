# Fazenda do jogador — piloto artístico localizado na planta V2

Mesmo laboratório: Testes → Novo traçado da vila → Experimentar casa e cachoeira.
A camada é opcional, montada somente quando aberta. O mapa geral continua com a
planta de referência, e alternar a camada não muda a posição. A casa rural nativa
foi reaproveitada e alinhada à chegada. A margem, o relevo junto ao rio e a queda
animada são Canvas. Fora da fazenda e da ligação oeste, os volumes continuam
esquemáticos. Só há a casa inicial, sem estruturas compradas.

A geometria V2, dimensões, mapas integrados, posição do quartel, terreno
colidível, saves e campanha são idênticos. A casa não tem interior no piloto.
Este teste não homologa a arte da vila nem a cadência final de deslocamento.

## Verificação

- 5 testes da planta V2 e 3 testes novos de ligação, arte sem alteração de
  geometria e continuidade da água.
- Chromium desktop na cópia local: caminhada concluída Porta → Cruzamento Oeste
  (62 células de rota), depois Oeste → margem (64), e captura da foz da queda.
- Chromium 390×780 e 740×360: saída da porta, zoom, chegada à margem caminhando e
  alternância da camada sem salto de posição; não são aparelhos físicos.
- Validar com Eddy qualidade da casa e escala da queda antes de transportar
  outros lotes. A abertura pode mudar por feedback, sem redesenhar a V2.
