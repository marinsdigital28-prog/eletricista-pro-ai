export interface DiagnosticSymptom {
  id: string;
  label: string;
  shortDesc: string;
  severity: "normal" | "atencao" | "critico";
  immediateAction: string;
  followUpQuestions: { id: string; question: string; options: string[] }[];
  probableCauses: {
    title: string;
    likelihood: "Alta" | "Média" | "Possível";
    explanation: string;
    safeVerification: string;
    proOnlyMeasurement: string;
    resolutionSteps: string[];
    requiredMaterials: string[];
  }[];
  restrictedNotice: string;
}

export const DIAGNOSTIC_SYMPTOMS: DiagnosticSymptom[] = [
  {
    id: "cheiro-queimado",
    label: "Cheiro de queimado ou tomada esquentando",
    shortDesc: "Aquecimento anormal, plástico derretendo, faísca ou odor acre.",
    severity: "critico",
    immediateAction:
      "ALERTA DE RISCO DE INCÊNDIO: Desligue imediatamente o aparelho e o disjuntor correspondente (ou disjuntor geral se houver fumaça no quadro). Não tente religar antes de inspeção técnica!",
    followUpQuestions: [
      { id: "onde", question: "Onde está o cheiro ou aquecimento?", options: ["Em uma tomada específica", "No quadro de distribuição (QDC)", "No chuveiro ou teto", "Em uma extensão/benjamim"] },
      { id: "carga", question: "Qual equipamento estava ligado no momento?", options: ["Chuveiro / Torneira elétrica", "Micro-ondas / Air Fryer / Forno", "Ar-condicionado / Aquecedor", "Vários aparelhos no mesmo ponto"] },
      { id: "sinal", question: "Há escurecimento, derretimento ou chiado?", options: ["Sim, visível", "Apenas cheiro e calor", "Não consegui ver ainda"] },
    ],
    probableCauses: [
      {
        title: "Mau contato em borne, emenda frouxa ou tomada desgastada",
        likelihood: "Alta",
        explanation: "Conexões frouxas aumentam a resistência elétrica no ponto de contato. Pelo Efeito Joule (P = R × I²), esse ponto aquece rapidamente e carboniza o plástico e o cobre.",
        safeVerification: "Com o disjuntor DESLIGADO e ausência de tensão confirmada, inspecionar visualmente sinais de derretimento, cobre escurecido ou parafusos frouxos.",
        proOnlyMeasurement: "Medição de corrente real com alicate amperímetro e termografia no ponto sob carga (restrito a profissional autorizado NR-10).",
        resolutionSteps: [
          "Manter circuito desenergizado e bloqueado.",
          "Substituir a tomada/conector carbonizado por peça nova de corrente compatível (10A ou 20A).",
          "Cortar trecho de fio ressecado/oxidado e refazer conexão com conector adequado ou terminal ilhós.",
          "Verificar se a carga exige circuito exclusivo (TUE).",
        ],
        requiredMaterials: ["Tomada 2P+T 20A NBR 14136", "Conector a mola ou porcelana dimensionado", "Cabo flexível na seção correta"],
      },
      {
        title: "Sobrecarga em cabo subdimensionado ou adaptador (T / benjamim)",
        likelihood: "Alta",
        explanation: "Ligar aparelhos de alta potência em tomada de 10A ou em fios finos faz o condutor aquecer acima de 70°C, derretendo a isolação.",
        safeVerification: "Somar as potências (W) dos equipamentos ligados naquele circuito e conferir a seção do cabo e corrente do disjuntor.",
        proOnlyMeasurement: "Medição de corrente no QDC e verificação de coordenação Ib ≤ In ≤ Iz.",
        resolutionSteps: [
          "Eliminar definitivamente adaptadores/benjamins em cargas de alta potência.",
          "Separar equipamentos em circuitos dedicados (TUE) corretamente dimensionados.",
        ],
        requiredMaterials: ["Cabo 2,5 mm² ou 4,0 mm²", "Disjuntor DIN compatível", "Tomada 20A"],
      },
    ],
    restrictedNotice: "Não abra quadros energizados nem toque em tomadas derretidas. Em caso de fumaça ativa, desligue o disjuntor geral se for seguro alcançar e acione emergência/profissional.",
  },
  {
    id: "disjuntor-desarmando",
    label: "Disjuntor desarmando (chuveiro, cozinha ou geral)",
    shortDesc: "Desarma instantaneamente ao ligar ou após alguns minutos de uso.",
    severity: "atencao",
    immediateAction:
      "NUNCA aumente o valor do disjuntor (ex.: trocar 20A por 32A) para 'parar de cair'. O disjuntor está protegendo os fios contra incêndio!",
    followUpQuestions: [
      { id: "tempo", question: "Quando o disjuntor desarma?", options: ["Instantaneamente ao tentar ligar", "Depois de 2 a 15 minutos ligado", "Apenas quando ligo dois aparelhos juntos", "Aleatoriamente mesmo sem muita carga"] },
      { id: "equip", question: "Qual circuito/aparelho está envolvido?", options: ["Chuveiro elétrico", "Tomadas da cozinha", "Ar-condicionado", "Disjuntor Geral da casa"] },
      { id: "idade", question: "O disjuntor parece quente ao toque na tampa externa ou é muito antigo?", options: ["Sim, antigo ou aquece", "É novo (DIN)", "Não sei informar"] },
    ],
    probableCauses: [
      {
        title: "Sobrecarga térmica (corrente acima da capacidade do circuito)",
        likelihood: "Alta",
        explanation: "Quando o desarme ocorre após alguns minutos (ou ao ligar 2 aparelhos juntos), o disparador térmico do disjuntor atuou porque a soma das correntes excedeu o limite seguro.",
        safeVerification: "Somar a potência (W) dos aparelhos daquele circuito e dividir pela tensão (127V ou 220V) para comparar com a corrente do disjuntor.",
        proOnlyMeasurement: "Medição com alicate amperímetro no condutor fase do circuito no QDC (profissional autorizado).",
        resolutionSteps: [
          "Redistribuir os equipamentos em circuitos independentes.",
          "Se for circuito dedicado (ex.: chuveiro 7500W em cabo 4mm²), redimensionar CABO + DISJUNTOR juntos segundo NBR 5410.",
        ],
        requiredMaterials: ["Cabo dimensionado conforme NBR 5410", "Disjuntor DIN coordenado ao novo cabo"],
      },
      {
        title: "Curto-circuito no cabo, tomada ou resistência queimada",
        likelihood: "Média",
        explanation: "Se o disjuntor desarma no exato milissegundo em que é acionado (com estalo), existe contato direto entre fase e neutro/terra ou equipamento em curto.",
        safeVerification: "Desplugar TODOS os aparelhos daquele circuito (com disjuntor desligado). Se continuar desarmando, o defeito está na fiação/instalação.",
        proOnlyMeasurement: "Teste de continuidade e resistência de isolação (megômetro) com circuito totalmente desenergizado.",
        resolutionSteps: [
          "Isolar o equipamento defeituoso ou localizar o ponto de esmagamento/curto na fiação desenergizada.",
          "Substituir o trecho de cabo danificado.",
        ],
        requiredMaterials: ["Cabo novo", "Conectores certificados"],
      },
      {
        title: "Mau contato no borne do disjuntor ou disjuntor fatigado",
        likelihood: "Possível",
        explanation: "Parafuso frouxo no borne do disjuntor gera calor extra que engana o disparador bimetálico interno, fazendo-o desarmar abaixo da corrente nominal.",
        safeVerification: "Após desenergização total do quadro por profissional, checar aperto dos bornes e sinais de oxidação.",
        proOnlyMeasurement: "Inspeção com torqueamento adequado e medição de corrente de operação.",
        resolutionSteps: [
          "Com o quadro totalmente desenergizado, refazer pontas com terminal ilhós, reapertar bornes e substituir disjuntor danificado por modelo de MESMA especificação.",
        ],
        requiredMaterials: ["Terminais ilhós", "Disjuntor DIN equivalente"],
      },
    ],
    restrictedNotice: "Reaperto de bornes e medições dentro do QDC devem ser feitos com o ramal de entrada desenergizado e por profissional qualificado.",
  },
  {
    id: "dr-desarmando",
    label: "DR (IDR) está desarmando",
    shortDesc: "O dispositivo diferencial residual desliga a energia da casa ou de um grupo.",
    severity: "atencao",
    immediateAction:
      "NUNCA remova ou faça 'jamper' no DR! Ele está detectando fuga de corrente (≥ 30 mA) que pode causar choque fatal ou desperdício de energia.",
    followUpQuestions: [
      { id: "momento", question: "Quando o DR costuma desarmar?", options: ["Ao ligar o chuveiro elétrico", "Ao ligar geladeira, máquina ou micro-ondas", "Em dias de chuva / umidade", "Não permanece armado nem com circuitos desligados"] },
      { id: "obra", question: "Houve instalação nova ou reforma recente?", options: ["Sim, mexeram no quadro ou tomadas", "Não, funcionava antes e começou agora"] },
    ],
    probableCauses: [
      {
        title: "Fuga de corrente em resistência blindada/chuveiro ou eletrodoméstico úmido",
        likelihood: "Alta",
        explanation: "Chuveiros antigos, cabos em eletrodutos alagados ou motores com isolação degradada deixam escapar pequena corrente para a terra, fazendo o DR atuar corretamente.",
        safeVerification: "Desligar os disjuntores parciais no quadro e religar um por um para identificar qual circuito dispara o DR.",
        proOnlyMeasurement: "Ensaio de resistência de isolação (megômetro 500V) com circuito desenergizado e alicate de corrente de fuga.",
        resolutionSteps: [
          "Identificar o circuito ou aparelho específico com fuga.",
          "Secar/substituir cabos em eletroduto úmido ou reparar o eletrodoméstico defeituoso.",
        ],
        requiredMaterials: ["Cabos novos isolados", "Caixa hermética IP65 (para áreas externas)"],
      },
      {
        title: "Neutro compartilhado ou invertido antes/depois do DR (erro de montagem)",
        likelihood: "Média",
        explanation: "Se o neutro de um circuito protegido pelo DR encostar no barramento de neutro geral ou no terra, o DR detecta desequilíbrio instantâneo.",
        safeVerification: "Verificar no diagrama do quadro se cada circuito protegido pelo DR utiliza exclusivamente o barramento de neutro pós-DR.",
        proOnlyMeasurement: "Teste de continuidade neutro-terra com circuito totalmente desenergizado.",
        resolutionSteps: [
          "Separar os barramentos de neutro (pré-DR e pós-DR) e corrigir retornos cruzados entre circuitos.",
        ],
        requiredMaterials: ["Barramento de neutro isolado adicional", "Anilhas de identificação"],
      },
    ],
    restrictedNotice: "Testes internos no QDC e medições de isolação exigem desenergização completa e técnico qualificado (NR-10).",
  },
  {
    id: "luz-piscando",
    label: "Luzes piscando ou diminuindo quando motor/bomba liga",
    shortDesc: "Oscilação de luminosidade em um cômodo ou na casa inteira.",
    severity: "atencao",
    immediateAction:
      "Oscilação intensa na casa inteira (com luzes ficando muito fortes e outras fracas) pode indicar NEUTRO ROMPIDO — desligue eletrônicos sensíveis imediatamente para evitar queima!",
    followUpQuestions: [
      { id: "escopo", question: "Acontece em uma lâmpada, um cômodo ou na casa toda?", options: ["Apenas uma lâmpada LED", "Um cômodo específico", "Na casa inteira quando bomba/chuveiro liga", "Algumas luzes ficam fortes demais e outras fracas"] },
      { id: "interr", question: "A lâmpada LED fica fracamente acesa mesmo com o interruptor desligado?", options: ["Sim, fica 'piscando' apagada", "Não, só pisca ligada"] },
    ],
    probableCauses: [
      {
        title: "Queda de tensão excessiva ou neutro com mau contato",
        likelihood: "Alta",
        explanation: "Quando uma bomba ou chuveiro dá partida em um ramal fino ou com conexão frouxa no neutro/fase principal, a tensão cai bruscamente e faz as luzes enfraquecerem.",
        safeVerification: "Observar se o sintoma coincide exatamente com o acionamento de uma carga pesada (bomba, chuveiro, ar).",
        proOnlyMeasurement: "Medição de tensão (V~) no QDC em repouso e sob carga por profissional autorizado.",
        resolutionSteps: [
          "Verificar conexões do ramal de entrada e barramento de neutro (com circuito desenergizado).",
          "Separar a bomba/chuveiro em circuito independente com cabo corretamente dimensionado.",
        ],
        requiredMaterials: ["Cabo de alimentação adequado", "Conectores/terminais", "Disjuntor exclusivo para bomba"],
      },
      {
        title: "Interruptor seccionando o neutro ou driver LED defeituoso",
        likelihood: "Média",
        explanation: "Se a lâmpada LED pisca mesmo desligada, frequentemente o interruptor está cortando o neutro em vez da fase (ou há indução em paralelo).",
        safeVerification: "Testar outra lâmpada sabidamente boa no mesmo bocal (com disjuntor desligado).",
        proOnlyMeasurement: "Identificação de fase/neutro no interruptor e correção da polaridade com circuito desenergizado.",
        resolutionSteps: [
          "Corrigir ligação do interruptor para interromper exclusivamente a FASE.",
        ],
        requiredMaterials: ["Lâmpada LED certificada", "Conectores"],
      },
    ],
    restrictedNotice: "Suspeita de neutro rompido na entrada da concessionária oferece risco de sobretensão (até 220V em tomadas 127V): acione a concessionária e um profissional.",
  },
  {
    id: "chuveiro-nao-esquenta",
    label: "Chuveiro não esquenta ou esquenta pouco",
    shortDesc: "Água sai fria ou morna mesmo na posição inverno.",
    severity: "normal",
    immediateAction: "Desligue o disjuntor do chuveiro ANTES de abrir a tampa do espalhador ou tocar em fios no teto.",
    followUpQuestions: [
      { id: "disj", question: "O disjuntor do chuveiro está ligado?", options: ["Sim, ligado normalmente", "Desarmou", "Não sei qual é"] },
      { id: "tensao", question: "O chuveiro é novo (acabou de ser trocado)?", options: ["Sim, acabou de instalar", "Não, já funcionava antes"] },
    ],
    probableCauses: [
      {
        title: "Resistência queimada ou diafragma interno sem pressão d'água",
        likelihood: "Alta",
        explanation: "A resistência pode ter se rompido (especialmente se o chuveiro foi ligado sem encher de água antes) ou baixa pressão não aciona o contato interno.",
        safeVerification: "Com o disjuntor DESLIGADO, inspecionar se a resistência está rompida e verificar se o registro abre com boa vazão.",
        proOnlyMeasurement: "Teste de continuidade da resistência (em Ω) com o chuveiro totalmente desconectado da rede.",
        resolutionSteps: [
          "Com disjuntor desligado, substituir pela resistência original de MESMA tensão (127V ou 220V) e potência.",
          "Antes de religar o disjuntor, deixar água fria correr pelo chuveiro por 20 segundos para preencher a câmara!",
        ],
        requiredMaterials: ["Resistência original compatível", "Conector de porcelana ou Wago 41A"],
      },
      {
        title: "Chuveiro 220V instalado em rede 127V (ou queda de tensão)",
        likelihood: "Média",
        explanation: "Um chuveiro 220V ligado em 127V entrega apenas cerca de 1/3 da potência (fica morno/frio).",
        safeVerification: "Conferir na etiqueta do chuveiro se a tensão bate com a tensão do circuito.",
        proOnlyMeasurement: "Medição de tensão V~ nos terminais de alimentação por profissional autorizado.",
        resolutionSteps: [
          "Substituir o chuveiro pelo modelo da tensão correta do imóvel ou adequar o circuito se o imóvel for bifásico.",
        ],
        requiredMaterials: ["Chuveiro compatível com a tensão do circuito"],
      },
    ],
    restrictedNotice: "Água + eletricidade = risco elevado. Nunca abra o chuveiro com o disjuntor ligado.",
  },
  {
    id: "tomada-parou",
    label: "Tomada parou de funcionar",
    shortDesc: "Equipamento não liga em uma tomada específica ou grupo de tomadas.",
    severity: "normal",
    immediateAction: "Teste o aparelho em outra tomada para confirmar se o defeito é na tomada ou no aparelho. Desligue o disjuntor antes de abrir qualquer espelho.",
    followUpQuestions: [
      { id: "quantas", question: "Quantas tomadas pararam?", options: ["Apenas uma tomada", "Várias tomadas do mesmo cômodo", "Todas as tomadas da casa"] },
      { id: "quadro", question: "Algum disjuntor ou o DR está desarmado no quadro?", options: ["Todos estão ligados", "Um disjuntor está desarmado", "O DR está desarmado"] },
    ],
    probableCauses: [
      {
        title: "Fio solto no borne da tomada ou na caixa de passagem anterior",
        likelihood: "Alta",
        explanation: "Em tomadas ligadas em derivação, um único parafuso solto em uma tomada interrompe a alimentação dela e de todas as seguintes.",
        safeVerification: "Com o disjuntor DESLIGADO e ausência de tensão verificada, abrir o espelho e verificar se há condutor solto ou rompido.",
        proOnlyMeasurement: "Verificação de tensão fase-neutro e fase-terra com multímetro ou testador de tomadas (profissional).",
        resolutionSteps: [
          "Com circuito desenergizado, refazer a derivação usando conectores a mola (evitando emendar vários fios no mesmo borne da tomada).",
          "Substituir tomada se os contatos internos estiverem frouxos.",
        ],
        requiredMaterials: ["Tomada 2P+T NBR 14136", "Conectores de derivação"],
      },
    ],
    restrictedNotice: "Sempre confirme ausência de tensão antes de mexer no interior de caixas 4x2.",
  },
];
