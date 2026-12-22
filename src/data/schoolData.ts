export interface GlossaryTerm {
  term: string;
  meaning: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SchoolLesson {
  id: string;
  title: string;
  durationMin: number;
  xp: number;
  diagramType:
    | "ohm"
    | "wire_colors"
    | "ac_dc"
    | "breaker_curve"
    | "dr_dps"
    | "lighting_circuit"
    | "tug_tue"
    | "grounding"
    | "qdc_flow"
    | "diagnostic_flow";
  simpleExplanation: string;
  realExample: string;
  whenUsed: string;
  commonErrors: string[];
  safetyNotes: string[];
  glossary: GlossaryTerm[];
  quiz: QuizQuestion;
  practicalExercise: {
    scenario: string;
    prompt: string;
    choices: { label: string; isCorrect: boolean; feedback: string }[];
  };
}

export interface SchoolModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  level: "Iniciante" | "Intermediário" | "Avançado";
  lessons: SchoolLesson[];
}

export const SCHOOL_MODULES: SchoolModule[] = [
  {
    id: "mod-01",
    number: "MÓDULO 01",
    title: "Fundamentos da Eletricidade",
    subtitle: "Do absoluto zero: tensão, corrente, resistência, potência, CA/CC e Lei de Ohm.",
    level: "Iniciante",
    lessons: [
      {
        id: "m1-l1",
        title: "Tensão (V), Corrente (A), Resistência (Ω) e Lei de Ohm",
        durationMin: 8,
        xp: 100,
        diagramType: "ohm",
        simpleExplanation:
          "Imagine uma caixa d'água ligada a um cano. A Tensão (Volts - V) é a pressão que empurra a eletricidade. A Corrente (Amperes - A) é a quantidade de elétrons passando pelo fio por segundo. A Resistência (Ohms - Ω) é o estreitamento do cano que dificulta essa passagem. A Lei de Ohm liga essas três grandezas: V = R × I.",
        realExample:
          "Um chuveiro de 5.500 W ligado em 220 V puxa 25 Amperes (I = P / V = 5500 / 220). Se fosse ligado em 127 V com a mesma potência, puxaria 43,3 A — quase o dobro de corrente, exigindo fios muito mais grossos!",
        whenUsed:
          "Em absolutamente todo trabalho elétrico: para escolher o fio correto, dimensionar o disjuntor e descobrir por que um equipamento não funciona ou desarma o quadro.",
        commonErrors: [
          "Confundir Volts (tensão) com Watts (potência) ao comprar um aparelho.",
          "Achar que a tensão sozinha define a grossura do fio — na verdade quem aquece o fio é a CORRENTE (Amperes).",
        ],
        safetyNotes: [
          "Mesmo tensões residenciais comuns (127 V ou 220 V) podem ser fatais dependendo da corrente que atravessa o corpo.",
          "Nunca toque em condutores sem confirmar ausência de tensão com instrumento adequado.",
        ],
        glossary: [
          { term: "Tensão (V)", meaning: "Diferença de potencial elétrico que impulsiona a corrente; medida em Volts." },
          { term: "Corrente (A)", meaning: "Fluxo ordenado de elétrons em um condutor; medida em Amperes." },
          { term: "Potência (W)", meaning: "Energia consumida ou transformada por segundo (P = V × I); medida em Watts." },
        ],
        quiz: {
          question: "Um ferro de passar de 1.270 W ligado em uma tomada de 127 V consome qual corrente aproximada?",
          options: ["5 A", "10 A", "20 A", "32 A"],
          correctIndex: 1,
          explanation: "Pela fórmula I = P / V, temos 1270 / 127 = 10 Amperes.",
        },
        practicalExercise: {
          scenario: "Um cliente quer instalar um aquecedor de 2.200 W em 220 V e pergunta se uma tomada comum de 10 A aguenta no limite.",
          prompt: "Qual é a análise técnica correta?",
          choices: [
            {
              label: "A corrente é 10 A exatos (2200 / 220), ficando no limite máximo da tomada de 10 A; recomenda-se tomada de 20 A ou circuito dedicado para evitar aquecimento.",
              isCorrect: true,
              feedback: "Perfeito! Trabalhar continuamente em 100% do limite de uma tomada de 10 A gera aquecimento por mau contato. Tomada de 20 A oferece folga térmica segura.",
            },
            {
              label: "Pode usar adaptador (benjamim) em qualquer tomada de 10 A sem problema.",
              isCorrect: false,
              feedback: "Errado e perigoso! Adaptadores aumentam a resistência de contato e causam derretimento e incêndio.",
            },
          ],
        },
      },
      {
        id: "m1-l2",
        title: "Fase, Neutro e Condutor de Proteção (Terra) — Cores NBR 5410",
        durationMin: 7,
        xp: 100,
        diagramType: "wire_colors",
        simpleExplanation:
          "Em um circuito residencial comum: a FASE traz o potencial elétrico da rede; o NEUTRO fecha o caminho de retorno para a corrente circular; e o TERRA (PE) não conduz corrente no uso normal — ele é a rota de escape de segurança que desvia fugas elétricas para o solo e faz o DR atuar.",
        realExample:
          "Ao abrir uma caixa de tomada padrão NBR 5410, você identifica imediatamente: fio AZUL-CLARO é o Neutro, fio VERDE (ou verde-amarelo) é o Terra, e o fio VERMELHO/PRETO/BRANCO é a Fase.",
        whenUsed:
          "Na montagem de quadros, ligação de tomadas, interruptores, luminárias e durante qualquer manutenção elétrica.",
        commonErrors: [
          "Usar fio azul-claro como fase ou retorno de interruptor.",
          "Ligar o pino do terra junto com o neutro dentro da tomada (o perigoso 'aterramento falso').",
          "Interromper o neutro no interruptor em vez da fase, deixando a lâmpada energizada mesmo apagada.",
        ],
        safetyNotes: [
          "Nunca confie apenas na cor do fio em instalações antigas — sempre teste antes de tocar!",
          "Nunca elimine o condutor terra de um equipamento metálico ou chuveiro.",
        ],
        glossary: [
          { term: "Fase", meaning: "Condutor energizado que apresenta tensão em relação ao neutro e à terra." },
          { term: "Neutro (N)", meaning: "Condutor de retorno aterrado na origem, sempre na cor azul-claro (NBR 5410)." },
          { term: "Condutor de Proteção (PE)", meaning: "Fio terra (verde ou verde-amarelo) dedicado à segurança contra choques." },
        ],
        quiz: {
          question: "Segundo a ABNT NBR 5410, qual cor é obrigatória para identificar o condutor Neutro?",
          options: ["Verde", "Azul-claro", "Vermelho", "Preto"],
          correctIndex: 1,
          explanation: "A NBR 5410 (item 6.1.5.3.1) determina a cor azul-claro exclusivamente para o condutor neutro.",
        },
        practicalExercise: {
          scenario: "Você abre um interruptor antigo e vê que o eletricista anterior colocou o interruptor cortando o fio neutro.",
          prompt: "Qual é o risco dessa ligação e como corrigir?",
          choices: [
            {
              label: "Mesmo com a luz apagada, o soquete da lâmpada continua energizado pela fase, causando risco de choque ao trocar a lâmpada. O interruptor deve sempre seccionar a FASE.",
              isCorrect: true,
              feedback: "Correto! A fase entra no interruptor e sai como 'retorno' até a lâmpada; o neutro vai direto para a lâmpada.",
            },
            {
              label: "Não há problema nenhum, desde que a lâmpada apague.",
              isCorrect: false,
              feedback: "Incorreto! Cortar o neutro mantém tensão perigosa no bocal da lâmpada.",
            },
          ],
        },
      },
      {
        id: "m1-l3",
        title: "Corrente Alternada (CA) vs Corrente Contínua (CC)",
        durationMin: 6,
        xp: 90,
        diagramType: "ac_dc",
        simpleExplanation:
          "Na Corrente Contínua (CC ou DC), os elétrons fluem sempre em um único sentido — é o que sai de pilhas, baterias de carro, painéis solares e carregadores de celular. Na Corrente Alternada (CA ou AC), o sentido muda 60 vezes por segundo no Brasil (60 Hz) — é a energia que chega nas tomadas da casa.",
        realExample:
          "Sua tomada entrega 127 V ou 220 V em CA (60 Hz). A fonte do seu notebook converte essa CA em ~19 V CC para carregar a bateria com segurança.",
        whenUsed:
          "Ao escolher a escala correta no multímetro (V~ para tomadas residenciais, V= para baterias e fontes eletrônicas).",
        commonErrors: [
          "Medir tomada residencial com o multímetro na escala de tensão contínua (V=), lendo 0 V e achando que o circuito está desligado!",
        ],
        safetyNotes: [
          "Medir CA na escala errada dá falsa leitura de circuito desenergizado — erro gravíssimo de segurança.",
        ],
        glossary: [
          { term: "Frequência (Hz)", meaning: "Número de ciclos completos por segundo na corrente alternada (60 Hz no Brasil)." },
          { term: "CA / AC", meaning: "Corrente Alternada, símbolo ~ no multímetro." },
          { term: "CC / DC", meaning: "Corrente Contínua, símbolo ⎓ no multímetro." },
        ],
        quiz: {
          question: "Qual símbolo você deve selecionar no multímetro para medir a tensão de uma tomada residencial?",
          options: ["V= (Tensão Contínua)", "V~ (Tensão Alternada)", "Ω (Resistência)", "Continuidade (Bipe)"],
          correctIndex: 1,
          explanation: "A rede elétrica residencial é em Corrente Alternada (V~).",
        },
        practicalExercise: {
          scenario: "Um aprendiz colocou o multímetro em Ω (resistência) para medir uma tomada ligada na rede.",
          prompt: "O que pode acontecer?",
          choices: [
            {
              label: "Pode queimar o fusível interno, danificar o multímetro ou causar arco elétrico. A escala de Ω só deve ser usada em circuitos TOTALMENTE DESENERGIZADOS.",
              isCorrect: true,
              feedback: "Exato! Resistência e continuidade nunca se medem em circuito energizado.",
            },
            {
              label: "Ele apenas vai ler 127 Ω na tela.",
              isCorrect: false,
              feedback: "Não! Medir tensão na escala de resistência danifica o instrumento e oferece risco ao operador.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "mod-02",
    number: "MÓDULO 02",
    title: "Materiais e Componentes Elétricos",
    subtitle: "Cabos, eletrodutos, tomadas, interruptores, disjuntores, DR, DPS e barramentos.",
    level: "Iniciante",
    lessons: [
      {
        id: "m2-l1",
        title: "Disjuntor, DR (IDR) e DPS — Cada um protege uma coisa diferente!",
        durationMin: 9,
        xp: 120,
        diagramType: "dr_dps",
        simpleExplanation:
          "Muita gente confunde os três dispositivos do quadro, mas cada um tem um papel único: o DISJUNTOR protege os fios contra sobrecarga e curto-circuito; o DR (IDR 30mA) protege PESSOAS contra choques elétricos e fugas de corrente; o DPS protege EQUIPAMENTOS contra surtos de tensão (raios e manobras na rede).",
        realExample:
          "Se uma criança encostar em um fio descascado, o disjuntor de 20 A NÃO vai desarmar (pois 0,05 A já pode ser fatal). Quem desarma em milissegundos e salva a vida é o DR de 30 mA!",
        whenUsed:
          "Na montagem e revisão de todo Quadro de Distribuição (QDC) residencial ou predial conforme ABNT NBR 5410.",
        commonErrors: [
          "Achar que o disjuntor comum protege contra choque elétrico.",
          "Retirar o DR porque 'estava desarmando' — quando o DR desarma, ele está avisando que existe fuga de corrente perigosa na instalação!",
          "Instalar DPS sem condutor de aterramento (PE) eficiente.",
        ],
        safetyNotes: [
          "Nunca elimine o DR ou o DPS para 'resolver' um desarme. Investigue a causa real da fuga ou surto.",
          "Teste o botão 'T' do DR mensalmente para verificar seu disparo mecânico.",
        ],
        glossary: [
          { term: "IDR / DR", meaning: "Interruptor Diferencial Residual — detecta fuga de corrente (30 mA) e desliga o circuito." },
          { term: "DPS", meaning: "Dispositivo de Proteção contra Surtos — desvia picos de tensão (raios) para o terra." },
          { term: "Barramento", meaning: "Peça condutora de cobre/latão usada para distribuir fases, neutro ou terra de forma organizada." },
        ],
        quiz: {
          question: "Qual dispositivo é projetado especificamente para proteger pessoas contra choque elétrico por fuga de corrente?",
          options: ["Disjuntor termomagnético", "DPS Classe II", "Interruptor Diferencial Residual (DR / IDR 30mA)", "Barramento pente"],
          correctIndex: 2,
          explanation: "O DR de alta sensibilidade (≤ 30 mA) detecta pequenas fugas de corrente e desliga o circuito antes que o choque seja fatal.",
        },
        practicalExercise: {
          scenario: "Um cliente reclama que o DR desarma toda vez que liga a máquina de lavar roupas e pede para você 'tirar o DR do quadro'.",
          prompt: "Qual é a conduta técnica e segura?",
          choices: [
            {
              label: "Recusar a remoção do DR, explicar que ele está protegendo a família contra choque, e investigar fuga de corrente na máquina, tomada ou cabos úmidos.",
              isCorrect: true,
              feedback: "Excelente conduta profissional! Remover proteção é grave violação de segurança.",
            },
            {
              label: "Remover o DR e deixar apenas o disjuntor de 20 A.",
              isCorrect: false,
              feedback: "Jamais! O disjuntor de 20 A não protege contra choques elétricos.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "mod-03",
    number: "MÓDULO 03",
    title: "Instalações Residenciais na Prática",
    subtitle: "Iluminação, tomadas TUG/TUE, chuveiro, ar-condicionado, cozinha e banheiro.",
    level: "Intermediário",
    lessons: [
      {
        id: "m3-l1",
        title: "Circuitos de Iluminação e Interruptor Simples/Paralelo",
        durationMin: 8,
        xp: 110,
        diagramType: "lighting_circuit",
        simpleExplanation:
          "A iluminação deve ter circuito independente das tomadas (NBR 5410). Assim, se um aparelho na tomada desarmar o disjuntor, você não fica no escuro! A fase passa pelo disjuntor de iluminação, entra no interruptor e segue como 'retorno' até a lâmpada; o neutro vai direto à lâmpada.",
        realExample:
          "Em um corredor ou quarto, usa-se interruptor paralelo (three-way) com dois interruptores ligados por dois fios chamados 'retornos paralelos', permitindo acender na porta e apagar ao lado da cama.",
        whenUsed:
          "Em todos os projetos residenciais, reformas e manutenção de pontos de luz.",
        commonErrors: [
          "Misturar tomadas e iluminação no mesmo circuito em instalações novas.",
          "Usar fio menor que 1,5 mm² para iluminação (proibido pela Tabela 47 da NBR 5410).",
        ],
        safetyNotes: [
          "Desligue o disjuntor de iluminação e teste ausência de tensão antes de trocar luminárias ou interruptores.",
        ],
        glossary: [
          { term: "Retorno", meaning: "Condutor que sai do interruptor e leva a fase chaveada até a lâmpada." },
          { term: "Three-Way (Paralelo)", meaning: "Sistema com dois interruptores de 3 bornes que comandam a mesma lâmpada de dois locais." },
        ],
        quiz: {
          question: "Qual é a seção mínima de condutor de cobre exigida pela NBR 5410 para circuitos de iluminação?",
          options: ["0,75 mm²", "1,0 mm²", "1,5 mm²", "2,5 mm²"],
          correctIndex: 2,
          explanation: "Conforme Tabela 47 da NBR 5410, a seção mínima para circuitos de iluminação é 1,5 mm².",
        },
        practicalExercise: {
          scenario: "Você vai montar a iluminação de uma sala com 6 spots LED de 12 W cada (total 72 W) em 127 V.",
          prompt: "Qual cabo mínimo de cobre e disjuntor são indicados segundo a NBR 5410?",
          choices: [
            {
              label: "Cabo de 1,5 mm² (mínimo normativo) e disjuntor DIN 10 A Curva B.",
              isCorrect: true,
              feedback: "Correto! Mesmo com baixa potência (72 W), nunca usamos seção abaixo de 1,5 mm² em circuitos de iluminação.",
            },
            {
              label: "Cabo paralelo de 0,75 mm² porque LED consome pouco.",
              isCorrect: false,
              feedback: "Incorreto! A NBR 5410 exige mínimo mecânico e elétrico de 1,5 mm² para circuitos de iluminação.",
            },
          ],
        },
      },
      {
        id: "m3-l2",
        title: "Tomadas TUG vs TUE e Circuitos Dedicados (Chuveiro, Cozinha, Ar)",
        durationMin: 8,
        xp: 120,
        diagramType: "tug_tue",
        simpleExplanation:
          "TUG significa Tomada de Uso Geral (carregadores, TV, ventilador, abajur). TUE significa Tomada/Ponto de Uso Específico — um circuito exclusivo, direto do quadro, para equipamentos com corrente acima de 10 A ou alta potência, como chuveiro elétrico, ar-condicionado, forno elétrico e micro-ondas.",
        realExample:
          "A cozinha precisa de circuitos separados das tomadas dos quartos, pois equipamentos como micro-ondas, air fryer e cafeteira ligados juntos facilmente ultrapassam 20 A.",
        whenUsed:
          "Ao dividir os circuitos de uma residência para evitar quedas constantes de disjuntores e aquecimento de cabos.",
        commonErrors: [
          "Ligar chuveiro elétrico em tomada comum (proibido! Deve usar conector adequado como porcelana/Wago dimensionado ou ligação direta sem plugue).",
          "Colocar cozinha, lavanderia e quartos no mesmo disjuntor de 20 A.",
        ],
        safetyNotes: [
          "Cozinhas, banheiros, lavanderias e áreas externas DEVEM ter proteção por DR de 30 mA (NBR 5410).",
        ],
        glossary: [
          { term: "TUG", meaning: "Tomada de Uso Geral (padrão 10 A ou 20 A para equipamentos móveis)." },
          { term: "TUE", meaning: "Ponto de Uso Específico com circuito dedicado saindo direto do QDC." },
        ],
        quiz: {
          question: "Qual equipamento abaixo EXIGE circuito exclusivo (TUE) saindo direto do quadro de distribuição?",
          options: ["Abajur de mesa", "Carregador de celular", "Chuveiro elétrico de 5.500 W", "Roteador Wi-Fi"],
          correctIndex: 2,
          explanation: "Equipamentos fixos de alta potência (> 10 A), como chuveiros, exigem circuito exclusivo (TUE).",
        },
        practicalExercise: {
          scenario: "Um cliente quer ligar uma Air Fryer (1.500 W) e um Micro-ondas (1.400 W) juntos na mesma tomada de 10 A em 127 V.",
          prompt: "Qual é a corrente total e o diagnóstico?",
          choices: [
            {
              label: "Total 2.900 W em 127 V = 22,8 A! Excede em mais do dobro a tomada de 10 A. Precisa separar circuitos e usar tomadas de 20 A.",
              isCorrect: true,
              feedback: "Perfeito! 2900 / 127 = 22,8 A. Ligar os dois na mesma tomada derrete os pinos e pode iniciar incêndio.",
            },
            {
              label: "Funciona normalmente se usar um T (benjamim) reforçado.",
              isCorrect: false,
              feedback: "Perigoso! Nenhum adaptador resolve sobrecarga de corrente.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "mod-04",
    number: "MÓDULO 04",
    title: "Proteção e Aterramento Elétrico",
    subtitle: "Curvas B, C e D, sobrecarga vs curto-circuito, aterramento TN-S / TT e equipotencialização.",
    level: "Intermediário",
    lessons: [
      {
        id: "m4-l1",
        title: "Curvas de Disparo (B, C, D), Sobrecarga e Curto-Circuito",
        durationMin: 8,
        xp: 120,
        diagramType: "breaker_curve",
        simpleExplanation:
          "Um disjuntor termomagnético tem duas proteções internas: o disparador TÉRMICO (lento, protege contra sobrecarga — corrente um pouco acima do normal por muito tempo) e o disparador MAGNÉTICO (instantâneo, protege contra curto-circuito). A Curva (B, C ou D) define qual pico instantâneo ele tolera na partida: Curva B (3 a 5× In) para iluminação e chuveiros; Curva C (5 a 10× In) para tomadas e motores/ar-condicionado; Curva D (10 a 20× In) para grandes motores industriais.",
        realExample:
          "Um motor de geladeira ou ar-condicionado dá um pequeno pico de corrente ao ligar. Se usar Curva B muito justa, pode desarmar na partida; por isso usa-se Curva C.",
        whenUsed:
          "Na especificação correta de cada disjuntor do quadro de distribuição.",
        commonErrors: [
          "Trocar um disjuntor de 20 A que está desarmando por um de 32 A mantendo o fio de 2,5 mm² — isso destrói a proteção do cabo!",
        ],
        safetyNotes: [
          "A regra de ouro da NBR 5410: Ib ≤ In ≤ Iz (Corrente da carga ≤ Disjuntor ≤ Capacidade do cabo).",
        ],
        glossary: [
          { term: "Sobrecarga", meaning: "Corrente acima do limite nominal por tempo prolongado, aquecendo o cabo." },
          { term: "Curto-circuito", meaning: "Contato direto de baixa resistência entre fases ou fase-neutro, gerando corrente altíssima." },
          { term: "Icn (kA)", meaning: "Capacidade de interrupção em curto-circuito (ex.: 3 kA, 4,5 kA, 6 kA)." },
        ],
        quiz: {
          question: "Qual curva de disjuntor DIN é mais indicada para um circuito de tomadas de uso geral (TUG) e ar-condicionado residencial?",
          options: ["Curva B", "Curva C", "Curva D", "Qualquer curva sem critério"],
          correctIndex: 1,
          explanation: "A Curva C (5 a 10× In) suporta pequenas correntes de partida de eletrodomésticos, bombas e ar-condicionado.",
        },
        practicalExercise: {
          scenario: "Um cabo de 2,5 mm² (capacidade corrigida 21 A) está alimentando um circuito cujo disjuntor de 20 A desarma com frequência.",
          prompt: "Posso trocar o disjuntor para 32 A para parar de desarmar?",
          choices: [
            {
              label: "NUNCA! Um disjuntor de 32 A deixará passar até 32 A em um cabo que só suporta 21 A, derretendo a isolação e causando incêndio. É preciso dividir as cargas ou redimensionar o cabo.",
              isCorrect: true,
              feedback: "Correto! O disjuntor protege o CABO. Sempre respeite Ib ≤ In ≤ Iz.",
            },
            {
              label: "Sim, se o disjuntor for de boa marca.",
              isCorrect: false,
              feedback: "Errado! A marca não altera o limite térmico do cabo de 2,5 mm².",
            },
          ],
        },
      },
      {
        id: "m4-l2",
        title: "Aterramento Elétrico e Equipotencialização",
        durationMin: 7,
        xp: 110,
        diagramType: "grounding",
        simpleExplanation:
          "O aterramento cria um caminho seguro de baixa resistência para o solo usando hastes de cobre interligadas ao Barramento de Equipotencialização Principal (BEP) no quadro. Ele garante o funcionamento correto do DPS e do DR e reduz diferenças de potencial perigosas em carcaças metálicas.",
        realExample:
          "Se um fio fase se soltar dentro da geladeira e encostar na carcaça metálica, o fio terra desvia essa fuga e faz o DR desarmar imediatamente antes que alguém leve um choque ao abrir a porta.",
        whenUsed:
          "Em todas as instalações novas ou reformas (obrigatório pela NBR 5410).",
        commonErrors: [
          "Cravar uma única haste fina sem medição nem conexão ao BEP.",
          "Usar o ferro da janela ou cano d'água como aterramento.",
        ],
        safetyNotes: [
          "Nunca interrompa o condutor de proteção (PE) com disjuntores ou interruptores.",
        ],
        glossary: [
          { term: "BEP", meaning: "Barramento de Equipotencialização Principal — ponto que une todas as massas e o aterramento." },
          { term: "TN-S / TT", meaning: "Esquemas de aterramento normatizados pela ABNT NBR 5410." },
        ],
        quiz: {
          question: "O condutor terra (PE) deve passar por dentro de um disjuntor para ser desligado?",
          options: ["Sim, sempre", "Não — o condutor de proteção NUNCA deve ser seccionado por disjuntor", "Apenas em chuveiros", "Apenas em 220 V"],
          correctIndex: 1,
          explanation: "O condutor de proteção (PE) deve ser contínuo e jamais ser interrompido por dispositivos de seccionamento.",
        },
        practicalExercise: {
          scenario: "Ao tocar na torneira metálica do banheiro com o chuveiro ligado, o morador sente um formigamento (choque leve).",
          prompt: "Qual é a causa mais provável?",
          choices: [
            {
              label: "Ausência ou falha no aterramento do chuveiro associada à falta de proteção DR (ou fuga na resistência). Deve-se interromper o uso e verificar aterramento e DR.",
              isCorrect: true,
              feedback: "Correto! Formigamento no registro é sinal clássico de fuga de corrente sem aterramento/DR adequados.",
            },
            {
              label: "É normal em chuveiros de alta potência.",
              isCorrect: false,
              feedback: "Nunca é normal sentir choque! É um sinal de risco elétrico.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "mod-05",
    number: "MÓDULO 05",
    title: "Projetos, Plantas e Quadros (QDC)",
    subtitle: "Leitura de plantas, diagramas unifilar/multifilar e organização de quadros.",
    level: "Avançado",
    lessons: [
      {
        id: "m5-l1",
        title: "Sequência Lógica de Montagem de um Quadro de Distribuição (QDC)",
        durationMin: 9,
        xp: 140,
        diagramType: "qdc_flow",
        simpleExplanation:
          "Um QDC organizado segue uma ordem lógica clara: 1) Alimentação chega no Disjuntor Geral; 2) DPS conectado em paralelo protegendo fases/neutro contra surtos para o barramento PE; 3) Saída do Disjuntor Geral entra no IDR (DR); 4) Saída do IDR alimenta o barramento pente dos disjuntores parciais (circuitos) e o barramento de neutro protegido. Todos os circuitos recebem anilhas de identificação.",
        realExample:
          "Numa casa bifásica 127/220 V com 6 circuitos, usamos caixa de 16 ou 18 módulos DIN (com reserva técnica) contendo: 1 Geral 2P + 3 DPS + 1 IDR 2P + disjuntores dos circuitos + barramentos de Neutro e Terra.",
        whenUsed:
          "Em qualquer montagem, modernização ou troca de quadro elétrico residencial e predial.",
        commonErrors: [
          "Misturar neutros de circuitos protegidos pelo DR com neutros de fora do DR (faz o DR desarmar na hora!).",
          "Deixar pontas de fios soltas sem terminais ilhós ou sem aperto adequado nos bornes.",
          "Escolher caixa sem espaço reserva (fica apertado e aquece).",
        ],
        safetyNotes: [
          "Toda montagem de quadro deve ser feita com o ramal de entrada totalmente desenergizado e bloqueado no medidor.",
        ],
        glossary: [
          { term: "Diagrama Unifilar", meaning: "Desenho simplificado onde um único traço representa o caminho de vários condutores." },
          { term: "Diagrama Multifilar", meaning: "Desenho detalhado mostrando cada condutor (fase, neutro, terra) separadamente." },
          { term: "Trilho DIN", meaning: "Perfil metálico padronizado de 35 mm onde os disjuntores, DR e DPS são encaixados." },
        ],
        quiz: {
          question: "O que acontece se você ligar o neutro de um circuito protegido pelo DR no barramento de neutro ANTES do DR?",
          options: ["Nada muda", "O DR desarma imediatamente ao ligar a carga, pois detecta desequilíbrio de corrente", "A tensão dobra para 254 V", "O DPS queima"],
          correctIndex: 1,
          explanation: "O DR compara a corrente que sai pela fase com a que volta pelo neutro. Se o neutro não passar pelo DR, ele interpreta como fuga e desarma!",
        },
        practicalExercise: {
          scenario: "Seu projeto precisa de 11 módulos DIN ocupados (Geral + DPS + IDR + circuitos).",
          prompt: "Qual tamanho de caixa QDC você deve escolher segundo boas práticas da NBR 5410?",
          choices: [
            {
              label: "Caixa de 16 ou 18 módulos DIN, garantindo reserva técnica de 20% a 30% para dissipação térmica e futuras ampliações.",
              isCorrect: true,
              feedback: "Excelente! A reserva técnica evita superaquecimento e facilita futuras manutenções.",
            },
            {
              label: "Caixa de 12 módulos para economizar espaço na parede.",
              isCorrect: false,
              feedback: "Muito apertada! Fica sem margem de reserva normativa.",
            },
          ],
        },
      },
    ],
  },
  {
    id: "mod-06",
    number: "MÓDULO 06",
    title: "Diagnóstico de Defeitos Elétricos",
    subtitle: "Metodologia segura para investigar sobrecarga, curto, fuga, mau contato e queda de tensão.",
    level: "Avançado",
    lessons: [
      {
        id: "m6-l1",
        title: "Diferenciando Sobrecarga, Curto-Circuito, Fuga e Mau Contato",
        durationMin: 9,
        xp: 150,
        diagramType: "diagnostic_flow",
        simpleExplanation:
          "Cada defeito deixa uma pista clara: SOBRECARGA desarma o disjuntor depois de alguns minutos de uso (aquecimento lento); CURTO-CIRCUITO desarma instantaneamente com estalo ao ligar; FUGA DE CORRENTE desarma o DR (30 mA); MAU CONTATO gera aquecimento localizado em tomadas, bornes ou emendas, cheiro de plástico queimado e luzes piscando.",
        realExample:
          "Se o disjuntor do chuveiro desarma após 5 minutos de banho quente, é sobrecarga ou mau contato no borne. Se desarma no instante em que você liga o disjuntor mesmo com o chuveiro desligado, é curto-circuito no cabo.",
        whenUsed:
          "No atendimento técnico em campo para encontrar a causa raiz sem trocar peças no escuro.",
        commonErrors: [
          "Trocar o disjuntor sem verificar aperto dos bornes e estado da fiação.",
          "Ignorar cheiro de queimado ou tomada escurecida.",
        ],
        safetyNotes: [
          "Cheiro de queimado, fumaça ou chiado em tomada/quadro é RISCO DE INCÊNDIO: desligue o disjuntor correspondente imediatamente!",
          "Iniciantes não devem fazer medições em painéis energizados.",
        ],
        glossary: [
          { term: "Efeito Joule", meaning: "Aquecimento gerado pela passagem de corrente elétrica em uma resistência (muito intenso em maus contatos)." },
          { term: "Queda de Tensão", meaning: "Redução da tensão disponível na carga devido a cabos finos, longos ou conexões frouxas." },
        ],
        quiz: {
          question: "Um disjuntor desarma após 10 minutos que o forno elétrico e o micro-ondas estão ligados juntos. Qual é a causa mais provável?",
          options: ["Curto-circuito franco", "Sobrecarga térmica no circuito", "Atuação do DPS", "Falta de energia na rua"],
          correctIndex: 1,
          explanation: "O desarme após alguns minutos com cargas altas somadas é característico do disparador térmico por sobrecarga.",
        },
        practicalExercise: {
          scenario: "Um cliente diz que a tomada do micro-ondas está quente e com cheiro leve de plástico queimado.",
          prompt: "Qual é a primeira orientação imediata?",
          choices: [
            {
              label: "Desligar o equipamento e o disjuntor daquele circuito imediatamente (risco de incêndio por mau contato/sobrecarga) e inspecionar a tomada, cabos e conexões com o circuito desenergizado.",
              isCorrect: true,
              feedback: "Perfeito! Segurança em primeiro lugar: interromper imediatamente qualquer ponto em aquecimento.",
            },
            {
              label: "Continuar usando em potência baixa até o fim de semana.",
              isCorrect: false,
              feedback: "Altamente perigoso! Mau contato pode evoluir rapidamente para fogo.",
            },
          ],
        },
      },
    ],
  },
];
