# 04 — Registro de decisões, riscos e retomada
## Checkpoint 02/12/2026
- D: usuário aprovou composição individual, mesa/objetos, painel lateral, calendário em destaque, linguagem modular; cenário da vila ficou provisório. C2.6, E2 e v1.0 homologados; M1.2.5.1 tecnicamente homologada, sem confirmação estética específica após publicação.
- D: handoff principal III recebido; oito arquivos narrativos integralmente lidos, HEAD 96ce106570ed8479eff7f9c2d5fe205c2305ca2e sem atualização posterior. Dez arquivos SACE recuperados e consultados em aspectos artísticos, HEAD b16a00e19a3a864976153eed3e4aed94459fb522. Consultar revisões futuras antes de produzir.
- E: M1.2.5.1 run 46905623350: 710 verificações e 480 poses, mais regressões M1 (55), M1.1 (110), M1.2 (130), HUD 480 casos/6 limites, diálogo 6 caminhos/18 transições/4 rejeições. Pages 46905621237 sucesso. Código base f4a1869d52b6f6d14bf246d7a3f7ed618aa5efa6.
- A: óculos claros ausentes, perfil Mestra de combate antigo, Toren/Lia fixtures de raças divergentes; não substituir em versões históricas. Arte de retratos, catálogo de NPCs, roupa e expressões finais, mapa, circulação, interior, crescimento e rotinas em aberto.
- A: não há validação de geografia final, velocidade real, desempenho em aparelhos físicos nem integração de animações com SACE. Fonte do SACE atual diferencia D/P/E/A; manter física e lógica independentes.
- P: MAP-00 proposto como próximo pacote; definição de nome/ordem e métricas experimentais é proposta da frente artística, não autorização narrativa. M1.2.5.2 pequena adequação de identidade separada. Aguardar autorização de produção.
## Adendo de geografia costeira — 02/12/2026
- D: aldeia próxima da praia no continente; cais principal na praia ao sul; mar com pesca afastada da costa e masmorras marítimas futuras. Expansões a leste e ponte aproximadamente alinhada com a praça. Registro artístico do esclarecimento direto do usuário.
- P: rio norte–sul a leste com foz no litoral, acesso costeiro separado da ponte, casa de Marina próxima à praia, corredor ribeirinho com moinho futuro. Forma e posições não homologadas.
- A: harmonizar com a Conversa principal III (04-geografia-expansao.md e referências à localização de Marina); nenhuma edição no repositório oficial. Cabeças consultadas nesta rodada: narrativa 96ce106570ed8479eff7f9c2d5fe205c2305ca2e, SACE b16a00e19a3a864976153eed3e4aed94459fb522.
- MAP-00 deve incorporar a nova distribuição e provar acessibilidade do cais antes da ponte e bloqueio da expansão leste até sua abertura. Nesta rodada apenas revisão documental, sem implementação do mapa ou mar.
## Regras de manutenção
1. Ler HEAD atual dos três repositórios/branches antes de cada conjunto relevante. Registrar SHA fixo e link móvel, arquivo alterado, motivo, teste real vs simulado, CI e aprovação visual separadamente.
2. Preservar arquivos versionados e histórico; novos protótipos em versões próprias, atualizar índice e relatório. Usar commit incremental com verificação de HEAD; não sobrescrever trabalho paralelo.
3. Em caso de divergência narrativa/territorial/mecânica, registrar proposta aqui e encaminhar à Conversa principal III, aguardar aprovação; não mudar caderno canônico por conta própria.
4. Não alterar main oficial, AMSI, salvamentos, regras, fórmulas SACE, publicação oficial nem integração sem autorização específica. Laboratório isolado, dados simulados, compatibilidade desktop/mobile. Nenhuma atividade em segundo plano prometida.
5. Ao fechar etapa, atualizar README deste caderno, inventário, arquivo temático e registro, com links/commits/limitações/próximo passo. Se falha CI, registrar diagnóstico e correção em nova versão; não declarar sucesso pendente.
## Retomada em nova conversa
"Sou a frente artística de Mesa & Monstros. Leia integralmente docs/arte do repositório mesa-monstros-laboratorio, confira HEAD, consulte caderno narrativo e SACE atualizados pelos links do README. Abra o último relatório e Actions. Preserve todas as versões aprovadas, não reinicie nem integre ao oficial. Continue apenas o pacote autorizado pelo usuário, registrando D/P/A/E, evidências, pendências e próximo passo. Prototipar por código; não gerar imagens avulsas. Próximo pacote proposto no checkpoint: MAP-00, planta navegável, aguarda aprovação."

