# Ferraria de Toren — enquadramento da fumaça
     
O [Muse identificou](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/pull/3#issuecomment-7502863445) que o corte do renderizador ocorria antes do desenho da fumaça. O commit `eaa8004` aumenta a tolerância vertical do desenho de todas as camadas. Essa alteração foi testada separadamente, mas não foi incorporada à prévia unificada.

## Teste comparativo no Chromium 134

Na visita externa da edição VIS-10.7, com o estilo T e a fornalha acesa, o ajuste do corte fez o contador de retângulos voltar a crescer com 740×320 e 740×340. Porém, os retângulos de fumaça ainda eram desenhados fora do canvas. O teste reproduziu o problema com o próprio botão da ferraria, sem depender do tempo limite do CI.

A prévia unificada agora enquadra a chaminé, a fumaça e o ponto original de chegada. O enquadramento se ajusta ao espaço de desenho ao visitar a ferraria e termina ao caminhar ou escolher um zoom manual. O teste mede a interseção dos retângulos de fumaça com a área visível do canvas; com a fornalha apagada, o contador volta a zero. Não foram alterados o renderizador comum, a posição da forja, a navegação, a arte ou os salvamentos.
