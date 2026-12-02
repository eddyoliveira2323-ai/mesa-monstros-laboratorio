# M1.1 — Cenário dinâmico da campanha
Base 05121b79f039d3cb8b9c9b8bc184e4cd83c03fcd; M1 aprovada visualmente e Chromium 46756774160 com sucesso, publicação 46756770784. Cena da mesa não é um local fixo: o mundo muda independentemente do grupo. Quatro regiões demonstrativas (vila, bosque, masmorra, montanhas nevadas), quatro horários, quatro estações e quatro climas. Masmorra preserva interior independente das condições externas; controles temporariamente desativados, escolhas retidas. Montanhas mantêm neve; inverno e neve modificam paisagens exteriores. Paletas, elementos procedimentais e condições são propostas visuais, não regras climáticas da campanha.
## Arquitetura
Canvas de mundo cacheado (redesenhado somente ao mudar seleção), canvas transparente de mesa/cadeiras/personagens e composição final; interface separada. M1 recebe somente argumento opcional background=floor em drawScene, sem alteração do resultado padrão; M1.1 usa callback vazio para obter foreground transparente. Nenhuma duplicação da arte dos personagens/mesa. Sem geração de imagens, sem persistência, sem alteração oficial. Sem precipitação animada nesta fase; clima e horário manuais, sem relógio real.
## Testes
Reexecutar M1 e M1.1 em cinco viewports; 256 combinações por viewport, fundo totalmente opaco e foreground invariável; seleção, controles interiores, restauração de estado, poses originais e ausência de erros. Resultados Chromium pendentes.

Auditoria em raster simulado: 256/256 combinações ambientais, 121 fundos distintos (por região: {"village":52,"forest":52,"dungeon":1,"mountains":16}), todos opacos; primeiro plano invariável em todas as combinações (24630 pixels opacos). 24/24 composições M1 padrão comparadas pixel a pixel sem diferenças. 145 arquivos anteriores preservados integralmente, exceto índice, relatório M1 e adição retrocompatível do callback de fundo. Testes Chromium pendentes.

## Homologação
Runs 46771079563 e 46771079560: sucesso. Publicação 46771079532: sucesso. Próxima etapa M1.2 autorizada pelo usuário, com separação dos participantes e personagens contratados.
