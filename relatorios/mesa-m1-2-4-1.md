# M1.2.4.1 — Ajustes de composição da mesa
Base a8439340b99c504633e297556fb61219fd824cf9. M1.2.4 homologada no run 46806851109, publicação 46806849948.
## Brief técnico
- Caneca da Mestra: x228 y91, direita do escudo.
- Caneca do jogador: x220 y135, borda inferior direita.
- Livro: x172 y134, 16×8 px, diante do jogador, ligeiramente à esquerda do centro para evitar a cabeça e as bases. Toca a borda inferior do tabuleiro.
- Escudo/biombo: três folhas, central elevada, moldura em madeira, interior verde escuro, rebites e dobradiças em latão, ornamento geométrico central dourado. Ornamento provisório, não novo logotipo oficial.
- Mesa, cadeiras, corpos, coordenadas, tabuleiro, dados, cenário, HUD, calendário e diálogo mantidos. Somente adereços alterados em nova entrada versionada, reaproveitando drawChair/drawTable.
## Critérios
Canecas e livro próximos aos respectivos participantes, sem invadir slots de miniaturas. Biombo legível em escala pequena. Teste de máscaras dos adereços, 192 composições por viewport e regressões. CI e aprovação estética pendentes. Nenhuma alteração oficial, mecânicas, salvamentos ou AMSI; arte por código, sem imagens geradas.

Auditoria inicial de raster simulado com as funções reais de desenho: 4/4 adereços com pixels opacos, 0 pixels fora da elipse do tampo (tolerância geométrica de 2%), 0 pixels nos cinco retângulos reservados às miniaturas. [{"name":"screen","count":1000,"hits":0,"outside":0},{"name":"gmMug","count":108,"hits":0,"outside":0},{"name":"playerMug","count":108,"hits":0,"outside":0},{"name":"book","count":126,"hits":0,"outside":0}]. Módulos scene e lab copiados byte a byte para a nova versão; mobiliário compartilhado. 194 arquivos anteriores preservados integralmente, exceto índice e relatório anterior. Chromium pendente.

## Homologação concluída
Run 46820935499: sucesso (615 verificações, 480 poses). Pages 46820933044: sucesso. Usuário aprovou visualmente e autorizou M1.2.5.
