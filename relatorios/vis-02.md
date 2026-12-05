# VIS-02 — Caminhos e terreno rural

Base 5adfbbde94c6c57fe04a59b9cccddd11c4f51f29. VIS-01.1 aprovada visualmente pelo usuário; Node aprovado, Chromium em curso na primeira consulta. Referência PNG original reconsultada.

- Nova página VIS-02; piso único de terra batida em toda a rede urbana, usando a paleta da praça aprovada. Bordas suavizadas por variação espacial determinística, sem meio-fio contínuo; gramado aparece irregularmente na transição, pequenos grãos e pedras desgastadas. Preserva grupos de pedras da praça e o canteiro VIS-01.1 por importação direta, sem editar o sprite.
- Quatro estações com paletas distintas. Renderização em pixels lógicos, agrupada por linhas na camada de chão, não por quadro. Sem alteração de mapa, células, rotas, 13 lotes, entradas, 91 células de eventos, construções, árvores ou mobiliário. Proibido pintar sobre água, edificações, árvores ou cultivo. Não altera regiões externas.
- Comparação com VIS-01.1 no controle VIS-02; modo praça próspera mantém o piso anterior. Nova página e arquivos independentes; jogo oficial intocado.
- Testes: limites, máscara protegida, cobertura central de todos os caminhos, igualdade da contagem de células, determinismo, estações, ausência de mutação, regressões cumulativas e Chromium em cinco resoluções. CI e inspeção visual pendentes.
- Próximo: VIS-03 — mobiliário e vegetação.
