# RP-0 — Fauna no mapa de inspeção

Em VIS-10.7, abra **Testes → Fauna no mapa**, escolha uma espécie e clique em
**Visitar animal selecionado**. A galinha fica na avicultura de Bento. Lobo,
cervo, javali e urso ficam em quatro pontos no Bosque Vivo. As posições existem
apenas para inspecionar os sprites reaproveitados da galeria, não são regras de
aparecimento. A camada começa desligada, respeita a profundidade do cenário e
fica escondida no mapa geral. Ela não registra dados de campanha, não muda
colisão e não cria interação, comportamento ou combate.

Verificação no navegador: cinco visitas em cada uma de quatro janelas
(1363×936, 390×780, 740×360, 320×640), inspeção visual dos cinco sprites no
desktop, desligamento da camada, mapa geral, visita à Dona Cora e galeria.
Também verificadas as duas pontes do bosque em teste nativo. Sem GitHub Actions.

Teste independente: `node tests/vis-10-7-fauna.mjs`.
