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
