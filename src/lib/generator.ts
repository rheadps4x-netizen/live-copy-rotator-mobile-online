import { validateAntiRepeat } from "@/lib/antiRepeat";
import type { BlockSize, CopyInput, GenerationResult, HistoryBlock, Tone } from "@/types";

type Part =
  | "hook"
  | "reentry"
  | "audience"
  | "scene"
  | "product"
  | "emotion"
  | "practical"
  | "howTo"
  | "play"
  | "objection"
  | "urgency"
  | "transition"
  | "cta";

type Structure = {
  id: string;
  parts: Part[];
};

const endings = [
  "é praticamente um presente completo",
  "e a brincadeira já começa na hora",
  "com aquela sensação de caixa cheia",
  "do jeito que criança gosta de explorar",
  "e depois ainda fica tudo guardado na própria caixa"
];

function expand(base: string[], variations: string[], limit: number) {
  const expanded: string[] = [];

  for (const item of base) {
    for (const variation of variations) {
      expanded.push(`${item}, ${variation}`);
      if (expanded.length >= limit) return expanded;
    }
  }

  return expanded;
}

function unique(items: string[]) {
  return [...new Set(items)];
}

export const hooks = expand(
  [
    "Gente, imagina a reação da criança abrindo essa caixa e vendo quarenta e oito carrinhos metálicos de uma vez",
    "Pensa na criança recebendo essa caixa e encontrando quarenta e oito mini carrinhos metálicos logo de cara",
    "Imagina abrir o presente e aparecer uma coleção com quarenta e oito carrinhos metálicos em miniatura",
    "Visualiza a criança levantando a tampa e dando de cara com quarenta e oito carrinhos para escolher",
    "Gente, pensa no impacto de entregar uma caixa com quarenta e oito carrinhos metálicos juntos",
    "Imagina a surpresa quando a criança percebe que não veio um carrinho só, vieram quarenta e oito",
    "Pensa na alegria de abrir uma caixa e já ter quarenta e oito carrinhos metálicos para brincar",
    "Visualiza esse presente chegando completo, com quarenta e oito mini carrinhos dentro da caixa",
    "Gente, imagina a criança olhando essa caixa cheia e escolhendo qual dos quarenta e oito vai correr primeiro",
    "Pensa naquela reação de presente grande quando aparecem quarenta e oito carrinhos metálicos em miniatura"
  ],
  endings,
  50
);

export const reentries = expand(
  [
    "Para quem chegou agora, o resumo é bem direto",
    "Vou recapitular rapidinho para quem entrou agora",
    "Se você piscou e perdeu, pega essa parte",
    "Entrou agora na live, então vem comigo",
    "Para a turma que está chegando nesse minuto",
    "Deixa eu explicar de novo sem enrolar",
    "Chegou agora e viu a caixa na tela",
    "Se é sua primeira vez vendo esse produto"
  ],
  [
    "é uma opção de presente completa",
    "a ideia é mostrar por que a criança se envolve",
    "tem quantidade, movimento e organização",
    "dá para brincar de vários jeitos",
    "e o caminho está no carrinho laranja"
  ],
  40
);

export const audienceCalls = expand(
  [
    "Mãe, avó, tia ou madrinha que quer acertar no presente",
    "Quem compra para filho, neto, sobrinho ou afilhado",
    "Mulher que está escolhendo presente e não quer errar",
    "Avó que gosta de ver a criança abrindo algo especial",
    "Tia que quer chegar com uma surpresa diferente",
    "Madrinha que procura um presente com cara de cuidado",
    "Mãe que quer tirar a criança um pouco da tela",
    "Quem precisa de uma lembrança que pareça presente grande"
  ],
  [
    "essa opção conversa muito com você",
    "olha como isso resolve a escolha",
    "repara na reação que isso pode gerar",
    "essa caixa já entrega uma brincadeira inteira",
    "esse é o tipo de presente fácil de visualizar"
  ],
  40
);

export const imaginedScenes = expand(
  [
    "Imagina a criança abrindo a caixa e vendo vários carrinhos de uma vez",
    "Pensa na criança escolhendo qual carrinho vai correr primeiro",
    "Visualiza a sala virando pista de corrida",
    "Imagina os primos separando os favoritos para uma disputa",
    "Pensa naquela brincadeira no chão, cada carrinho com uma história",
    "Visualiza a criança montando uma garagem com os modelos",
    "Imagina uma cidade inventada com rua, oficina e estacionamento",
    "Pensa na criança puxando para trás, soltando e acompanhando o carrinho",
    "Visualiza o campeonato começando com ranking e revanche",
    "Imagina a caixa aberta e a criança decidindo por onde começar",
    "Pensa no presente rendendo brincadeira depois do primeiro impacto",
    "Visualiza a criança chamando outra pessoa para competir"
  ],
  [
    "e isso prende a atenção naturalmente",
    "sem precisar inventar muita coisa",
    "porque a brincadeira já nasce ali",
    "com aquela empolgação de escolher de novo",
    "e depois tudo volta para a própria caixa"
  ],
  60
);

