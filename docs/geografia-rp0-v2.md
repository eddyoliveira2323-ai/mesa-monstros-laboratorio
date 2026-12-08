# Planta explorável V2 — espaço nas fazendas

A planta V1 teve a topologia experimental aceita no parecer registrado na
Conversa principal III; dimensões, experiência de caminhada e transporte
da arte permaneceram em aberto. A V2 conserva as mesmas nove conexões,
a praia fica a leste de Marta e o ramal norte não é desbloqueado. A casa
continua sendo a única construção inicial na fazenda do jogador.

| Fazenda | Dimensão V2 | Células livres na planta | Reserva contínua |
| --- | ---: | ---: | ---: |
| Jogador | 64×72 | 3.758 | 40×36 |
| Bento | 48×40 | 1.645 | 28×24 |
| Marta | 54×48 | 2.082 | 36×28 |

As reservas são partes das áreas livres. A conta exclui estradas, água,
edifícios e obstáculos; não implica que todas as células terão permissão
de construir ou plantar na campanha. Bento e Marta mantêm a largura da V1.

## Percursos

Retestadas as 18 travessias e os cinco percursos compostos com retorno no
teste nativo. Medidas da rota mais curta por trecho, na velocidade da
planta (*7 células/s*, não uma decisão de velocidade da campanha):

| Percurso | Células | Estimativa |
| --- | ---: | ---: |
| Praça → Oeste → jogador | 95 | 13,6 s |
| Praça → Oeste → Marta → Bento → jogador | 285 | 40,7 s |
| Jogador → bosque → praça | 177 | 25,3 s |
| Marta → praia → praça | 157 | 22,4 s |
| Praça → praia → Marta → Oeste → praça | 284 | 40,6 s |

No navegador confirmei Praça → Oeste (45 células, cerca de 7 s),
Oeste → Marta (82, cerca de 12,4 s), Marta ↔ praia (60, cerca de 9,2 s
por sentido), Marta → Bento (55) e Bento ↔ jogador (103, cerca de 15,4 s
no sentido jogador→Bento). Também conferi o zoom e os totais exibidos.
Os outros tempos são estimativas do teste de malha, não medições no
navegador. A qualidade do ritmo em jogo permanece em avaliação.

Apenas a opção **Abrir planta explorável** foi atualizada. Arte integrada,
campanha, saves, main e GitHub Actions não foram alterados.
