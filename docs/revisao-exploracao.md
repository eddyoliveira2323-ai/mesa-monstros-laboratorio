# Revisão 1 da exploração no laboratório

VIS-10.7 usa aproximação manual exata: os botões −/+ não ficam limitados pela
largura ou altura da região. Ao mexer no zoom, o jogador volta à exploração
e deixa o enquadramento automático. Regiões pequenas podem ter uma moldura
escura no zoom distante. A caminhada avança quatro poses de acordo com a
distância realmente andada, não só o tempo. A passada do aventureiro foi
ampliada no mapa, sem alterar as poses da galeria.

No traçado alternativo, a estrada de Marta segue até a saída sul existente,
por terra, sem transferir o personagem dezenas de células para a praia. Há
336 células liberadas na fazenda do jogador e 236 somadas nas áreas de Bento
e Marta, medição da configuração padrão, sem ampliar as bordas do mapa nem
mudar as casas, o quartel ou o sistema de cultivo. A queda d'água é visual:
reposicionada no leito e apoiada num barranco mais largo.

Verificado no navegador: zoom na vila, fazenda, região rural, praia e após
inspeção; botões em 320×640 e 740×360; quatro quadros distintos durante um
trajeto; ida e volta entre Marta e praia; fumaça da ferraria em 740×360.
Testes nativos cobrem as cinco regiões, áreas desobstruídas e a rota costeira.
O ganho de espaço ainda não é uma revisão das dimensões totais das fazendas
nem uma aprovação da geografia ou direção de arte. Sem GitHub Actions ou
alterações no jogo oficial.