export const productPresentations = expand(
  [
    "É uma caixa com {product}",
    "Aqui a criança recebe {product}",
    "O produto é {product}",
    "A proposta é uma caixa completa com {product}",
    "Você está vendo {product}",
    "Dentro da caixa vêm {product}",
    "A oferta gira em torno de {product}",
    "É aquele presente pronto com {product}",
    "A criança abre e encontra {product}",
    "A base da brincadeira são {product}",
    "O ponto principal é receber {product}",
    "Essa opção junta em uma caixa {product}"
  ],
  [
    "com aquele efeito de coleção completa",
    "pensado para virar presente de verdade",
    "sem depender de escolher só um modelo",
    "do jeito que facilita a vida de quem compra",
    "e com visual de surpresa quando abre"
  ],
  60
);

export const emotionalBenefits = expand(
  [
    "O mais gostoso é a reação da criança quando percebe que não veio só um carrinho",
    "Tem aquele brilho de surpresa quando ela vê a caixa cheia",
    "É presente com sensação de abundância para a criança explorar",
    "A criança sente que ganhou uma coleção para chamar de dela",
    "Esse tipo de presente cria momento, não só entrega um objeto",
    "Dá para imaginar a alegria de escolher um favorito e depois trocar",
    "A graça está em abrir e já ter várias possibilidades",
    "Para quem presenteia, também tem aquela sensação boa de acertar",
    "É uma surpresa que rende conversa, disputa e memória",
    "A criança não abre e deixa de lado, ela já quer testar",
    "O presente ganha força porque entrega escolha logo no primeiro contato",
    "Quem está comprando consegue imaginar a criança criando histórias com cada carrinho"
  ],
  [
    "isso faz diferença na hora do presente",
    "principalmente quando a intenção é encantar",
    "e é esse impacto que chama atenção na live",
    "porque a brincadeira começa no primeiro olhar",
    "sem precisar prometer nada além do que está ali"
  ],
  60
);

export const practicalBenefits = expand(
  [
    "Na parte prática, a própria caixa ajuda a guardar tudo depois",
    "Além da quantidade, tem organização no fim da brincadeira",
    "O presente já vem com variedade para a criança alternar",
    "Como são vários carrinhos, dá para brincar sozinho ou acompanhado",
    "O puxa para trás e solta deixa o uso fácil de entender",
    "A brincadeira não depende de tela para acontecer",
    "A caixa ajuda a não deixar os carrinhos espalhados pela casa",
    "Dá para separar por favoritos, cores, equipes ou ranking",
    "A criança pode brincar de corrida, cidade e garagem com o mesmo conjunto",
    "É fácil de explicar e fácil da criança começar a usar",
    "O conjunto rende porque muda a brincadeira sem trocar de produto",
    "Quem compra não precisa montar combinação, a caixa já vem pronta"
  ],
  [
    "e isso ajuda muito no dia a dia",
    "porque presente bom também precisa ser simples",
    "sem complicar para quem está comprando",
    "com uso claro logo que abre",
    "e com organização quando termina"
  ],
  60
);

export const playIdeas = expand(
  [
    "Dá para fazer corrida no chão da sala",
    "Dá para montar uma garagem e separar por vagas",
    "Dá para criar uma cidade com rua e estacionamento",
    "Dá para brincar de oficina e consertar os favoritos",
    "Dá para fazer campeonato com eliminatória",
    "Dá para criar ranking de velocidade",
    "Dá para escolher favoritos e pedir revanche",
    "Dá para montar disputa entre primos",
    "Dá para narrar corrida como se fosse final",
    "Dá para organizar coleção por estilo",
    "Dá para usar a mesa como pista",
    "Dá para fazer largada puxando para trás e soltando",
    "Dá para criar garagem dos campeões",
    "Dá para brincar de cidade com trânsito",
    "Dá para separar equipes e fazer torneio",
    "Dá para inventar entrega, oficina e corrida no mesmo dia"
  ],
  [
    "e trocar a história a cada rodada",
    "sem depender de tela",
    "com a criança escolhendo quem entra primeiro",
    "e depois guardar tudo na caixa",
    "criando brincadeira nova com o mesmo conjunto"
  ],
  80
);

export const objectionBreaks = expand(
  [
    "Se a dúvida é se a criança vai usar, pensa na variedade de brincadeiras",
    "Se você tem medo de dar algo pequeno demais, aqui a caixa passa sensação de presente completo",
    "Se não sabe qual modelo escolher, a vantagem é vir uma coleção",
    "Se a preocupação é bagunça, a caixa ajuda a guardar no final",
    "Se você quer algo simples, a criança entende o funcionamento na hora",
    "Se já tem carrinho em casa, aqui entra a graça da quantidade e da disputa",
    "Se quer fugir de presente parado, esse tem movimento",
    "Se quer comprar sem inventar moda, essa opção é direta"
  ],
  [
    "porque a proposta fica clara",
    "e isso reduz a chance de errar",
    "sem precisar prometer característica que não existe",
    "mantendo o foco no que o produto realmente entrega",
    "com benefício fácil de visualizar"
  ],
  40
);

