// Narrative presentation only. No quests, character generation, time or save effects.
export const NODES=Object.freeze({
 opening:{text:['Toda aventura começa com uma escolha. Mas nem todas precisam começar com uma espada.','Você está prestes a começar uma nova vida. O que trouxe você até aqui?'],choices:[{id:'new-life',label:'Quero deixar minha antiga vida para trás.',to:'new-life'},{id:'opportunity',label:'Estou em busca de novas oportunidades.',to:'opportunity'},{id:'wager',label:'Uma aposta mudou meus planos.',to:'wager'}]},
 'new-life':{text:['Às vezes, abandonar uma velha rotina é o primeiro passo de uma grande mudança.','Uma pequena propriedade, longe da vida que você conhecia, pode ser um bom começo.'],choices:[{id:'continue',label:'Continuar',to:'arrival'}]},
 opportunity:{text:['Há mais de uma maneira de prosperar neste mundo. Nem todas passam pelas masmorras.','Talvez uma pequena propriedade e o trabalho de suas próprias mãos sejam a oportunidade que procura.'],choices:[{id:'continue',label:'Continuar',to:'arrival'}]},
 wager:{text:['Ah, as surpresas do destino! Uma aposta pode mudar muito mais do que o conteúdo de uma bolsa.','Seja qual for o caminho que trouxe você até aqui, resta decidir o que fazer daqui em diante.'],choices:[{id:'continue',label:'Continuar',to:'arrival'}]},
 arrival:{text:['Imagine uma pequena fazenda nos arredores de uma vila ainda em crescimento. Há trabalho pela frente, mas não é preciso resolver tudo de uma vez.','Por onde gostaria de começar?'],choices:[{id:'farm',label:'Conhecer a propriedade.',to:'farm'},{id:'village',label:'Saber mais sobre a vila.',to:'village'}]},
 farm:{text:['Você poderá conhecer sua terra, descobrir o que precisa de reparos e aprender a cuidar das primeiras plantações.','O ritmo dessa nova vida será seu.'],choices:[{id:'continue',label:'Continuar',to:'end'}]},
 village:{text:['Na vila, poderá conhecer moradores, negociar produtos e descobrir oportunidades de trabalho.','Aos poucos, novos caminhos poderão se abrir.'],choices:[{id:'continue',label:'Continuar',to:'end'}]},
 end:{text:['Muito bem. Sua história começa com pequenas escolhas. As próximas páginas ainda estão por escrever.'],choices:[]}
});
for(const node of Object.values(NODES)){Object.freeze(node.text);for(const choice of node.choices)Object.freeze(choice);Object.freeze(node.choices);Object.freeze(node);}
export function start(){return Object.freeze({node:'opening',history:Object.freeze([])});}
export function current(state){if(!state||!Object.hasOwn(NODES,state.node))throw Error('invalid narrative state');return NODES[state.node];}
export function choose(state,id){const choice=current(state).choices.find(c=>c.id===id);if(!choice)throw Error('invalid narrative choice');return Object.freeze({node:choice.to,history:Object.freeze([...state.history,state.node])});}
export function back(state){current(state);if(!state.history.length)return state;return Object.freeze({node:state.history.at(-1),history:Object.freeze(state.history.slice(0,-1))});}