## MAP-00 — autorização e execução
Usuário autorizou MAP-00 e adicionou braço/lago da fazenda, rio do bosque, ponte improvisada reformável e possibilidade de lago junto à mina. Diretrizes costeiras preservadas. Protótipo [MAP-00](../../mapa/map-00.html) e [relatório](../../relatorios/map-00.md); 112 casos de rota, 8.296 células verificadas em V8, CI e avaliação visual pendentes. Próximo: testar circulação e proporções antes de MAP-01. Comunicar adendo à principal III; não alterar oficial. Óculos Mestra e C3.1 permanecem independentes.

MAP-00 homologado em 46976610724; 65 verificações Chromium. Usuário prefere perspectiva da fazenda oficial em vez de planta vista diretamente de cima. Próxima proposta MAP-00.1 (ver território e roteiro); preservar modelo, mapa geral e geografia. Sem alteração de código nesta revisão.

## MAP-00.1 — execução
Usuário autorizou iniciar perspectiva próxima e regiões segmentadas. MAP-00.1 implementada, CI e aprovação visual pendentes. [Relatório](../../relatorios/map-00-1.md). Próximo MAP-00.2, transições experimentais fazenda/aldeia/bosque; preservar modelo/arte anteriores, sem integração oficial. Cabeças verificadas: narrativa 96ce106570ed8479eff7f9c2d5fe205c2305ca2e, SACE b16a00e19a3a864976153eed3e4aed94459fb522, main oficial 42b01986473a83e51bd61fc83c62bf73ab95fcfc.


## MAP-00.1.1 — aproximação experimental (02/12/2026)
D: usuário não aprovou a MAP-00.1 visualmente e solicitou câmera mais próxima, em referência à exploração de Stardew Valley. P: protótipo separado com cinco zooms 1,875×/2,5×/3,75×/5×/6,25×; padrão 5× para avaliação, não definitivo. Botão rápido e painel de testes sincronizados; mapa geral independente. Reutiliza integralmente modelo, renderizador, controles e assets anteriores, sem alteração física de escala, velocidade, colisões ou geografia. E: MAP-00.1 anterior homologada no [run 46990468199](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/46990468199). A: MAP-00.1.1 CI, Pages, avaliação visual e legibilidade em celular pendentes. [Laboratório](../../mapa/map-00-1-1.html) · [relatório](../../relatorios/map-00-1-1.md). MAP-00.2 permanece em espera até decisão estética. Main oficial intacta (42b01986473a83e51bd61fc83c62bf73ab95fcfc).


## MAP-00.2 — transições regionais
D: usuário aprovou visualmente MAP-00.1.1 no computador; mobile será refinado posteriormente. CI anterior [46991966854](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/46991966854) sucesso. D: autorizou avançar. P/E: [MAP-00.2](../../mapa/map-00-2.html) três regiões independentes, portais recíprocos, limites colidíveis, halo hídrico, raster ativo; litoral e expansão permanecem setores provisórios da aldeia. Mantém zoom padrão 5× da versão aprovada no desktop; sem confirmar qual perfil foi usado na sessão. V8 (execução do corpo do teste com assertions equivalentes; não Node/Chromium): {"tiles":108000,"portals":16,"views":400,"routes":20,"blocked":12,"halos":4888}. A: CI, Pages, aprovação visual de MAP-00.2 e adequação mobile. [Relatório](../../relatorios/map-00-2.md). Próximo MAP-01 após avaliação. Oficial, narrativa e SACE sem alterações.


## MAP-00.2.1 — correção geral de bordas
D: usuário solicitou eliminar vazio escuro nas transições em todos os quadros. E/P: [laboratório](../../mapa/map-00-2-1.html) e [relatório](../../relatorios/map-00-2-1.md); câmera contida em terreno válido, quatro saídas antecipadas, chegada mais interna, zoom mínimo adaptativo quando necessário. V8 com assertions equivalentes (não Node/Chromium): {"tiles":108000,"portals":16,"views":400,"routes":20,"blocked":12,"halos":4888,"coverage":689150,"early":16,"stationary":16,"autoSafe":16}. MAP-00.2 CI anterior aprovado; CI/Pages da correção e avaliação estética pendentes. Preservar versões anteriores, oficial e prioridade desktop. Próximo MAP-01 após validação.