export const urgencyPhrases = expand(
  [
    "Como está em promoção agora",
    "Enquanto estiver aparecendo para você",
    "Se você gostou da ideia",
    "Quando muita gente entende a oferta",
    "Se faz sentido para presente",
    "Antes de deixar para depois",
    "Enquanto o carrinho laranja estiver aí",
    "Se essa caixa resolveu sua dúvida",
    "No ritmo de live, vale conferir logo",
    "Sem exagero, mas oferta boa não costuma esperar"
  ],
  [
    "confere antes que acabe",
    "olha com calma e decide agora",
    "não deixa passar sem abrir o carrinho",
    "aproveita a promoção disponível",
    "garante enquanto ainda aparece"
  ],
  50
);

export const ctaPhrases = expand(
  [
    "Está em promoção agora no {cta}",
    "A promoção aparece agora no {cta}",
    "Para garantir essa caixa, vai no {cta}",
    "Se quiser pegar a sua, abre o {cta}",
    "A condição está disponível pelo {cta}",
    "O caminho para garantir é pelo {cta}",
    "Para aproveitar enquanto aparece, toca no {cta}",
    "Essa caixa está no {cta}",
    "Se fez sentido para presente, confere no {cta}",
    "Para ver a promoção, entra no {cta}"
  ],
  [
    "e garante antes que acabe.",
    "antes de deixar para depois.",
    "e já deixa separado para presente.",
    "enquanto ainda estiver aparecendo.",
    "para conferir a oferta atual."
  ],
  60
);

export const liveTransitions = expand(
  [
    "Agora olha o detalhe",
    "E tem mais uma coisa",
    "Só que a parte boa é essa",
    "Além disso",
    "Repara nesse ponto",
    "Outro detalhe importante",
    "E aqui entra o motivo",
    "Percebe como isso ajuda",
    "Aí vem a parte prática",
    "E para quem está comparando"
  ],
  [
    "porque faz diferença na escolha",
    "que muita gente só percebe quando vê",
    "sem complicar a explicação",
    "mantendo a ideia bem clara",
    "para você decidir com segurança"
  ],
  50
);

const howToPhrases = [
  "O funcionamento é simples: puxa para trás, solta e o carrinho sai andando.",
  "Na prática, a criança puxa o carrinho para trás, solta e já vê ele correr.",
  "Não tem segredo para brincar: puxou para trás, soltou e começou a corrida.",
  "A graça está nesse movimento de puxar, soltar e ver o carrinho andando sozinho.",
  "É fácil para a criança entender porque o uso é direto: puxar para trás e soltar.",
  "É daqueles brinquedos que a criança pega e já entende a lógica: puxa, solta e acompanha.",
  "Você não precisa explicar muito, porque o movimento do carrinho já vira a graça da brincadeira.",
  "A criança coloca no chão, puxa para trás, solta e já começa a testar qual vai mais longe.",
  "O mecanismo é simples e visual, então a brincadeira começa sem depender de manual.",
  "Puxou para trás, soltou e pronto: já dá para inventar largada, chegada e revanche."
];

const strongLiveHooks = expand(
  [
    "Gente, imagina a criança abrindo a caixa e encontrando quarenta e oito carrinhos metálicos em miniatura",
    "Pensa na reação da criança quando vê que a caixa vem com quarenta e oito carrinhos metálicos",
    "Visualiza a criança recebendo uma caixa cheia, com quarenta e oito mini carrinhos para escolher",
    "Imagina entregar um presente e a criança descobrir quarenta e oito carrinhos de uma vez",
    "Gente, olha o impacto de abrir essa caixa e aparecerem quarenta e oito carrinhos metálicos",
    "Pensa na criança tirando um carrinho, depois outro, e percebendo que são quarenta e oito",
    "Imagina a caixa aberta e a criança já escolhendo entre quarenta e oito carrinhos em miniatura",
    "Visualiza esse presente chegando com cara de coleção, porque são quarenta e oito carrinhos",
    "Gente, a graça começa quando a criança abre e vê a quantidade de carrinhos dentro da caixa",
    "Pensa no brilho no olho quando ela entende que não ganhou um carrinho, ganhou uma caixa completa",
    "Imagina a criança abrindo esse presente e já vendo corrida, garagem e disputa ali dentro",
    "Visualiza a surpresa de encontrar quarenta e oito carrinhos metálicos prontos para brincar",
    "Gente, esse é aquele tipo de caixa que a criança abre e já começa a contar os carrinhos",
    "Pensa na criança escolhendo o primeiro carrinho entre quarenta e oito modelos na mesma caixa",
    "Imagina a reação de quem abre e vê uma coleção inteira em miniatura na frente",
    "Visualiza a criança percebendo que dá para brincar, dividir, disputar e ainda guardar tudo depois",
    "Gente, a primeira impressão já é forte porque a caixa chega cheia de carrinhos metálicos",
    "Pensa no presente completo: quarenta e oito carrinhos, movimento de puxar e soltar, e caixa para guardar",
    "Imagina a criança abrindo a caixa, escolhendo um favorito e vendo que ainda tem muitos outros",
    "Visualiza a cena: caixa aberta, quarenta e oito carrinhos metálicos e a brincadeira começando"
  ],
  [
    "é praticamente um presente completo",
    "e ainda dá para guardar tudo organizado depois",
    "porque puxa para trás, solta e sai andando sozinho",
    "com aquela sensação de surpresa que prende a criança",
    "sem parecer um brinquedo comum de uma peça só"
  ],
  100
);

