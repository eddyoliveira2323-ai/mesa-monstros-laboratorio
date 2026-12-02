# M1.2.3 — Narração, diálogos e escolhas da Mestra
Base 7e84919d356a7aba50fd5f85906b8ac98c6a25dd. M1.2.2.1 homologada no run 46801577072 (305 verificações, 480 poses em cinco resoluções; M1 55, M1.1 110, M1.2 130, 480 casos de HUD e 6 limites); publicação 46801574510. M1.2.2 também passou, corrigindo largura da interface na candidata posterior à M1.2.1.
## Entrega
Botão Conversar com a Mestra na arena, painel narrativo independente com retrato modular, texto, opções, continuar, voltar, reiniciar, fechar/retomar e finalizar. À direita em desktop, na parte inferior em retrato, lateral compacta em paisagem. Diálogo modal nativo com Escape, foco e rolagem interna; não redimensiona cena. Calendário, HUD, controles, mundo e módulos M1.2.2.1 reutilizados integralmente. Retrato acompanha raça/corpo de teste da Mestra.
## Dados demonstrativos
Grafo de 8 nós: abertura, três motivações (vida anterior, oportunidades, aposta), chegada, dois interesses iniciais (fazenda/vila), encerramento. Seis caminhos completos, cinco etapas por caminho. Não define origem definitiva, compra, herança, aposta ganha/perdida, missões ou criação da ficha. Nenhuma ação altera recursos, objetivos, cenário, relógio, história oficial ou salvamentos. Não implementa pausa de relógio real, pois relógio do laboratório é estático. Estado temporário, fechamento conserva progresso até recarregar; reiniciar volta ao início. Textos provisórios para testar UI. Gestos da Mestra e arte definitiva serão desenvolvidos em etapas posteriores.
## Validação
Teste nativo do grafo, estados imutáveis, retorno e entradas inválidas; navegador cumulativo em 5 resoluções, 6 caminhos por resolução, reinício, pausa/retomada, Escape, foco, proporção da cena, limites do diálogo e invariância dos indicadores. CI pendente. Nenhum código oficial, AMSI ou imagem gerada.

Auditoria inicial em V8: 6/6 caminhos, 18 transições percorridas, 8 nós; 43/43 verificações adicionais em DOM simulado (retrato substituído por stub, não equivale ao Chromium). 179 arquivos anteriores preservados byte a byte, salvo índice e relatório da M1.2.2.1. CI pendente.

## Homologação concluída
Run 46803515930: sucesso, 595 verificações Chromium e 480 poses em cinco resoluções; 6 caminhos, 18 transições, 4 entradas inválidas rejeitadas. Pages 46803514669: sucesso.