## MAP-01 — ambientes naturais
D: MAP-00.2.1 aprovada visualmente; CI [47002417275](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/47002417275) sucesso; avanço autorizado. P/E: [laboratório MAP-01](../../mapa/map-01.html) e [relatório](../../relatorios/map-01.md); novo chão 2×, paletas por ambiente, bordas orgânicas, água animada visível, vegetação decorativa e árvores comuns variadas. Sem alteração em regiões, geometria, colisões, câmera, jogo oficial ou regras; carvalho e prédios reservados para etapas posteriores. V8 com assertions equivalentes e contexto Canvas simulado (não raster real): {"cells":108000,"frames":324,"waterTiles":68514,"draws":574464,"deterministic":12,"treeCount":488}. A: CI, Pages, aprovação visual, custo real e mobile. Próximo MAP-02 após aprovação. 


## MAP-01.1 — chão antes dos volumes
D: usuário observou lacunas na composição com árvores/casas e aprovou isolar chão antes dos elementos altos. MAP-01 CI [47005638798](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/47005638798) sucesso, sem aprovação estética global. P/E: [MAP-01.1](../../mapa/map-01-1.html), [relatório](../../relatorios/map-01-1.md). Chão independente, volumes e decoração baixa opcionais, inspeção livre reversível sobre footprints ocultos; colisões originais restauráveis com reposicionamento seguro. V8, assertions equivalentes e contexto Canvas simulado: {"cells":108000,"hidden":8960,"passes":48,"relocations":132,"draws":1994348,"portals":32,"views":480}. A: CI, Pages e avaliação visual. MAP-01.2 reintegração gradual após aprovação do chão, MAP-02/03 depois. Oficial preservado.


## MAP-01.2 — gramado e trilhas
D: usuário priorizou melhoria do gramado e trilha após isolamento do chão; autorizou avanço. MAP-01.1 CI [47010087172](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/47010087172) sucesso. P/E: [MAP-01.2](../../mapa/map-01-2.html), [relatório](../../relatorios/map-01-2.md): variações suaves, transição orgânica de terra/grama, quatro modos de inspeção, paletas regionais misturadas, terreno e colisões preservados. V8, assertions equivalentes e Canvas simulado: {"cells":108000,"samples":21702,"edges":1124,"passes":12,"draws":956412,"portals":16,"oldMatches":12}. A: CI, Pages, aprovação visual e custo real de cache. Volumes seguem ocultos; próxima reintegração só após aprovação de gramado/trilhas. Oficial intacto.


## MAP-01.3 — cinco regiões independentes
D: usuário aprovou separar praia e propriedade do jogador das propriedades dos NPCs. P/E: [MAP-01.3](../../mapa/map-01-3.html), [relatório](../../relatorios/map-01-3.md). Fazenda do jogador, aldeia, bosque, propriedades de Bento/Marta e praia/cais. Portais sudoeste e sul via aldeia. Viveiro Lídia e casa Marina continuam aldeia (proposta); nenhuma célula ou lote movido. Câmera contida, gramado MAP-01.2 mantido. V8 com assertions equivalentes (não navegador): {"cells":108000,"footprints":8340,"portals":64,"routes":80,"views":268500,"seams":3312,"safeChecks":16}. A: CI, Pages, avaliação visual e dimensão definitiva do litoral/rural. Oficial preservado. Próximo: chão/margens, vegetação e volumes depois.


## MAP-01.4 — rios e lagos
D: cinco regiões MAP-01.3 aprovadas provisoriamente pelo usuário; [CI 47019930096](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/47019930096) sucesso; refinamento hidrográfico autorizado. P/E: [MAP-01.4](../../mapa/map-01-4.html), [relatório](../../relatorios/map-01-4.md). Seis bandas de profundidade visual, margens úmidas, reflexos diferenciados em rios/lagos, amostragem global, modo comparação. Sem alteração em células lógicas, colisões, pontes ou mar/areia. V8, assertions equivalentes e Canvas simulado: {"cells":108000,"river":7678,"depths":23034,"seams":68,"draws":408143,"frames":180,"portals":32,"oldMatches":20}. A: CI, Pages, aprovação visual e desempenho. Próximo praia/litoral MAP-01.5 após validação; volumes ocultos. Oficial intacto.