const richerReentries = expand(
  [
    "Quem entrou agora, eu vou resumir sem repetir igual",
    "Para a turma nova da live, o produto é esse aqui",
    "Se você acabou de chegar, pega o ponto principal",
    "Chegou no meio da explicação, então olha a parte importante",
    "Vou trazer de novo para quem abriu a live agora",
    "Para quem está vendo pela primeira vez",
    "Se você estava rolando a tela e caiu aqui agora",
    "Quem acabou de chegar e está vendo essa caixa",
    "Vou contextualizar rapidinho para ninguém ficar perdido",
    "Se você perdeu o começo, presta atenção nesse resumo",
    "Entrou agora e quer saber por que está todo mundo olhando",
    "Para quem chegou depois da demonstração",
    "Se essa é a primeira vez que aparece para você",
    "Vou explicar de outro jeito para quem acabou de entrar",
    "Chegou agora na live e está escolhendo presente"
  ],
  [
    "a ideia é uma caixa com vários carrinhos metálicos",
    "o diferencial está na quantidade e nas formas de brincar",
    "tem carrinho para corrida, coleção, garagem e disputa",
    "a criança puxa para trás, solta e vê andando",
    "e depois dá para guardar tudo na própria caixa"
  ],
  75
);

const richerAudienceCalls = expand(
  [
    "Mãe que quer ver a criança largar um pouco a tela",
    "Avó que gosta de chegar com presente que faz a criança sorrir",
    "Tia que quer ser lembrada pelo presente diferente",
    "Madrinha que procura algo bonito de entregar e fácil de usar",
    "Mulher que compra para criança e não quer errar na escolha",
    "Quem compra para filho, neto, sobrinho ou afilhado",
    "Mãe que precisa de uma opção para brincar dentro de casa",
    "Avó que quer dar uma caixa que já pareça surpresa",
    "Tia que gosta de presente com cara de brincadeira de verdade",
    "Madrinha que quer fugir do básico sem inventar demais",
    "Quem está escolhendo presente para menino ou menina que curte carrinho",
    "Mulher que viu a promoção e está pensando se vale levar",
    "Quem quer ter um presente guardado para uma ocasião especial",
    "Mãe, avó, tia ou madrinha que gosta de presente útil na brincadeira",
    "Quem quer uma opção que a criança entende assim que abre"
  ],
  [
    "essa alternativa fica muito fácil de visualizar",
    "essa caixa conversa com o que você está procurando",
    "olha por que essa escolha faz sentido",
    "repara no quanto de brincadeira cabe aqui",
    "isso ajuda quando a dúvida é acertar no presente"
  ],
  75
);

const giftScenes = expand(
  [
    "A criança rasga o papel, vê a caixa cheia e já começa a apontar os favoritos",
    "Na hora de entregar, a caixa já dá sensação de surpresa antes mesmo da brincadeira",
    "A pessoa entrega e a criança não fica olhando sem saber o que fazer",
    "Quando abre, não é só um item perdido, é uma sequência de escolhas",
    "A criança espalha alguns carrinhos no chão e já chama alguém para competir",
    "A caixa vira aquele presente que passa de mão em mão para todo mundo olhar",
    "Quem deu o presente vê a criança escolhendo um carrinho atrás do outro",
    "A criança abre, separa os que mais gostou e já pergunta onde pode brincar",
    "Na reunião de família, dá para imaginar os pequenos fazendo disputa no corredor",
    "No aniversário, é o tipo de caixa que chama atenção pela quantidade",
    "Depois que abre, a brincadeira não depende de pilha de ideias do adulto",
    "A criança começa com corrida e logo inventa garagem, oficina e cidade",
    "O presente sai da embalagem e já vira uma brincadeira no chão",
    "A criança olha a variedade e começa a decidir qual carrinho é o campeão",
    "A caixa ajuda a transformar a entrega em um momento, não só em um embrulho"
  ],
  [
    "sem sair do que o produto realmente oferece",
    "com uma reação fácil de imaginar",
    "e isso dá força para a decisão de compra",
    "porque a utilidade aparece na hora",
    "com brincadeira simples e visual"
  ],
  75
);

