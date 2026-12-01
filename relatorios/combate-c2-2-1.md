# C2.2.1 — correção do desaparecimento das miniaturas e do enquadramento
Base: be4a0252e41711f224078e33e9395a9e2632f16b. Capturas do usuário: nomes e seletores presentes, oito figuras ausentes; HUD abaixo da área visível em desktop. O teste anterior aprovou existência de DOM e posicionamento dos controles, mas não verificou dimensões positivas e conteúdo de cada canvas. A causa exata específica do navegador do usuário não foi reproduzida localmente; a revisão elimina a dependência de cqh e o encolhimento flexível das figuras.
## Alterações
- Dimensionamento explícito em pixels das figuras/canvas a partir da área real de combate; tamanho recalculado com ResizeObserver e resize; bases permanecem independentes. Elimina container-type:size e unidades cqh na cadeia de dimensionamento.
- Desktop a partir de 901×650: altura limitada ao viewport; grid reserva espaço real para HUD, cabeçalho e rodapé antes de dimensionar o mapa. Em telas pequenas mantém rolagem vertical permitida.
- Mestra e jogador permanecem dentro do mapa, miniaturas e inimigos mantêm poses/arte e formação C2.2; nenhuma mecânica nova. C2.2 preservada para comparação.
- Nova suíte Chromium: dimensões efetivas de cada uma das oito figuras, pixels não transparentes, visibilidade, dimensões dos suportes e HUD integralmente dentro do viewport desktop, além dos testes anteriores. Cinco viewports. Resultado sujeito à execução comprovada.
Nenhuma imagem gerada. Nenhuma alteração no jogo oficial.

Auditoria inicial: 28/28 verificações simuladas de inicialização, dimensões explícitas das oito figuras e canvas em cinco áreas de batalha, controles e cancelamento. 83 arquivos anteriores preservados, exceto o índice. Não substitui o teste visual em Chromium.
