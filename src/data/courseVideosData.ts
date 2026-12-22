export type CinemaVisualType =
  | "ohm-pressure"
  | "ohm-flow"
  | "ohm-formula"
  | "ohm-shower"
  | "wire-colors"
  | "wire-gauges"
  | "wire-strip-good"
  | "wire-strip-bad"
  | "conduit-wall"
  | "conduit-tape"
  | "conduit-pull"
  | "conduit-slack"
  | "outlet-nr10"
  | "outlet-front"
  | "outlet-bornes"
  | "outlet-test"
  | "switch-safe"
  | "switch-danger-neutral"
  | "switch-threeway"
  | "qdc-din"
  | "qdc-dps"
  | "qdc-idr"
  | "qdc-circuits"
  | "multi-scales"
  | "multi-vac"
  | "multi-ohm-danger"
  | "nr10-steps"
  | "nr10-epi";

export interface CourseVideoScene {
  id: string;
  chapterTitle: string;
  durationSec: number;
  visual: CinemaVisualType;
  headline: string;
  calloutBadge: string;
  narration: string;
  caption: string;
}

export interface OriginalCourseVideo {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: "Fundamentos" | "Cabos & Conduítes" | "Instalações" | "Quadros (QDC)" | "Medição" | "Segurança NR-10";
  level: "Iniciante" | "Intermediário" | "Avançado";
  xp: number;
  lessonIds: string[];
  scenes: CourseVideoScene[];
}

