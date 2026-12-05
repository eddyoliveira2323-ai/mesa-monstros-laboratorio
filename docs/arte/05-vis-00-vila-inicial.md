# VIS-00 — Guia visual da Aldeia do Carvalho inicial

## Decisão registrada
Usuário aprovou a imagem de referência rural com os 13 edifícios e autorizou avançar na linha VIS. A versão próspera MAP-03.3 permanece intacta, no commit `a84a8c3199ee3a1107fb0abd54abb09f71865c8e`. Node e Chromium aprovados na execução [47455594753](https://github.com/eddyoliveira2323-ai/mesa-monstros-laboratorio/actions/runs/47455594753). A aprovação anterior é artística e técnica, não autorização para integrar ao jogo oficial.

## Referência aprovada
- Imagem: `vis-00-referencia-vila-inicial.png` (cópia exata de `vila_rural_pixelada_com_rio_e_praças.png`).
- 1672 × 941 px; 3255664 bytes; SHA-256 `bec1968ecb46d05285c0658955d877620604573738e52f7ee98d504e3dcb86c1`.
- Original entregue nesta conversa, sem alteração dos pixels. O binário ainda não foi enviado ao repositório pelo conector; este registro identifica inequivocamente a referência.
- A imagem orienta materiais, riqueza, identidade funcional e atmosfera. Não é uma planta métrica, textura final nem especificação de colisão. Não copiar posições de placas, proporções inexatas ou alterações de geografia.
- Referência visual aprovada: carvalho grande sobre canteiro baixo, praça de terra com pedras esparsas, caminhos irregulares, taverna a oeste e mercado a leste; cinco imóveis ao norte (carpintaria, residência Elian, biblioteca, administração e armazém); viveiro e cura a sudoeste; ferraria, guarda e residências a sudeste. Madeira, reboco e pedra comum, telhados variados, decoração contida. Preservar o caráter acolhedor, sem representar pobreza extrema.

## Contrato geométrico
Fonte: `mapa/map-03-1d-1/urban.mjs`, `mapa/map-01-5-1/regions.mjs`, `mapa/map-00/model.mjs` e `mapa/map-01-5-1/model.mjs`. A planta de controle em `mapa/vis-00.html` usa as coordenadas copiadas do código, verificadas por teste de igualdade. Célula de 8 px; mundo 180×182; vila 136×88 (retângulo delimitador); núcleo 82×88. Não modificar lotes, posições das portas, redes de caminhos, regiões, reserva de 91 células de eventos ou carvalho histórico. Leste: futura ponte, não aberta no estado inicial. Oeste: fazenda do jogador. Norte: bosque e mina. Sul: praia e cais em região separada. Acesso rural direto continua fechado. Perspectiva ortográfica elevada e escala existentes. A arte pode ocupar menos área dentro do lote, mas eventual mudança de máscara física exige aprovação separada e teste de regressão. Não reposicionar árvores sem necessidade explícita e verificação de rotas.

| Lote | X,Y | L×P | Entrada |
|---|---|---|---|
| Carpintaria de Lia | 50,49 | 12×9 | 56,59 |
| Residência de Elian | 65,49 | 6×8 | 68,58 |
| Biblioteca de Elian | 73,49 | 10×8 | 78,58 |
| Casa Administrativa de Aldren | 93,48 | 13×10 | 99,59 |
| Armazém comunitário | 110,49 | 11×9 | 115,59 |
| Taverna e hospedaria de Cora e Augusto | 56,63 | 16×10 | 65,74 |
| Mercado de Nilo | 103,63 | 13×9 | 109,73 |
| Viveiro e horta de Lídia | 54,85 | 14×9 | 61,95 |
| Casa de Cura de Elysia | 68,96 | 13×9 | 74,106 |
| Posto da Guarda de Helena | 94,96 | 12×9 | 100,106 |
| Ferraria de Toren | 104,85 | 11×10 | 109,96 |
| Residência de Toren e Maelis | 117,85 | 8×8 | 121,94 |
| Residência de Helena | 113,97 | 8×9 | 117,107 |

## Direção de arte
- Prioridade: vila rural pequena, trabalhadora, funcional, visualmente acolhedora. Qualidade da pixel art mantida, riqueza representada menor.
- Paredes de madeira e reboco, fundações de pedra simples; sem monumentalidade, sem ornamentos dourados abundantes. Portas visíveis e ligadas às entradas, telhados proporcionais com paredes de sustentação contínuas.
- Praça: carvalho existente, borda baixa irregular, poço, bancos e mural. Terra batida, área de eventos livre. Retirada do jardim monumental, escadarias e mosaico somente na nova linha.
- Mercado e taverna: manter funções, cores e escala relativa; menor volume de mercadoria e adorno, materiais modestos.
- Viveiro: interpretar estufa de vidro da imagem como abrigo rural simples e horta, sujeito à aprovação visual. Armazém tipo galpão. Posto de guarda sem fortificação monumental.
- Iluminação pontual, vegetação lateral/posterior e flora espontânea. Manter árvores desenhadas, ciclos e espécies.
- A referência é guia, não promessa de reproduzir exatamente a arte gerada. Revisão visual a cada entrega, sem avançar automaticamente.

## Roteiro
| Etapa | Entrega | Critério |
|---|---|---|
| VIS-00 | Consolidação artística | Registro da referência, planta de controle e preservação MAP-03.3 |
| VIS-01 | Praça central | Carvalho preservado, terreno baixo e simples; sem mosaico, jardim monumental ou escadaria ornamental |
| VIS-02 | Caminhos e terreno | Terra batida e bordas naturais; mesma rede e máscara territorial |
| VIS-03 | Mobiliário e vegetação | Poço, bancos, mural, iluminação pontual; não ocultar fachadas |
| VIS-04 | Casa Administrativa | Casa comunitária de madeira, reboco e pedra básica; brasão discreto |
| VIS-05 | Taverna | Manter função, volume e entrada; reduzir adornos e sofisticação do toldo |
| VIS-06 | Mercado | Venda local com poucos produtos, banca pequena e telhado verde |
| VIS-07 | Biblioteca de Elian | Casa adaptada, leitura e símbolo de livro |
| VIS-08 | Carpintaria de Lia | Oficina rural, madeira e abrigo utilitário |
| VIS-09 | Ferraria de Toren | Forja, bigorna, chaminé e materiais de trabalho |
| VIS-10 | Posto da Guarda | Pequeno posto, sem fortaleza |
| VIS-11 | Viveiro de Lídia | Cultivo externo e abrigo simples; vidro sofisticado não obrigatório |
| VIS-12 | Casa de Cura | Casa acolhedora e jardim de ervas |
| VIS-13 | Armazém | Galpão rústico, portas e suprimentos |
| VIS-14 | Residências | Três casas independentes, com identidade e escala modestas |
| VIS-15 | Paisagismo | Integração final e vegetação espontânea, sem deslocar lotes |
| VIS-16 | Auditoria geral | Circulação, estações, proporções, desempenho e aprovação visual |

## Escopo e critérios de continuidade
VIS-00 exclusivamente documental: nenhuma alteração no renderizador, geometria, colisões, campanha, recursos MAP-03.3 ou repositório oficial. A nova linha terá páginas independentes VIS-01 em diante, sem substituir versões aprovadas. Para cada etapa: manter testes cumulativos, 13 entradas alcançáveis, quatro estações, resoluções desktop e móveis, comparador com versão anterior, commit rastreável e aprovação visual. A possível evolução futura da vila não constitui sistema implementado; critérios econômicos, narrativos e de desbloqueio ainda devem ser aprovados na conversa principal.

Próxima etapa autorizável: VIS-01 — praça central simples.
