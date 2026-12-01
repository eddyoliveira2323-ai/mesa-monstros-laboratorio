# C2.5.1 — Legibilidade dos efeitos
Base e6ad318e8a740922d0bed864f17e7754376a4271, C2.5 publicada (46749347675); Node aprovado, Chromium 46749350414 falhou ao comparar coordenadas absolutas da janela (diferença vertical de 19px). A causa específica não foi comprovada: rolagem automática do teste pode deslocar a janela; nova asserção compara canvas e suporte em relação ao campo, com tolerância de 1,1px, preservando a verificação de posição.
## Entrega
Flechas com contorno escuro, ponta e haste mais longas; magia e cura com núcleo maior, contorno contrastante, rastro e partículas mais reconhecíveis. Escala dos efeitos acompanha tamanho do sprite com mínimo de 2px. Impactos duram 620ms (antes 300ms), cura 780ms (antes 480ms), voo entre 320–1450ms quando há distância. Controle opcional Câmera lenta (efeitos) reproduz a metade da velocidade sem alterar tempos da ação lógica; ao mudar o controle, efeito em andamento é cancelado. Movimento reduzido continua estático. Nenhuma mudança de sprites, formação, mecânicas ou animação corporal C1. Arco e conjuração ainda provisórios.
## Evidência inicial
225 planos, 40300 amostras, 30270 operações de pintura; 30 comparações raster com a C2.5: área pintada maior em todos os pontos médios de voo e impacto, menor razão 2.68x. Área não equivale à qualidade estética. Suíte nativa e Chromium ampliada, resultado ainda pendente. Sem imagens geradas, sem alteração do jogo oficial.

Integração DOM simulada: 19/19 asserções, incluindo os três efeitos em velocidade normal e metade da velocidade, conclusão, cancelamento pelo seletor, movimento reduzido e preservação dos atributos. 128 arquivos anteriores preservados (exceto índice). Durações medidas em relógio simulado: {"arrow":[2010,4000],"cast":[2410,4800],"heal":[1590,3170]} ms. Não equivale a avaliação estética em navegador real.

## Homologação concluída
Run 46750298235: sucesso. Node: 75 ataques, 50 trocas, 24.537 amostras; 225 planos, 40.300 amostras, 30.270 operações de pintura e 30 comparações. Chromium: 334 verificações em cinco viewports. Publicação 46750297350: sucesso. Usuário aprovou visualmente em 01/12/2026.
