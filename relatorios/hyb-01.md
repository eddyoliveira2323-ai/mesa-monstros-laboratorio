# HYB-01 — Piloto artístico e técnico da ferraria

Base 7bb81bef4f3d6ef67e820d58b90406f74f5414af, VIS-09.1 aprovada tecnicamente em Node/Chromium (47524493758), avaliação estética ainda não homologada. Experimento separado da sequência VIS; não substitui o jogo oficial.

## Hipótese e metodologia
PNG é formato de armazenamento, não garantia de melhor desenho. Controlar arte, posição, zoom e estação antes de comparar. A: renderer original (já possui cache em Canvas). B: PNG transparente estático com pixels da mesma arte. C: base e frente PNG, fogo procedural em quatro fases, fumaça discreta, sombra de contato no chão antes dos atores. A/B e C com efeitos desligados têm a mesma composição do sprite (sombra de contato é exclusiva de C no mapa). Nenhuma imagem externa ou geração artística independente foi utilizada; o ganho de autoria deverá ser testado em HYB-02.

## Contrato de asset
Atlas indexado 528×384, 12.884 bytes, 67 entradas de paleta, índice transparente. Célula 176×192 a 2×; 3 colunas (completo, base, frente), 2 linhas (primavera/verão/outono idênticos, inverno próprio). Dimensões lógicas 88×96, top -16, base 80, porta 44. Lote (104,85), 11×10, acesso (109,96). Ordem: chão, sombra, ordenação existente por base, base PNG, fogo, frente PNG, fumaça. Não muda colisão; fallback programático em erro de carregamento; sem suavização. O atlas é um PNG real binário. Não implica redução de custo em runtime: medir.

## Etapas e aprovação
HYB-01: comprovar transporte de PNG e integração, comparar A/B/C na mesma câmera, inverno e resolução móvel. Verificar transparência, oclusão, falha segura, saída de efeitos, equivalência de pixels e tamanho. HYB-02: novo desenho autoral em PNG, mesmas proporções, pixel scale e direção de luz; comparação estética cega com HYB-01. HYB-03: medir p95 JS, FPS, tempo de decode e custo de memória em cinco resoluções; repetir cenários e registrar mediana. Meta provisória: sem regressão >10% em p95 mediano nem erro de carga; qualidade visual aprovada pelo usuário. O atlas decodificado RGBA ocupa aproximadamente 0,77 MiB, não incluindo buffers do navegador. HYB-04: validar generalização em outra oficina e em objeto pequeno; só então aprovar expansão para construções, mobiliário, pontes, cais e marcos. Não converter terreno, vegetação ou personagens em massa.
## Verificação
Simulação independente: recomposição exata dos 33.792 pixels por estação; 9.303 pixels transparentes na primavera e 9.271 no inverno. Testes Node decodificam PNG real, comparam A/B/C fase zero e verificam animação/fallback. Chromium testa comparadores e equivalência em canvas nativo, com evidências em cinco resoluções. CI/publicação ainda pendentes. A revisão estética do cenário e benchmark de dispositivo real são pendentes.


## HYB-01 — Correção de inicialização (v2)
A versão inicial falhou em Node e Chromium: importação duplicada de `phaseAt` (árvores e forja). A função da forja passa a se chamar `smithyPhaseAt`, sem alterar a função de árvores. Entrypoint e módulo híbrido usam `?v=2` para invalidar cache. Teste de navegador observa também falhas HTTP de PNG. Sintaxe e nomes de imports verificados antes do commit; execução completa de Node e Chromium depende do novo CI. Sem alterações de arte, geometria ou jogo oficial.