const childPlayScenes = expand(
  [
    "Ela puxa um carrinho, solta, mede com o olho e já pega outro para comparar",
    "A criança cria uma largada no piso e decide quem chega mais longe",
    "Um carrinho vira favorito, outro vira desafiante e a revanche começa",
    "Ela separa os modelos como se fossem equipes de corrida",
    "A brincadeira vira narração, torcida e disputa no mesmo minuto",
    "Os carrinhos entram na garagem, saem para corrida e voltam para a oficina",
    "A criança monta uma cidade no tapete e cada carrinho ganha uma função",
    "Ela chama o primo, cada um escolhe um modelo e começa o campeonato",
    "A criança testa no chão, na mesa, no corredor e muda a pista",
    "Os favoritos vão para um lado, os campeões para outro e a coleção ganha ordem",
    "A disputa vira ranking com primeiro, segundo, terceiro e revanche",
    "Ela inventa que um carrinho é da polícia, outro é de corrida, outro vai para oficina",
    "A criança coloca todos em fila e faz uma largada por rodada",
    "A brincadeira muda sem trocar de brinquedo, só trocando a história",
    "Quando termina, cada carrinho volta para a caixa e fica fácil achar depois"
  ],
  [
    "e isso rende tempo de brincadeira",
    "sem precisar de tela para prender atenção",
    "com movimento simples de puxar e soltar",
    "do jeito que criança gosta de repetir",
    "com organização no final"
  ],
  75
);

const richerProductPresentations = expand(
  [
    "A caixa vem com {product}",
    "O que você leva aqui é {product}",
    "A ideia do produto é reunir {product}",
    "Essa oferta coloca na mesma caixa {product}",
    "O presente já chega com {product}",
    "Aqui não é um carrinho só, é {product}",
    "Você entrega uma caixa com {product}",
    "O conjunto traz {product}",
    "A criança recebe uma seleção com {product}",
    "O pacote é uma caixa organizada com {product}",
    "A proposta é simples: {product} para variar a brincadeira",
    "Esse produto junta quantidade e brincadeira com {product}",
    "Na prática, você está levando {product}",
    "O destaque é justamente a caixa com {product}",
    "É uma opção de presente baseada em {product}"
  ],
  [
    "para a criança escolher, testar e organizar",
    "com foco em corrida, coleção e brincadeira fora da tela",
    "sem inventar característica que não foi informada",
    "com uso fácil de entender assim que abre",
    "e com a caixa ajudando a guardar depois"
  ],
  75
);

const richerPlayIdeas = expand(
  [
    "Dá para fazer melhor de três com os carrinhos favoritos",
    "Dá para montar uma pista com largada e chegada usando o chão da sala",
    "Dá para separar os carrinhos por equipe e fazer campeonato",
    "Dá para criar uma garagem dos vencedores depois de cada corrida",
    "Dá para inventar uma oficina para os carrinhos que perderam a disputa",
    "Dá para fazer ranking de distância depois de puxar e soltar",
    "Dá para colocar dois carrinhos lado a lado e fazer largada ao mesmo tempo",
    "Dá para criar uma cidade com rua principal, estacionamento e oficina",
    "Dá para brincar de coleção escolhendo os favoritos do dia",
    "Dá para fazer revanche entre o campeão e o carrinho desafiante",
    "Dá para montar uma fila de largada e testar um por um",
    "Dá para transformar o corredor em pista de velocidade",
    "Dá para brincar de garagem organizada guardando por grupos",
    "Dá para criar uma disputa entre irmãos, primos ou amigos",
    "Dá para fazer corrida narrada, com torcida e chegada",
    "Dá para inventar missão de cidade, entrega, corrida e oficina",
    "Dá para escolher o carrinho mais rápido, o mais bonito e o preferido",
    "Dá para fazer campeonato por fases, com semifinal e final",
    "Dá para usar a própria caixa como base para organizar a coleção",
    "Dá para trocar a brincadeira sem trocar de brinquedo"
  ],
  [
    "e isso aumenta o tempo de uso",
    "sem precisar de tela",
    "com a criança criando as próprias regras",
    "e depois guardar tudo de novo",
    "do jeito que rende brincadeira repetida"
  ],
  100
);

const richerObjections = expand(
  [
    "Se você está pensando que carrinho a criança já tem, aqui a diferença é a caixa com várias opções",
    "Se a dúvida é se vai render brincadeira, pensa em corrida, garagem, cidade, oficina e coleção",
    "Se você não quer comprar algo que fique encostado, o movimento de puxar e soltar ajuda muito",
    "Se o medo é bagunçar a casa, pelo menos a caixa já ajuda a voltar tudo para o lugar",
    "Se você não sabe qual modelo escolher, esse conjunto tira essa pressão",
    "Se a criança enjoa rápido, a variedade ajuda a mudar a brincadeira",
    "Se você quer evitar tela, essa é uma opção de chão, mão e imaginação",
    "Se está comparando com brinquedo de uma peça só, aqui tem mais possibilidades de uso",
    "Se você quer comprar para mais de uma criança brincar junto, a quantidade ajuda",
    "Se a dúvida é se serve como presente, a caixa cheia passa outra percepção",
    "Se você está com receio de ser simples demais, lembra que a graça está na quantidade e no movimento",
    "Se quer algo fácil de entregar, não precisa montar kit, a caixa já vem com a proposta",
    "Se a criança gosta de disputar, ranking e revanche aparecem naturalmente",
    "Se você quer algo para brincar em casa, dá para usar sala, quarto, mesa ou corredor",
    "Se está na dúvida entre lembrancinha e presente, essa caixa fica mais forte visualmente"
  ],
  [
    "e isso responde bem essa objeção",
    "sem precisar forçar promessa",
    "mantendo a explicação honesta",
    "com benefício fácil de entender",
    "do jeito que dá para visualizar na live"
  ],
  75
);

