# VIS-09.2C — sistema modular de telhados
Base aprovada: VIS-09.2B, 67ce1086a8fab92ecb34404b567f614102e46ec8. Lote 11×10, entrada x44, chaminé/fornalha x76, depósito e fachada preservados.
- roofs.mjs: três modelos ortográficos (gable, hip, shed), parâmetros de implantação, profundidade e altura projetadas, beiral, tamanho da telha e material (ardósia, cerâmica, madeira). As faces compartilham vértices e cada subpixel tem um único proprietário; planos traseiros ocultos não são desenhados.
- D (padrão): loja com quatro águas; E: loja de duas águas. Ambos usam coberturas de uma água na lenha e oficina. C mantém a versão anterior. Mesmas extremidades de cobertura: topo principal -7, depósito 40, oficina 14; chaminé atravessa oficina com rufo, permanece x76. Cache Canvas 2× por estação e modo.
- A perspectiva é ortográfica estilizada, não uma simulação arquitetônica 3D. A opção de duas águas é uma comparação, não substituição automática do modelo aprovado. Nenhum novo PNG e nenhuma alteração nos lotes ou nas colisões.
- Testes de geometria, determinismo, materiais/estações, limites, navegação e Chromium em cinco resoluções. Homologação visual pendente.
