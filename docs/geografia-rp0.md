# Aldeia do Carvalho: planta explorável (candidata a revisão)

Entrada no mesmo laboratório: **Testes → Novo traçado da vila → Abrir planta
explorável · em revisão**. A planta não substitui o mapa artístico. Ela
permite testar circulação e escala antes de transportar a arte para o novo
traçado. Não muda a campanha, as construções já publicadas nem os saves.

## Proporções para testar

| Área | Dimensões propostas | Reserva contínua livre |
| --- | --- | ---: |
| Fazenda do jogador | 64×48 | 39×17 (663 células) |
| Fazenda de Bento | 48×36 | 42×11 (462 células) |
| Fazenda de Marta | 54×40 | 48×15 (720 células) |

A casa é o único edifício na fazenda do jogador; a nascente, o lago e os
caminhos ficam fora da área reservada. Bento fica ao sul da fazenda do
jogador e Marta fica no desvio do cruzamento, antes da chegada à fazenda
pela estrada oeste. A extensão norte do cruzamento é um ramal fechado,
sem destino definido. O bloco do quartel é só uma referência de implantação:
o quartel e a arte do mapa integrado anterior não foram movidos.

## Validação

Nove conexões bidirecionais sem portais, com um único plano de coordenadas:
Jogador–Oeste, Oeste–Praça, Oeste–Marta, Jogador–Bosque, Jogador–Bento,
Bento–Marta, Marta–Praia, Praça–Bosque e Praça–Praia. Os testes nativos
confirmam as 18 travessias e as reservas desobstruídas, bloqueios de água
e prédios, e o acesso à mina e à cabana de Kael. No navegador, percursos
caminhados: Oeste–Marta (58 células), Marta–Praia (60) e Jogador–Bento (81).
Movimento manual, zoom e retorno ao mapa de arte passaram em desktop;
controles e largura verificados em 390×780 e 740×360. Sem GitHub Actions.
Pendentes: parecer de geografia, validação de ritmo a pé por Eddy e
portabilidade da arte quando o traçado for aprovado.