const richerCtas = expand(
  [
    "Está em promoção agora no {cta}",
    "Garante a sua pelo {cta}",
    "Aproveita pelo {cta}",
    "Confere agora no {cta}",
    "Para pegar essa caixa, usa o {cta}",
    "Se é para presente, resolve pelo {cta}",
    "A caixa está disponível no {cta}",
    "O acesso está no {cta}",
    "Para não perder, vai no {cta}",
    "Quem gostou, pega pelo {cta}"
  ],
  [
    "antes que acabe.",
    "para conferir a condição atual.",
    "enquanto a promoção estiver ativa.",
    "e já deixa separado.",
    "antes que suma da tela."
  ],
  100
);

const richerTransitions = expand(
  [
    "Agora pensa comigo",
    "E olha como isso aparece na prática",
    "Trazendo para uma situação real",
    "Só para você visualizar melhor",
    "Outro jeito de olhar para essa caixa",
    "E tem um detalhe que ajuda na decisão",
    "Quando você pensa no uso do dia a dia",
    "Colocando isso na mão da criança",
    "Sem florear demais",
    "Indo direto ao ponto",
    "A parte que muita gente gosta é essa",
    "O que faz diferença aqui",
    "E para quem está na dúvida",
    "Agora liga isso com a brincadeira",
    "Repara como a oferta fica mais clara"
  ],
  [
    "a compra começa a fazer sentido",
    "fica mais fácil decidir",
    "você entende por que a criança se envolve",
    "a variedade pesa a favor",
    "o benefício deixa de ser abstrato"
  ],
  75
);

const toneLines: Record<Tone, string[]> = {
  natural: [
    "sem pressão, só olhando pelo lado prático",
    "bem do jeito que a gente conversa em live",
    "com uma ideia simples de presente"
  ],
  seller: [
    "essa é uma daquelas opções que vale conferir agora",
    "o foco aqui é aproveitar a promoção enquanto está disponível",
    "se você quer comprar, esse é o momento de conferir"
  ],
  emotional: [
    "pensando mesmo na carinha da criança ao abrir",
    "porque presente também é sobre reação e lembrança",
    "com aquele sentimento bom de entregar uma surpresa"
  ],
  urgent: [
    "sem enrolar, porque promoção de live pode mudar",
    "olha agora enquanto ainda aparece disponível",
    "confere antes que o pessoal leve as unidades"
  ]
};

const structures: Structure[] = [
  { id: "s01", parts: ["hook", "howTo", "practical", "cta"] },
  { id: "s02", parts: ["hook", "emotion", "howTo", "cta"] },
  { id: "s03", parts: ["hook", "play", "practical", "cta"] },
  { id: "s04", parts: ["hook", "scene", "howTo", "cta"] },
  { id: "s05", parts: ["hook", "practical", "urgency", "cta"] },
  { id: "s06", parts: ["hook", "howTo", "play", "cta"] },
  { id: "s07", parts: ["hook", "emotion", "practical", "cta"] },
  { id: "s08", parts: ["hook", "scene", "play", "cta"] },
  { id: "s09", parts: ["hook", "objection", "practical", "cta"] },
  { id: "s10", parts: ["hook", "transition", "howTo", "cta"] },
  { id: "s11", parts: ["hook", "practical", "play", "cta"] },
  { id: "s12", parts: ["hook", "emotion", "urgency", "cta"] },
  { id: "s13", parts: ["hook", "howTo", "scene", "cta"] },
  { id: "s14", parts: ["hook", "play", "urgency", "cta"] },
  { id: "s15", parts: ["hook", "objection", "howTo", "cta"] },
  { id: "s16", parts: ["hook", "transition", "practical", "cta"] },
  { id: "s17", parts: ["hook", "scene", "emotion", "cta"] },
  { id: "s18", parts: ["hook", "howTo", "urgency", "cta"] },
  { id: "s19", parts: ["hook", "practical", "emotion", "cta"] },
  { id: "s20", parts: ["hook", "play", "objection", "cta"] }
];

const sizeTargets: Record<BlockSize, { min: number; max: number }> = {
  micro: { min: 18, max: 32 },
  mini: { min: 38, max: 60 },
  short: { min: 80, max: 130 },
  medium: { min: 180, max: 260 },
  long: { min: 350, max: 500 },
  giant: { min: 700, max: 1000 }
};

const microOpeners = [
  "Gente, olha que legal: {product}. O destaque é {benefit}",
  "Para presente rápido, {product} chama atenção por um ponto: {benefit}",
  "{product} já entrega um ponto forte: {benefit}",
  "Olha a ideia boa para presente: {product}. O destaque é {benefit}",
  "Para quem procura presente prático, o diferencial é {benefit}",
  "{product} fica fácil de entender na live: {benefit}"
];

