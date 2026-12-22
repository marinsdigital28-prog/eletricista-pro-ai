export interface ProfessorAnswer {
  topic: string;
  simpleExplanation: string;
  technicalExplanation: string;
  diagramType: "ohm" | "wire_colors" | "dr_dps" | "lighting_circuit" | "breaker_curve" | "qdc_flow" | "grounding";
  realExample: string;
  practicalApplication: string;
  commonErrors: string[];
  safetyNotes: string[];
}

export const PROFESSOR_KNOWLEDGE: { keywords: string[]; answer: ProfessorAnswer }[] = [
  {
    keywords: ["neutro", "fase", "terra", "cor", "cores", "fio azul", "fio verde"],
    answer: {
      topic: "Por que existe fio Fase, Neutro e Terra?",
      simpleExplanation:
        "Para a eletricidade fazer uma lâmpada acender, ela precisa de um caminho de ida e um caminho de volta — como uma pista de mão dupla. A FASE é o caminho que traz a pressão elétrica (tensão) e o NEUTRO é o caminho de volta que fecha o circuito. Já o TERRA (fio verde) é a saída de emergência que só entra em ação se houver uma falha ou choque.",
      technicalExplanation:
        "Em sistemas CA monofásicos (ex.: 127 V), a fase possui potencial alternado em relação ao neutro aterrado no transformador. O neutro fecha a malha de corrente de retorno. O condutor de proteção (PE) conecta massas metálicas ao aterramento (esquemas TN-S ou TT da NBR 5410) garantindo baixa impedância para atuação do DR e proteção contra choques indiretos.",
      diagramType: "wire_colors",
      realExample: "Na tomada da sua sala (127 V), o pino da direita recebe a Fase (vermelho/preto), o da esquerda recebe o Neutro (azul-claro) e o pino central recebe o Terra (verde).",
      practicalApplication: "Identificar corretamente fase, neutro e terra evita curtos na montagem, evita choque ao trocar lâmpadas e garante o funcionamento do DR.",
      commonErrors: ["Cortar o neutro no interruptor em vez da fase", "Juntar neutro e terra dentro da tomada", "Usar fio azul como fase"],
      safetyNotes: ["Nunca assuma que um fio é neutro apenas pela cor em casas antigas — teste sempre!", "Nunca remova o fio terra de eletrodomésticos."],
    },
  },
  {
    keywords: ["dr", "idr", "dps", "diferença", "surto", "raio", "choque"],
    answer: {
      topic: "Qual a diferença entre Disjuntor, DR (IDR) e DPS?",
      simpleExplanation:
        "Pense em 3 guarda-costas com missões diferentes no seu quadro elétrico: o DISJUNTOR protege os fios (contra excesso de aparelhos e curto-circuito); o DR protege VOCÊ e sua família (desliga na hora se alguém levar choque); o DPS protege seus APARELHOS (desvia raios e picos de energia da rua para o terra).",
      technicalExplanation:
        "O disjuntor termomagnético (NBR NM 60898) atua por sobrecorrente (sobrecarga térmica e curto magnético). O IDR (NBR NM 61008) mede o somatório vetorial das correntes de fase e neutro via transformador toroidal e desarma com fuga ≥ 30 mA. O DPS Classe II (NBR IEC 61643) contém varistores que conduzem surtos transitórios para o barramento PE.",
      diagramType: "dr_dps",
      realExample: "Se cair um raio perto da rede da rua, o DPS absorve o pico salvando sua TV. Se um fio desencapado encostar na carcaça da máquina de lavar, o DR desarma em milissegundos salvando quem tocar nela.",
      practicalApplication: "Todo QDC moderno residencial deve conter os três dispositivos coordenados: Disjuntor Geral + DPS + IDR + Disjuntores Parciais.",
      commonErrors: ["Achar que disjuntor comum impede choque elétrico", "Retirar o DR porque desarmou", "Instalar DPS sem fio terra"],
      safetyNotes: ["Jamais elimine o DR ou o DPS. Se o DR está desarmando, existe uma fuga de corrente real que precisa ser corrigida."],
    },
  },
  {
    keywords: ["desarma", "desarmando", "caindo", "sobrecarga", "curto", "disjuntor"],
    answer: {
      topic: "Por que o disjuntor desarma? (Sobrecarga vs Curto-Circuito)",
      simpleExplanation:
        "O disjuntor não desarma 'por teimosia' — ele desarma para impedir que os fios dentro da parede derretam e peguem fogo! Se desarma depois de alguns minutos de uso, normalmente há aparelhos demais ligados juntos (SOBRECARGA). Se desarma com estalo no instante em que você liga, provavelmente há dois fios encostando (CURTO-CIRCUITO).",
      technicalExplanation:
        "O disparo térmico (bimetálico) atua por sobrecorrente sustentada (Ib > In), obedecendo à curva tempo-corrente do disjuntor. O disparo magnético (bobina) atua instantaneamente quando a corrente atinge múltiplos de In (Curva B: 3–5× In; Curva C: 5–10× In), típico de curto-circuito. Mau contato no borne também gera calor parasita que provoca desarme precoce.",
      diagramType: "breaker_curve",
      realExample: "Ligar micro-ondas (1400W) e air fryer (1500W) juntos na mesma tomada de 127V puxa 22,8 A — o disjuntor de 20 A desarma em poucos minutos para proteger o fio de 2,5 mm².",
      practicalApplication: "Identificar o tempo até o desarme ajuda o eletricista a diferenciar sobrecarga, curto-circuito ou mau contato sem trocar peças à toa.",
      commonErrors: ["Trocar o disjuntor por um maior (ex.: 20A → 32A) sem trocar o cabo", "Travar a alavanca do disjuntor (inútil e perigoso — o mecanismo interno desarma mesmo assim)"],
      safetyNotes: ["NUNCA aumente a amperagem do disjuntor sem redimensionar o cabo conforme ABNT NBR 5410."],
    },
  },
  {
    keywords: ["paralelo", "three-way", "three way", "interruptor", "lâmpada", "iluminação"],
    answer: {
      topic: "Como funciona um circuito de iluminação paralelo (Three-Way)?",
      simpleExplanation:
        "O interruptor paralelo permite acender uma lâmpada na entrada do corredor e apagar lá no final (ou acender na porta do quarto e apagar deitado na cama). Ele usa dois interruptores especiais de 3 parafusos ligados entre si por dois fios chamados 'retornos paralelos'.",
      technicalExplanation:
        "A fase (vinda do disjuntor de iluminação, cabo mínimo 1,5 mm²) entra no borne comum (central) do Interruptor 1. Os dois bornes laterais do Interruptor 1 conectam-se diretamente aos dois bornes laterais do Interruptor 2. Do borne comum do Interruptor 2 sai o fio de retorno único até o ponto de luz, onde o neutro fecha o circuito.",
      diagramType: "lighting_circuit",
      realExample: "Escadas de sobrados, corredores compridos e quartos de casal são os locais clássicos para interruptores paralelos.",
      practicalApplication: "Oferece conforto ao cliente e valoriza muito o serviço de instalação residencial.",
      commonErrors: ["Ligar fase nos dois interruptores em vez de usar retornos paralelos (risco de curto!)", "Interromper o neutro no interruptor"],
      safetyNotes: ["Desligue o disjuntor de iluminação e verifique ausência de tensão antes de conectar os interruptores."],
    },
  },
  {
    keywords: ["quadro", "qdc", "montar", "montagem", "barramento", "trilho"],
    answer: {
      topic: "Como funciona a montagem organizada de um Quadro de Distribuição (QDC)?",
      simpleExplanation:
        "O Quadro de Distribuição é o 'coração' elétrico da casa. A energia entra primeiro no Disjuntor Geral, passa pela proteção contra raios (DPS), entra no protetor contra choques (DR) e depois se divide em caminhos organizados (circuitos) — um para luzes, outro para tomadas, outro exclusivo para o chuveiro.",
      technicalExplanation:
        "Conforme ABNT NBR 5410, o QDC deve respeitar coordenação entre cabos e disjuntores, separação de barramentos de Neutro (pré e pós-DR) e Terra (PE), identificação individual de todos os circuitos, uso de barramento pente e terminais tubulares (ilhós), mantendo reserva técnica de 20% a 30% de módulos DIN.",
      diagramType: "qdc_flow",
      realExample: "Você pode simular e visualizar um quadro completo com diagrama unifilar e multifilar agora mesmo no módulo 'Montar Quadro' aqui no aplicativo!",
      practicalApplication: "Um quadro limpo, identificado e com reserva técnica reduz falhas, facilita manutenção futura e demonstra alto profissionalismo.",
      commonErrors: ["Misturar neutros do DR com circuitos fora do DR", "Fazer 'ponte' com fios soltos sem barramento pente", "Não deixar módulos livres de reserva"],
      safetyNotes: ["Jamais monte ou altere um quadro com o ramal de entrada energizado. Bloqueie o disjuntor do medidor e valide ausência de tensão (NR-10)."],
    },
  },
  {
    keywords: ["ohm", "potência", "watts", "corrente", "tensão", "cabo", "fio", "bitola"],
    answer: {
      topic: "Como calcular a corrente (Lei de Ohm) e escolher o cabo certo?",
      simpleExplanation:
        "Para descobrir quantos Amperes um aparelho puxa, basta dividir a Potência (Watts) pela Tensão (Volts): I = P ÷ V. Mas atenção: só esse número NÃO basta para escolher o fio! Também precisamos olhar o comprimento do fio (queda de tensão), a temperatura do local e quantos circuitos passam juntos no mesmo conduíte.",
      technicalExplanation:
        "A corrente de projeto Ib = P / (V × FP) (ou P / (√3 × V × FP) em trifásico) deve ser corrigida pelos fatores de temperatura (Tabela 40 NBR 5410) e agrupamento (Tabela 42). A seção escolhida (Tabela 36) precisa respeitar a seção mínima normativa (Tabela 47: 1,5 mm² luz / 2,5 mm² força), limitar queda de tensão a ≤ 4% e coordenar com o disjuntor (Ib ≤ In ≤ Iz).",
      diagramType: "ohm",
      realExample: "Um chuveiro de 5.500 W em 220 V puxa 25 A. Em 15 metros sem agrupamento, um cabo de 4 mm² (32 A) + disjuntor 32 A atende; mas se o percurso tiver 45 metros ou 4 circuitos juntos, o cabo precisará subir para 6 mm²!",
      practicalApplication: "Use o módulo 'Dimensionar Fios e Disjuntores' do aplicativo para calcular automaticamente todos esses fatores da NBR 5410.",
      commonErrors: ["Decorar tabelas fixas ('chuveiro sempre usa 4mm') ignorando tensão 127V, distância e agrupamento"],
      safetyNotes: ["Subdimensionar cabos causa aquecimento silencioso dentro dos eletrodutos e risco severo de incêndio."],
    },
  },
  {
    keywords: ["aterramento", "haste", "terra", "choque no registro", "formigamento"],
    answer: {
      topic: "Como funciona o aterramento elétrico?",
      simpleExplanation:
        "O aterramento liga as partes metálicas dos equipamentos e o barramento verde do quadro a hastes de cobre fincadas na terra. Se algum fio escapar e energizar a carcaça da geladeira ou a água do chuveiro, a eletricidade prefere correr pelo fio terra para o solo e dispara o DR, evitando que passe pelo seu corpo.",
      technicalExplanation:
        "A NBR 5410 exige aterramento funcional e de proteção com equipotencialização principal (BEP) em esquemas TN-S, TN-C-S ou TT. O condutor de proteção (PE) deve ser contínuo, na cor verde ou verde-amarelo, e jamais seccionado por disjuntor ou interruptor.",
      diagramType: "grounding",
      realExample: "Sentir 'choquinho' ao abrir o registro metálico do chuveiro é o sintoma clássico de falta de aterramento ou aterramento desconectado.",
      practicalApplication: "Garante a eficácia real do DR (contra choques) e do DPS (contra queima por raios).",
      commonErrors: ["Ligar o fio terra no neutro dentro da tomada", "Usar prego na parede ou cano d'água como terra"],
      safetyNotes: ["Nunca elimine o aterramento de um circuito. Em caso de choque em registro/carcaça, desligue o circuito imediatamente."],
    },
  },
];

export function matchProfessorAnswer(question: string): ProfessorAnswer {
  const q = question.toLowerCase();
  let best = PROFESSOR_KNOWLEDGE[0];
  let bestScore = 0;

  for (const item of PROFESSOR_KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best.answer;
}
