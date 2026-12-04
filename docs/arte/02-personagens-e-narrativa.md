# 02 — Personagens e apresentação narrativa
Fonte de verdade de identidade e narrativa: documentos 01–03 do caderno narrativo, snapshot 96ce106570ed8479eff7f9c2d5fe205c2305ca2e. D/P/A conforme fonte. Aparências etárias são referências de adulto, não idades cronológicas obrigatórias.
## Mestra
D: jovem adulta elfa, cabelo curto loiro, óculos de armação clara, narradora externa à aldeia. Carismática, curiosa e bem-humorada como direção de personalidade. M1.2.5.1 já usa elf/female/short/hairColor=2; roupa roxa, pele e proporções mantidas como base de teste. Não há óculos configurados no perfil atual; v1.0 já oferece accessory='glasses', mas desenho claro deve ser avaliado em escala pequena, sem alterar outros personagens. M1.2.5.2 proposta: óculos claros, perfil comum para mesa/retrato e futura representação em combate; manter histórico. Não afirmar que versão de combate já reflete essa aparência. P: neutra, sorriso, pensativa, surpresa, preocupação, travessa, séria, risada; gesto com livro, dados e miniaturas. Nome próprio, roupa definitiva e expressão específica pendentes.
## Moradores
| Nome | Raça | Referência etária P | Ocupação/local | Direção visual/narrativa de referência (não sprite definitivo) |
|---|---|---:|---|---|
| Dona Cora | Humana | 55 | Estalajadeira/taverna | Acolhedora, observadora, culinária; pão, balcão, Receitas de uma Vida. |
| Augusto | Humano | 58 | Taverneiro | Barba grisalha, histórias/música, canecas; Última Grande Viagem. |
| Lídia | Elfa | 27 | Horticultora/viveiro | Gentil, paciente; muda, flores, Jardim das Quatro Estações. |
| Marina | Humana | 24 | Pescadora/cais | Independente, brincalhona; vara, água, Além das Águas Conhecidas. |
| Toren | Anão | 35 | Ferreiro | Reservado, disciplinado; martelo, bigorna, brasas, Forja do Impossível. |
| Maelis | Elfa | 32 | Encantadora | Curiosa, estudiosa; livros, cristais e frascos; ausente inicialmente, retorno posterior. |
| Lia | Anã | 25 | Carpinteira | Enérgica, criativa; tábuas, plantas, medidas, Ponte do Carvalho. |
| Bento | Humano | 42 | Criador de aves | Bem-humorado, trabalhador; galinhas, balde, Ave Lendária. |
| Marta | Anã | 38 | Criadora de animais | Prática, exigente e cuidadora; celeiro, pastagens. |
| Aldren | Humano | 52 | Líder/administração | Responsável, diplomático; documentos, praça, expansão. |
| Nilo | Anão | 29 | Mercador | Persuasivo, curioso; mercadorias, moedas, rotas. |
| Helena | Humana | 26 | Guarda | Corajosa, determinada; patrulha, equipamento. |
| Kael | Elfo | 28 | Caçador | Reservado, atento; rastros, arco, floresta; adaptação de espécies sem conhecer algoritmo. |
| Elian | Humano | 30 | Bibliotecário | Estudioso, distraído; pergaminhos, livros, mapas. |
| Elysia | Elfa | 40 | Curandeira | Serena, firme; ervas, frascos, Casa de Cura. |
D: 15 principais, 14 presentes inicialmente. Cora/Augusto casados e compartilham taverna/hospedaria; Toren/Maelis casados e casa/ferraria/futura oficina. Não colocar Maelis em rotinas iniciais. Demais pares potenciais P, não consolidar romance, aparência etária, gostos, aniversários ou ficha numérica. Elenco de laboratório Bran/Nara/Ivo e o protagonista nomeado Toren em testes anteriores são fixtures, não catálogo oficial de moradores. Lia teste é elfa, Toren teste humano; precisam adaptação para anã/anão em perfis novos de NPC, preservando os personagens históricos. Não converter automaticamente contratados de teste em companheiros oficiais.
## Camadas de apresentação
- Exploração: sprite de mundo 32×40, movimento, ferramenta, profundidade e oclusão; NPCs com agenda, destino e atividade, sem presença constante da Mestra. Agenda real é lógica externa; visual lê snapshots e anima apenas visíveis.
- Diálogo: apresentação inicial pela Mestra e depois NPC conduz; retrato detalhado modular, expressões, fundo contextual, texto, escolhas úteis, retorno ao local. Conversas seguintes diretas; fala breve em interações simples. Estado de apresentação/afinidade/ficha revelada vem da autoridade lógica; não duplicar flags ou mostrar segredos. Relógio pausa no jogo durante diálogos (laboratório ainda estático).
- Mesa: criação da ficha, cenas relevantes, combate; manter distinção entre atores sentados e miniaturas. Ficha futura precisa separar ocupação anterior, motivação, aquisição da fazenda; origens diversas, compra referência e não herança obrigatória; 448 combinações brutas apenas P. Grafo M1.2.3 não define campanha real.
P: catálogo comum de identidade com variantes sprite/mesa/retrato, poses por ação e expressão por estado, roupa/equipamento separados; começar por poucos NPCs de locais contrastantes após planta e interiores. Não desenhar 15 retratos finais antes de validar a gramática visual e escala. Casa de Cura com Elysia perto da praça/guarda; derrotas e resgate dependem de regras ainda abertas, não confundir exaustão com inconsciência em combate.


## MAP-01.9F — integração das dez espécies
D: usuário autorizou MAP-01.9F. Base 907b1b62dd89187abcaf629319fe2d7c9fe94bc1. E: CI E 47233030840 cancelado na instalação Chromium, testes Node aprovados; reexecução solicitada do job 144704806251. P/E: nova versão independente reutiliza diretamente desenho e regras de MAP-01.9E; inicialização na fazenda em modo natural, distribuição determinística em células de gramado com proteção de caminhos/lotes/praça/POIs, bosque preservado com salgueiros perto de água, fazenda e rural com cinco frutíferas, aldeia com ornamentais; praia sem árvores sobre areia (sem novos espaços de gramado nesta fase). Seletor individual continua ensaio com substituição visual, galeria procedural das dez espécies em escala comum com personagem, controles de estação/estágio/fruto/pose/variante. Telemetria de janela de quadros (FPS, p95 de atualização/renderização JS, não GPU), tempo da galeria e evidências Chromium em cinco resoluções. Calendário de frutos experimental, sem economia/persistência; sem alteração de artes aprovadas, versões antigas ou repositório oficial. A: CI, publicação, comparação estética e aprovação final de F ainda pendentes; não avançar MAP-02 até aprovação. [Laboratório](../../mapa/map-01-9f.html) · [relatório](../../relatorios/map-01-9f.md).