const miniClosers = [
  "É simples de entender e bom para decidir rápido",
  "Funciona bem para presente e fica fácil de visualizar na hora",
  "Em poucos segundos a pessoa já entende por que chama atenção",
  "É aquele tipo de produto que a pessoa vê e já entende a proposta",
  "A oferta fica clara sem precisar de fala grande"
];

function pick<T>(items: T[], used: T[] = []) {
  const available = items.filter((item) => !used.includes(item));
  const source = available.length ? available : items;
  return source[Math.floor(Math.random() * source.length)];
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function format(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    template
  );
}

function createSelection(
  input: CopyInput,
  recentHooks: string[],
  recentCtas: string[],
  usedInBlock: string[]
) {
  return {
    hook: pick(unique([...strongLiveHooks, ...hooks]), [...recentHooks, ...usedInBlock]),
    reentry: pick(unique([...richerReentries, ...reentries]), usedInBlock),
    audience: pick(unique([...richerAudienceCalls, ...audienceCalls]), usedInBlock),
    scene: pick(unique([...giftScenes, ...childPlayScenes, ...imaginedScenes]), usedInBlock),
    product: pick(unique([...richerProductPresentations, ...productPresentations]), usedInBlock),
    emotion: pick(emotionalBenefits, usedInBlock),
    practical: pick(practicalBenefits, usedInBlock),
    howTo: pick(howToPhrases, usedInBlock),
    play: pick(unique([...richerPlayIdeas, ...playIdeas]), usedInBlock),
    objection: pick(unique([...richerObjections, ...objectionBreaks]), usedInBlock),
    urgency: pick(urgencyPhrases, usedInBlock),
    transition: pick(unique([...richerTransitions, ...liveTransitions]), usedInBlock),
    cta: pick(unique([...richerCtas, ...ctaPhrases]), [...recentCtas, ...usedInBlock]),
    tone: pick(toneLines[input.tone], usedInBlock)
  };
}

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function benefitItems(input: string) {
  const items = input
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length
    ? items
    : ["presente completo", "brincadeira fora da tela", "guarda tudo na própria caixa"];
}

function naturalBenefit(benefit: string) {
  const normalized = benefit.trim().toLowerCase();

  if (normalized.includes("carrinho sai andando")) return "o carrinho sai andando sozinho";
  if (normalized.includes("puxa") && normalized.includes("solta")) return "o movimento de puxar para trás e soltar";
  if (normalized.includes("reação") || normalized.includes("reacao")) return "a reação da criança ao abrir";
  if (normalized.includes("48") || normalized.includes("quarenta")) return "48 carrinhos metálicos na caixa";
  if (normalized.includes("fora da tela")) return "brincadeira fora da tela";
  if (normalized.includes("guarda") || normalized.includes("organizado")) return "a caixa para guardar tudo depois";
  if (normalized.includes("presente")) return "a sensação de presente completo";

  return normalized;
}

function trimToWords(text: string, max: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length > max ? `${words.slice(0, max).join(" ")}.` : text.trim();
}

function buildMicroCandidate(input: CopyInput, history: HistoryBlock[]): HistoryBlock {
  const product = input.productName.trim() || "esse produto";
  const cta = input.cta.trim() || "carrinho laranja";
  const benefits = benefitItems(input.benefits);
  const recentCtas = history.slice(0, 3).map((item) => item.ctaUsed);
  const recentHooks = history.slice(0, 5).map((item) => item.hookUsed);
  const selectedCta = pick(unique([...richerCtas, ...ctaPhrases]), recentCtas);
  const openerTemplate = pick(microOpeners, recentHooks);
  const opener = format(openerTemplate, {
    product,
    benefit: naturalBenefit(pick(benefits))
  });
  const ctaSentence = format(selectedCta, { cta }).replace(/[.!?]+$/, "");
  const text = trimToWords(`${opener}. ${ctaSentence}.`, sizeTargets.micro.max);

  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    text,
    ctaUsed: selectedCta,
    hookUsed: openerTemplate,
    structureId: "micro",
    createdAt: new Date().toISOString()
  };
}

function buildMiniCandidate(input: CopyInput, history: HistoryBlock[]): HistoryBlock {
  const product = input.productName.trim() || "esse produto";
  const cta = input.cta.trim() || "carrinho laranja";
  const benefits = benefitItems(input.benefits);
  const benefitA = naturalBenefit(pick(benefits));
  const recentCtas = history.slice(0, 3).map((item) => item.ctaUsed);
  const recentHooks = history.slice(0, 5).map((item) => item.hookUsed);
  const selectedCta = pick(unique([...richerCtas, ...ctaPhrases]), recentCtas);
  const openerTemplate = pick(microOpeners, recentHooks);
  const closerTemplate = pick(miniClosers);
  const opener = format(openerTemplate, {
    product,
    benefit: benefitA
  });
  const closer = format(closerTemplate, {
    cta
  });
  const ctaSentence = format(selectedCta, { cta }).replace(/[.!?]+$/, "");
  const text = trimToWords(`${opener}. ${closer}. ${ctaSentence}.`, sizeTargets.mini.max);

  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    text,
    ctaUsed: selectedCta,
    hookUsed: openerTemplate,
    structureId: "mini",
    createdAt: new Date().toISOString()
  };
}

