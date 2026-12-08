# Mesa & Monstros · Arte da aldeia — RP-0

Ambiente de arte apenas. Nenhuma mudança nas regras, rotinas de NPC, combate,
colisões da campanha ou salvamentos do jogo. A porta usada para a revisão é
`mapa/vis-10-7.html`; versões anteriores ficam como histórico.

- **Mapa:** armazém ARM-01B, quartel, campo de Helena e ferraria preservados.
  Segundo lote da vila: Casa de Cura de Elysia, Viveiro de Lídia, residências
  de Elian e Helena. Os renderizadores vêm da entrega Construções RP-0,
  lote 01, sobre a base `811125e`. O lote dos arredores inclui a casa de
  Toren e Maelis, a casa do jogador, as construções rurais de Bento e Marta,
  a cabana de Kael, a entrada da mina e a casa de Marina. Em **Testes**,
  use **Construções para inspeção** para visitar os 11 locais sem abrir
  outra página. Bento e Marta são acessíveis por esse menu porque a
  conexão normal às fazendas dos moradores não está ativa nesta versão.
- **Galeria da aldeia:** 15 propostas visuais do elenco do catálogo SM-3,
  com quatro direções e quadros de caminhada; galinha, lobo, cervo, javali e
  urso; 11 ícones iniciais de cultivo, materiais, criação e pesca.
  Maelis está identificada como personagem de uma etapa posterior.
  Não se instala nenhuma das propostas de NPC/fauna na simulação.
- **Critério de acabamento:** preservar legibilidade, escala, silhueta e
  acesso antes de acrescentar decoração. Ferramentas E2 e arte já aprovada
  não foram substituídas.

## Conferência local

Node 22.16.0; Playwright 1.51.1 / Chromium 134. Sem GitHub Actions.

- `node tests/construcoes-rp0.mjs`, `node tests/rurais-rp0.mjs`, `node tests/arredores-rp0.mjs` e `node tests/vis-10-7.mjs`
- `node tests/village-npc-presets.mjs`, `node tests/village-cast.mjs`
- `node tests/village-fauna.mjs`, `node tests/itens-rp0.mjs`
- Com Playwright disponível, `node tests/construcoes-rp0-browser.mjs`
  e `node tests/galeria-rp0-browser.mjs`.
- A galeria foi aberta no mapa em 1366×768, 740×360, 390×780 e 320×640.
  Os 31 desenhos apareceram, os quadros dos NPCs responderam aos controles
  e foi possível retornar ao mapa sem erros.