export const ORIGINAL_COURSE_VIDEOS: OriginalCourseVideo[] = [
  {
    id: "aula-01-fundamentos",
    number: "AULA 01",
    title: "Do Zero Absoluto: Tensão, Corrente, Resistência e Potência",
    subtitle: "Entenda de vez as 4 grandezas que governam toda instalação elétrica residencial.",
    category: "Fundamentos",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m1-l1", "m1-l3"],
    scenes: [
      {
        id: "a1-s1",
        chapterTitle: "1. Analogia da Pressão",
        durationSec: 10,
        visual: "ohm-pressure",
        headline: "Tensão (Volts) é a pressão que empurra a eletricidade",
        calloutBadge: "127V ou 220V = Força de Impulso",
        narration: "Bem-vindo à Aula 1 do Eletricista Pro AI. Imagine uma caixa d'água ligada a um cano. A tensão elétrica, medida em Volts, é exatamente como a pressão da água: ela é a força que empurra os elétrons pelo fio.",
        caption: "Tensão (V) = pressão elétrica que impulsiona os elétrons pelo condutor.",
      },
      {
        id: "a1-s2",
        chapterTitle: "2. Fluxo de Corrente",
        durationSec: 10,
        visual: "ohm-flow",
        headline: "Corrente (Amperes) é o volume de elétrons passando",
        calloutBadge: "Quem aquece o fio é a Corrente (A)!",
        narration: "Já a corrente elétrica, medida em Amperes, é a quantidade de elétrons circulando pelo cabo a cada segundo. Grave esta regra de ouro: quem aquece o fio não é a voltagem sozinha, é a corrente em Amperes!",
        caption: "Corrente (A) = fluxo real de elétrons; define a grossura do cabo e o disjuntor.",
      },
      {
        id: "a1-s3",
        chapterTitle: "3. Resistência e Lei de Ohm",
        durationSec: 10,
        visual: "ohm-formula",
        headline: "Resistência (Ohms) e o Triângulo da Lei de Ohm",
        calloutBadge: "V = R × I  |  P = V × I",
        narration: "A resistência, medida em Ohms, é a oposição à passagem dessa corrente — exatamente como um estreitamento no cano. A Lei de Ohm une tudo: Tensão é igual a Resistência vezes Corrente, e Potência em Watts é Tensão vezes Corrente.",
        caption: "Fórmulas essenciais: I = P ÷ V (Corrente = Potência dividida pela Tensão).",
      },
      {
        id: "a1-s4",
        chapterTitle: "4. Exemplo Real do Chuveiro",
        durationSec: 11,
        visual: "ohm-shower",
        headline: "Por que o chuveiro 220V usa fio mais fino que o 127V?",
        calloutBadge: "5500W ÷ 220V = 25A  vs  5500W ÷ 127V = 43,3A",
        narration: "Veja na prática: um chuveiro de 5.500 Watts ligado em 220 Volts puxa 25 Amperes. O mesmo chuveiro em 127 Volts puxa 43,3 Amperes! Quase o dobro de corrente, exigindo cabos e disjuntores muito mais robustos.",
        caption: "Mesma potência (5500W): em 220V puxa 25A; em 127V puxa 43,3A!",
      },
      {
        id: "a1-s5",
        chapterTitle: "5. Resumo Prático",
        durationSec: 8,
        visual: "ohm-formula",
        headline: "Domine I = P ÷ V e você nunca mais chuta bitola de fio",
        calloutBadge: "Aula 01 Concluída • +80 XP",
        narration: "Sempre que pegar um equipamento novo na obra, olhe a etiqueta de Watts e Volts, divida a potência pela tensão e descubra a corrente real. Agora você está pronto para a Aula 2!",
        caption: "Regra prática: leia Watts e Volts na etiqueta → calcule I = P ÷ V.",
      },
    ],
  },
  {
    id: "aula-02-cores-cabos",
    number: "AULA 02",
    title: "Cores NBR 5410, Bitolas de Cabos e Alicate Decapador",
    subtitle: "Identificação obrigatória dos fios e técnica correta para decapar sem ferir o cobre.",
    category: "Cabos & Conduítes",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m1-l2", "m2-l1"],
    scenes: [
      {
        id: "a2-s1",
        chapterTitle: "1. Padrão de Cores NBR 5410",
        durationSec: 11,
        visual: "wire-colors",
        headline: "Cores obrigatórias que todo eletricista profissional respeita",
        calloutBadge: "Neutro = Azul-Claro | Terra = Verde/Amarelo",
        narration: "Pela norma ABNT NBR 5410, duas cores são sagradas e exclusivas: Azul-claro é sempre o condutor Neutro, e Verde ou Verde-Amarelo é sempre o condutor Terra de proteção. Para as Fases, usamos preto, vermelho, branco ou marrom.",
        caption: "NBR 5410 item 6.1.5.3: Azul-claro (Neutro), Verde/Amarelo (Terra PE), demais cores (Fase).",
      },
      {
        id: "a2-s2",
        chapterTitle: "2. Seções Mínimas de Cobre",
        durationSec: 10,
        visual: "wire-gauges",
        headline: "Tabela 47 NBR 5410: nunca use fio fino demais!",
        calloutBadge: "Luz ≥ 1,5 mm² | Tomadas ≥ 2,5 mm² | Chuveiro ≥ 4 a 6 mm²",
        narration: "Nunca instale fio menor que 1,5 milímetros quadrados para iluminação, nem menor que 2,5 milímetros quadrados para tomadas de uso geral. Para chuveiros e cargas altas, usamos 4, 6 ou até 10 milímetros conforme o cálculo.",
        caption: "Mínimos normativos: 1,5 mm² iluminação • 2,5 mm² força/tomadas.",
      },
      {
        id: "a2-s3",
        chapterTitle: "3. Decapagem Correta (10 mm)",
        durationSec: 10,
        visual: "wire-strip-good",
        headline: "Como usar o Alicate Decapador na medida certa",
        calloutBadge: "Decape 10 mm exatos — zero filamentos cortados",
        narration: "Ao decapar o cabo para ligar em uma tomada ou disjuntor, encaixe o fio no furo exato da bitola no alicate decapador e remova cerca de 10 milímetros da capa plástica. Todos os filamentos de cobre devem sair intactos e brilhantes.",
        caption: "Use o furo calibrado do alicate decapador para remover ~10 mm sem cortar o cobre.",
      },
      {
        id: "a2-s4",
        chapterTitle: "4. O Erro Fatal do Estilete",
        durationSec: 10,
        visual: "wire-strip-bad",
        headline: "Por que decapar com faca ou cortar filamentos gera incêndio?",
        calloutBadge: "Filamento cortado = fio mais fino = aquecimento!",
        narration: "Quando um iniciante usa faca ou alicate desregulado e corta metade dos filamentos de cobre, um cabo de 2,5 milímetros vira um cabo de 1 milímetro justo no ponto do parafuso! Isso gera mau contato, aquecimento e risco de fogo.",
        caption: "Nunca use faca ou estilete: filamentos rompidos reduzem a bitola útil no borne.",
      },
      {
        id: "a2-s5",
        chapterTitle: "5. Acabamento com Terminal Ilhós",
        durationSec: 9,
        visual: "wire-strip-good",
        headline: "Crimpagem com terminal tubular (ilhós) em quadros",
        calloutBadge: "Padrão Profissional no QDC",
        narration: "Em cabos flexíveis conectados a disjuntores e barramentos no QDC, crimpar um terminal tubular ilhós mantém todos os fios unidos, evita fiapos soltos e garante aperto perfeito por décadas.",
        caption: "Terminal tubular (ilhós) evita filamentos soltos e eleva a qualidade do QDC.",
      },
    ],
  },
  {
    id: "aula-03-eletrodutos",
    number: "AULA 03",
    title: "Passagem de Cabos no Eletroduto com Guia Passa-Fio",
    subtitle: "A técnica real de obra para passar cabos em curvas sem enroscar e sem danificar a isolação.",
    category: "Cabos & Conduítes",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m2-l1", "m3-l1"],
    scenes: [
      {
        id: "a3-s1",
        chapterTitle: "1. Caminho na Parede e Teto",
        durationSec: 10,
        visual: "conduit-wall",
        headline: "Entendendo o trajeto: QDC → Caixa Octogonal → Caixa 4x2",
        calloutBadge: "Primeiro passa a guia, depois puxa os cabos!",
        narration: "Na obra real, os cabos correm dentro de eletrodutos corrugados embutidos na parede e na laje. Primeiro empurramos a guia passa-fio de nylon com ponta flexível desde a caixa 4x2 até sair no quadro ou caixa do teto.",
        caption: "A guia passa-fio de nylon percorre curvas onde cabos flexíveis sozinhos dobrariam.",
      },
      {
        id: "a3-s2",
        chapterTitle: "2. A Técnica da Escadinha",
        durationSec: 11,
        visual: "conduit-tape",
        headline: "Como amarrar vários fios na guia sem criar um 'caroço'",
        calloutBadge: "Desencontre as pontas de 3 em 3 cm!",
        narration: "Segredo de eletricista experiente: nunca amarre todas as pontas dos fios na mesma altura! Desencontre cada fio em formato de escadinha, dobre o primeiro no olhal da guia e envolva firmemente com fita isolante formando um cone fino.",
        caption: "Amarração em 'escadinha' cria uma ponta cônica que desliza suave pelas curvas.",
      },
      {
        id: "a3-s3",
        chapterTitle: "3. Puxada Coordenada & Taxa 40%",
        durationSec: 10,
        visual: "conduit-pull",
        headline: "Respeite o limite de 40% de ocupação (NBR 5410)",
        calloutBadge: "3+ condutores = máximo 40% do conduíte",
        narration: "Enquanto uma mão puxa a guia com suavidade, a outra guia os cabos retos na entrada para não torcer nem rasgar a capa plástica. Lembre-se: a NBR 5410 limita a ocupação a 40% para 3 ou mais fios — conduíte entupido aquece e estraga os cabos!",
        caption: "Nunca force cabos em conduíte lotado: 40% de ocupação máxima garante ventilação.",
      },
      {
        id: "a3-s4",
        chapterTitle: "4. Sobra Técnica (15 cm)",
        durationSec: 9,
        visual: "conduit-slack",
        headline: "Sempre deixe 15 cm de sobra técnica em cada caixa 4x2",
        calloutBadge: "Facilita ligação e futuras manutenções",
        narration: "Ao finalizar a puxada, nunca corte os fios rentes à parede! Deixe cerca de 15 centímetros de sobra dobrados em sanfona dentro da caixa 4x2. Isso permite conectar a tomada com conforto e trocar o módulo no futuro.",
        caption: "15 cm de sobra técnica dentro da caixa 4x2 = instalação limpa e fácil de manter.",
      },
      {
        id: "a3-s5",
        chapterTitle: "5. Pratique no Simulador!",
        durationSec: 7,
        visual: "conduit-pull",
        headline: "Teste essa passagem no Simulador Borne por Borne",
        calloutBadge: "Disponível no módulo Borne a Borne",
        narration: "Agora que você conhece a técnica real da escadinha e da sobra técnica, abra o Simulador Borne por Borne aqui no app para ver a animação completa passo a passo!",
        caption: "Pratique a passagem com guia no Simulador Borne por Borne.",
      },
    ],
  },
  {
    id: "aula-04-tomada-borne",
    number: "AULA 04",
    title: "Instalação de Tomada NBR 14136 Borne por Borne (10A e 20A)",
    subtitle: "Posição exata de Neutro, Terra e Fase, aperto com chave 1000V e teste com multímetro.",
    category: "Instalações",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m3-l2"],
    scenes: [
      {
        id: "a4-s1",
        chapterTitle: "1. Desenergização NR-10",
        durationSec: 9,
        visual: "outlet-nr10",
        headline: "Passo Zero: desligue o disjuntor e confirme 0,0 V~",
        calloutBadge: "Regra de Ouro NR-10",
        narration: "Antes de tocar em qualquer fio dentro da caixa 4x2, desligue o disjuntor das tomadas no QDC, sinalize para ninguém religar e confirme ausência de tensão com o multímetro na escala de Tensão Alternada.",
        caption: "Sempre desligue o disjuntor e confirme 0,0 V~ antes de iniciar a montagem.",
      },
      {
        id: "a4-s2",
        chapterTitle: "2. Polaridade Padrão NBR 14136",
        durationSec: 11,
        visual: "outlet-front",
        headline: "Olhando a tomada de frente (terra abaixo): N à esquerda, F à direita",
        calloutBadge: "Esquerda = Neutro (Azul) | Centro = Terra (Verde) | Direita = Fase",
        narration: "Olhe a tomada de frente com o pino central do terra voltado para baixo. Pela padronização técnica brasileira: o Neutro azul-claro entra no borne esquerdo, o Terra verde-amarelo no borne central e a Fase no borne direito.",
        caption: "Vista frontal (terra abaixo): Neutro à esquerda, Terra no centro, Fase à direita.",
      },
      {
        id: "a4-s3",
        chapterTitle: "3. Aperto Borne por Borne",
        durationSec: 10,
        visual: "outlet-bornes",
        headline: "Aperte firme com chave isolada 1000V e faça o 'teste do puxão'",
        calloutBadge: "Borne frouxo = tomada derretida!",
        narration: "Insira o cobre decapado até o fundo do borne sem deixar cobre exposto para fora. Aperte cada parafuso com firmeza usando chave isolada de 1000 Volts e dê um puxão leve em cada fio para confirmar que não escapa.",
        caption: "Cobre totalmente alojado no borne + aperto firme + teste do puxão leve.",
      },
      {
        id: "a4-s4",
        chapterTitle: "4. Diferença entre 10A e 20A",
        durationSec: 9,
        visual: "outlet-front",
        headline: "Tomada 10A (furo 4,0 mm) vs Tomada 20A (furo 4,8 mm)",
        calloutBadge: "Micro-ondas, Air Fryer e Secador = 20A!",
        narration: "Aparelhos de maior potência como micro-ondas, air fryer e secador de cabelo possuem plugue mais grosso de 20 Amperes. Nunca use adaptadores baratos: instale tomada de 20A em circuito dimensionado para 20A.",
        caption: "Use tomada 20A (furo 4,8 mm) para cargas altas; jamais use benjamins.",
      },
      {
        id: "a4-s5",
        chapterTitle: "5. Teste Final com Multímetro",
        durationSec: 9,
        visual: "outlet-test",
        headline: "Religue e valide: F-N ≈ 127V | F-T ≈ 127V | N-T ≈ 0V",
        calloutBadge: "Entrega Técnica Profissional",
        narration: "Com o espelho fixado e o disjuntor religado, meça na escala V~: Fase e Neutro devem marcar aproximadamente 127 Volts, Fase e Terra também cerca de 127 Volts, e Neutro para Terra próximo de zero Volt. Serviço entregue com padrão de excelência!",
        caption: "Teste final: F-N ~127V • F-T ~127V • N-T ~0V (em rede 127V).",
      },
    ],
  },
  {
    id: "aula-05-interruptor",
    number: "AULA 05",
    title: "Interruptor Simples e Paralelo: Por que Nunca Cortar o Neutro",
    subtitle: "Domine o esquema completo de iluminação segura, retorno e Three-Way.",
    category: "Instalações",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m3-l1"],
    scenes: [
      {
        id: "a5-s1",
        chapterTitle: "1. Ligação Correta na Fase",
        durationSec: 11,
        visual: "switch-safe",
        headline: "A Fase entra no borne central do interruptor e sai como Retorno",
        calloutBadge: "Neutro vai DIRETO na rosca lateral da lâmpada",
        narration: "Em um circuito de iluminação seguro, o fio Fase sai do disjuntor de 10 Amperes e vai até o borne central do interruptor. Do borne lateral sai o fio Retorno até o pino central do fundo do soquete. O Neutro azul-claro vai direto na rosca lateral da lâmpada.",
        caption: "Fase → Interruptor → Retorno (fundo do soquete) | Neutro direto na rosca.",
      },
      {
        id: "a5-s2",
        chapterTitle: "2. O Perigo de Cortar o Neutro",
        durationSec: 11,
        visual: "switch-danger-neutral",
        headline: "Interruptor no Neutro = risco de choque e LED piscando apagado!",
        calloutBadge: "ERRO GRAVE — Evite sempre!",
        narration: "Se o interruptor cortar o Neutro, a Fase continua chegando direto na lâmpada mesmo com o botão desligado! O cliente leva choque ao trocar a lâmpada, e lâmpadas LED ficam piscando fracas a noite inteira.",
        caption: "Cortar o Neutro mantém o soquete energizado mesmo com a luz apagada!",
      },
      {
        id: "a5-s3",
        chapterTitle: "3. Interruptor Paralelo (Three-Way)",
        durationSec: 11,
        visual: "switch-threeway",
        headline: "Acenda na porta e apague na cama com dois interruptores de 3 bornes",
        calloutBadge: "2 Retornos Paralelos ligam os bornes laterais",
        narration: "No sistema paralelo ou Three-Way, usamos dois interruptores de três bornes. A Fase entra no pino central do primeiro interruptor. Os dois pinos laterais ligam diretamente aos dois pinos laterais do segundo interruptor. E do pino central do segundo sai o Retorno para a lâmpada.",
        caption: "Three-Way: Fase no comum 1 → 2 retornos paralelos → Comum 2 vai à lâmpada.",
      },
      {
        id: "a5-s4",
        chapterTitle: "4. Cabo Mínimo e Disjuntor",
        durationSec: 8,
        visual: "switch-safe",
        headline: "Circuito independente com cabo 1,5 mm² e disjuntor 10A Curva B",
        calloutBadge: "NBR 5410: Luz separada das tomadas",
        narration: "Sempre separe a iluminação das tomadas em circuitos independentes, usando cabo mínimo de 1,5 milímetros quadrados e disjuntor de 10 Amperes Curva B.",
        caption: "Circuito exclusivo de iluminação garante que você não fique no escuro se uma tomada cair.",
      },
      {
        id: "a5-s5",
        chapterTitle: "5. Prática Borne por Borne",
        durationSec: 7,
        visual: "switch-safe",
        headline: "Agora monte este circuito no Simulador Borne por Borne!",
        calloutBadge: "Aula 05 Concluída • +80 XP",
        narration: "Vá ao Simulador Borne por Borne e pratique a conexão exata da Fase, Retorno e Neutro no interruptor e no soquete!",
        caption: "Reforce o aprendizado montando o interruptor no Simulador Borne por Borne.",
      },
    ],
  },
  {
    id: "aula-06-qdc-completo",
    number: "AULA 06",
    title: "Montagem Completa do QDC: Geral, DPS, IDR 30mA e Barramentos",
    subtitle: "A sequência profissional de montagem no trilho DIN sem erros de neutro.",
    category: "Quadros (QDC)",
    level: "Intermediário",
    xp: 80,
    lessonIds: ["m5-l1", "m4-l1"],
    scenes: [
      {
        id: "a6-s1",
        chapterTitle: "1. Encaixe no Trilho DIN 35mm",
        durationSec: 10,
        visual: "qdc-din",
        headline: "Ordem lógica no trilho: Geral → DPS → IDR → Circuitos + Reserva",
        calloutBadge: "Deixe 20% a 30% de espaço livre (Reserva)",
        narration: "Um quadro de distribuição profissional começa pela disposição limpa no trilho DIN de 35 milímetros: primeiro o Disjuntor Geral, depois os módulos de DPS, em seguida o IDR de 30 miliamperes e então os disjuntores dos circuitos, deixando sempre módulos de reserva.",
        caption: "Sequência limpa: Entrada → Geral → DPS → IDR → Disjuntores Parciais + Reserva.",
      },
      {
        id: "a6-s2",
        chapterTitle: "2. Ligação do DPS Classe II",
        durationSec: 10,
        visual: "qdc-dps",
        headline: "DPS desvia raios e surtos direto para o Barramento Terra (PE)",
        calloutBadge: "Cabos curtos (máx. 50 cm somados)",
        narration: "O DPS é ligado em paralelo após o Disjuntor Geral, conectando fases e neutro ao barramento de aterramento verde com cabos os mais curtos e retos possíveis para escoar surtos atmosféricos com máxima eficiência.",
        caption: "DPS ligado entre Fases/Neutro e Barramento Terra PE com cabos curtos.",
      },
      {
        id: "a6-s3",
        chapterTitle: "3. Regra Crítica do IDR (DR 30mA)",
        durationSec: 11,
        visual: "qdc-idr",
        headline: "NUNCA misture o Neutro de antes do IDR com o de depois!",
        calloutBadge: "Neutro Pós-DR isolado no Barramento Azul",
        narration: "Atenção ao erro número um em quadros novos: a Fase e o Neutro entram no topo do IDR e saem por baixo. O Neutro que sai do IDR vai para um barramento azul exclusivo dos circuitos protegidos. Se encostar no neutro de entrada ou no terra, o IDR desarma na hora!",
        caption: "Fase e Neutro passam pelo IDR → Neutro alimenta barramento azul exclusivo pós-DR.",
      },
      {
        id: "a6-s4",
        chapterTitle: "4. Barramento Pente e Circuitos",
        durationSec: 10,
        visual: "qdc-circuits",
        headline: "Distribua as fases com Barramento Pente e anilhas de identificação",
        calloutBadge: "C1 Luz 10A | C2 TUG 20A | C3 Chuveiro 32A",
        narration: "Use barramento pente isolado para alimentar os disjuntores parciais sem improvisar pontes de fio. Identifique cada circuito com etiqueta clara e aperte todos os bornes com chave isolada.",
        caption: "Barramento pente + terminais ilhós + etiquetas = QDC seguro e profissional.",
      },
      {
        id: "a6-s5",
        chapterTitle: "5. Teste do Botão 'T' do IDR",
        durationSec: 8,
        visual: "qdc-idr",
        headline: "Energize, meça tensões e pressione o botão 'T' do IDR!",
        calloutBadge: "Se desarmar no 'T', o mecanismo está OK",
        narration: "Após conferir cada aperto, religue o disjuntor geral e pressione o botão T do IDR. Ele deve desarmar instantaneamente. Oriente o cliente a fazer esse teste uma vez por mês!",
        caption: "Teste o botão 'T' do IDR na entrega da obra e oriente o cliente a testar mensalmente.",
      },
    ],
  },
  {
    id: "aula-07-multimetro",
    number: "AULA 07",
    title: "Multímetro Digital na Prática: Tensão, Continuidade e Diagnóstico",
    subtitle: "Aprenda a escolher cada escala corretamente e nunca queime seu instrumento.",
    category: "Medição",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m1-l3", "m6-l1"],
    scenes: [
      {
        id: "a7-s1",
        chapterTitle: "1. Conhecendo as Escalas",
        durationSec: 10,
        visual: "multi-scales",
        headline: "V~ (Alternada), V= (Contínua), Ω (Resistência) e 🔊 (Continuidade)",
        calloutBadge: "Ponta Preta sempre no COM | Vermelha em VΩmA",
        narration: "No multímetro digital, a ponta preta vai sempre no borne COM e a vermelha no borne V-Ohm. Para tomadas e quadros residenciais usamos V com til (tensão alternada). Para pilhas e baterias usamos V com traço contínuo.",
        caption: "Rede residencial = V~ (CA) | Baterias/Fontes = V= (CC) | Cabos desligados = Ω / 🔊.",
      },
      {
        id: "a7-s2",
        chapterTitle: "2. Medindo Tensão na Tomada",
        durationSec: 10,
        visual: "multi-vac",
        headline: "Escala V~ (600V): leitura limpa de 127V ou 220V",
        calloutBadge: "Dedos sempre atrás da barreira de proteção",
        narration: "Selecione V~ em uma faixa acima da tensão esperada, como 600 Volts, mantenha os dedos atrás da aba isolante das pontas de prova e toque os terminais. Uma rede saudável de 127 Volts marcará entre 117 e 133 Volts.",
        caption: "Segure as pontas atrás da barreira protetora e selecione faixa acima de 250V~.",
      },
      {
        id: "a7-s3",
        chapterTitle: "3. O Erro que Queima o Multímetro",
        durationSec: 11,
        visual: "multi-ohm-danger",
        headline: "NUNCA meça Resistência (Ω) ou Continuidade (🔊) em circuito ligado!",
        calloutBadge: "RISCO DE ARCO ELÉTRICO E QUEIMA",
        narration: "Regra vital de segurança: as escalas de Resistência e Continuidade injetam uma pequena tensão da bateria do próprio multímetro. Se você encostar em uma tomada ligada, vai queimar o fusível e pode causar arco elétrico!",
        caption: "Ω e Continuidade (🔊) SOMENTE com o circuito 100% DESENERGIZADO!",
      },
      {
        id: "a7-s4",
        chapterTitle: "4. Achando Curto e Cabo Rompido",
        durationSec: 10,
        visual: "multi-scales",
        headline: "Com o disjuntor desligado: 0,2 Ω = Curto | OL = Circuito Aberto",
        calloutBadge: "Diagnóstico Científico sem Adivinhação",
        narration: "Com o disjuntor desligado e aparelhos fora da tomada, medir cerca de zero Ohm entre Fase e Neutro prova curto-circuito. Já testar ponta a ponta de um fio e ler OL mostra que o cabo está rompido por dentro.",
        caption: "0,2 Ω entre Fase e Neutro (desligado) = Curto-circuito | OL = Cabo aberto.",
      },
      {
        id: "a7-s5",
        chapterTitle: "5. Treine no Jogo Caça-Defeitos!",
        durationSec: 8,
        visual: "multi-vac",
        headline: "Use o multímetro em 6 chamados reais no Jogo Caça-Defeitos",
        calloutBadge: "Aula 07 Concluída • +80 XP",
        narration: "Coloque esse conhecimento em ação agora mesmo no Jogo Caça-Defeitos em Campo aqui no Eletricista Pro AI!",
        caption: "Aplique V~, Ω e 🔊 nos 6 chamados práticos do Jogo Caça-Defeitos.",
      },
    ],
  },
  {
    id: "aula-08-nr10",
    number: "AULA 08",
    title: "Segurança NR-10 e Desenergização: O Protocolo que Salva Vidas",
    subtitle: "Os 6 passos oficiais da NR-10 (item 10.5) e EPIs obrigatórios do eletricista.",
    category: "Segurança NR-10",
    level: "Iniciante",
    xp: 80,
    lessonIds: ["m4-l2", "m6-l1"],
    scenes: [
      {
        id: "a8-s1",
        chapterTitle: "1. Por que a NR-10 Existe?",
        durationSec: 10,
        visual: "nr10-steps",
        headline: "Eletricidade não tem cheiro nem cor — respeito técnico salva vidas",
        calloutBadge: "30 mA já podem ser fatais ao coração",
        narration: "A Norma Regulamentadora número 10 existe para que todo eletricista volte inteiro para casa todos os dias. Uma corrente de apenas 30 a 50 miliamperes atravessando o tórax já pode causar fibrilação cardíaca.",
        caption: "Nunca subestime 127V ou 220V: procedimento correto elimina o risco.",
      },
      {
        id: "a8-s2",
        chapterTitle: "2. Passos 1, 2 e 3 da Desenergização",
        durationSec: 11,
        visual: "nr10-steps",
        headline: "1) Seccionar → 2) Bloquear → 3) Constatar Ausência de Tensão",
        calloutBadge: "NR-10 Item 10.5.1 — Sequência Obrigatória",
        narration: "A sequência da NR-10 nunca muda: primeiro, desligue o disjuntor. Segundo, bloqueie e sinalize para que ninguém religue enquanto você trabalha. Terceiro, teste a ausência de tensão com instrumento validado!",
        caption: "Desligar + Bloquear/Sinalizar + Testar 0V (Regra Testa-Verifica-Testa).",
      },
      {
        id: "a8-s3",
        chapterTitle: "3. Regra Testa-Verifica-Testa",
        durationSec: 10,
        visual: "multi-vac",
        headline: "Confirme que seu multímetro funciona ANTES e DEPOIS de medir 0V",
        calloutBadge: "Evite falsas leituras por bateria fraca",
        narration: "Como ter certeza de que o 0 Volt no visor não é um cabo rompido no multímetro? Teste o aparelho em uma tomada sabidamente energizada, depois teste o circuito desligado, e teste novamente na fonte energizada!",
        caption: "Testa em ponto vivo → Verifica 0V no circuito → Testa de novo em ponto vivo.",
      },
      {
        id: "a8-s4",
        chapterTitle: "4. EPIs e Zero Adornos Metálicos",
        durationSec: 10,
        visual: "nr10-epi",
        headline: "Calçado isolante, óculos, ferramentas 1000V e SEM anéis ou correntes",
        calloutBadge: "Anel metálico + curto = queimadura severa",
        narration: "Retire sempre anéis, relógios, pulseiras e correntes metálicas antes de qualquer serviço elétrico. Utilize calçado isolante sem biqueira de aço, óculos de proteção e ferramentas com isolação certificada de 1000 Volts.",
        caption: "Zero adornos metálicos + calçado isolante + ferramentas certificadas IEC 60900 (1000V).",
      },
      {
        id: "a8-s5",
        chapterTitle: "5. Eletricista Profissional Seguro",
        durationSec: 8,
        visual: "nr10-epi",
        headline: "Segurança não atrasa o serviço — ela define o verdadeiro profissional!",
        calloutBadge: "Curso em Vídeo Concluído • +80 XP",
        narration: "Parabéns por concluir esta aula! Aplicar a ABNT NBR 5410 e a NR-10 em cada tomada e cada quadro é o que diferencia um curioso de um Eletricista Pro.",
        caption: "Parabéns! Você domina o protocolo de segurança que protege você e seus clientes.",
      },
    ],
  },
];