function sentence(part: Part, input: CopyInput, selected: Record<string, string>) {
  const product = input.productName.trim() || "esse produto";
  const cta = input.cta.trim() || "carrinho laranja";
  const audience = input.audience.trim() || "mães, avós, tias e madrinhas";
  const benefits = benefitItems(input.benefits);
  const benefitA = pick(benefits);
  const benefitB = pick(benefits, [benefitA]);

  const map: Record<Part, string> = {
    hook: `${selected.hook}.`,
    reentry: `${selected.reentry}.`,
    audience: `${selected.audience}. Pensando em ${audience.toLowerCase()}, essa caixa fica fácil de explicar.`,
    scene: `${selected.scene}.`,
    product: `${format(selected.product, { product })}.`,
    emotion: `${selected.emotion}.`,
    practical: `${selected.practical}. Isso conversa com ${benefitA} e ${benefitB}.`,
    howTo: selected.howTo,
    play: `${selected.play}.`,
    objection: `${selected.objection}.`,
    urgency: `${selected.urgency}.`,
    transition: `${selected.transition}.`,
    cta: format(selected.cta, { cta })
  };

  return map[part];
}

function buildCandidate(input: CopyInput, history: HistoryBlock[]): HistoryBlock {
  if (input.size === "micro") {
    return buildMicroCandidate(input, history);
  }

  if (input.size === "mini") {
    return buildMiniCandidate(input, history);
  }

  const recentHooks = history.slice(0, 5).map((item) => item.hookUsed);
  const recentCtas = history.slice(0, 3).map((item) => item.ctaUsed);
  const recentStructures = history.slice(0, 5).map((item) => item.structureId);
  const structure = pick(
    structures,
    structures.filter((item) => recentStructures.includes(item.id))
  );

  const target = sizeTargets[input.size];
  const paragraphs: string[] = [];
  const usedInBlock: string[] = [];
  const firstSelection = createSelection(input, recentHooks, recentCtas, usedInBlock);
  usedInBlock.push(...Object.values(firstSelection));
  const extraParts: Part[] = [
    "transition",
    "scene",
    "emotion",
    "practical",
    "play",
    "objection",
    "howTo",
    "urgency"
  ];
  let parts: Part[] = structure.parts.filter((part) => part !== "cta");

  while (wordCount(paragraphs.join(" ")) < target.min) {
    const selected =
      paragraphs.length === 0 ? firstSelection : createSelection(input, recentHooks, recentCtas, usedInBlock);
    const body = parts.map((part) => sentence(part, input, selected)).join(" ");
    paragraphs.push(body);
    usedInBlock.push(...Object.values(selected));
    const nextParts: Part[] = [
      "transition",
      ...structure.parts.filter((part) => part !== "cta" && part !== "hook"),
      ...shuffle(extraParts).slice(0, 4)
    ];
    parts = shuffle(nextParts).slice(0, input.size === "short" ? 5 : 7);

    if (wordCount(paragraphs.join(" ")) > target.max) break;
  }

  const finalSelection = createSelection(input, recentHooks, recentCtas, usedInBlock);
  const bodyText = paragraphs.join("\n\n");
  const ctaSentence = sentence("cta", input, finalSelection);
  let text = `${bodyText} ${ctaSentence}`;
  const words = text.split(/\s+/);
  if (words.length > target.max) {
    const ctaWordCount = wordCount(ctaSentence);
    const bodyLimit = Math.max(target.min - ctaWordCount, target.max - ctaWordCount - 4);
    const sentences = bodyText.match(/[^.!?]+[.!?]+/g) ?? [bodyText];
    const keptSentences: string[] = [];

    for (const item of sentences) {
      const nextText = [...keptSentences, item.trim()].join(" ");
      if (wordCount(nextText) > bodyLimit) break;
      keptSentences.push(item.trim());
    }

    text = `${keptSentences.join(" ") || sentences[0].trim()} ${ctaSentence}`;
  }

  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    text,
    ctaUsed: finalSelection.cta,
    hookUsed: firstSelection.hook,
    structureId: structure.id,
    createdAt: new Date().toISOString()
  };
}

export function generateCopyBlock(input: CopyInput, history: HistoryBlock[]): GenerationResult {
  let best: HistoryBlock | null = null;
  let bestReasons: string[] = [];
  let blockedCount = 0;
  const blockedReasons = new Set<string>();

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const candidate = buildCandidate(input, history);
    const reasons = validateAntiRepeat(candidate, history);

    if (!reasons.length) {
      return {
        block: candidate,
        blockedCount,
        blockedReasons: [...blockedReasons],
        acceptedWithWarnings: false
      };
    }

    blockedCount += 1;
    reasons.forEach((reason) => blockedReasons.add(reason));

    if (!best || reasons.length < bestReasons.length) {
      best = candidate;
      bestReasons = reasons;
    }
  }

  return {
    block: best ?? buildCandidate(input, history),
    blockedCount,
    blockedReasons: [...blockedReasons],
    acceptedWithWarnings: true
  };
}
