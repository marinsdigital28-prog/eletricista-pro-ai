export type VideoCategory =
  | "Fundamentos"
  | "Quadros (QDC)"
  | "Proteção (DR e DPS)"
  | "Iluminação"
  | "Chuveiro & Tomadas"
  | "Multímetro"
  | "Diagnóstico"
  | "Segurança NR-10";

export interface TechnicalVideo {
  youtubeId: string;
  title: string;
  channel: string;
  category: VideoCategory;
  level: "Iniciante" | "Intermediário" | "Avançado";
  xp: number;
  lessonIds?: string[];
  takeaways: string[];
}

export const VIDEO_CATEGORIES: VideoCategory[] = [
  "Fundamentos",
  "Quadros (QDC)",
  "Proteção (DR e DPS)",
  "Iluminação",
  "Chuveiro & Tomadas",
  "Multímetro",
  "Diagnóstico",
  "Segurança NR-10",
];

// Todos os IDs abaixo foram verificados via YouTube oEmbed (HTTP 200)
export const VERIFIED_VIDEOS: TechnicalVideo[] = [
  {
    youtubeId: "qQCEnluIids",
    title: "Lei de Ohm — Fórmulas de resistência, corrente e tensão explicadas",
    channel: "Mundo da Elétrica",
    category: "Fundamentos",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m1-l1"],
    takeaways: ["Relação prática entre Volts, Amperes e Ohms", "Como calcular corrente a partir da potência", "Aplicação em circuitos residenciais"],
  },
  {
    youtubeId: "3u_bOg0h_ic",
    title: "Entenda Ohm, Watt e Volt em 9 minutos!",
    channel: "Engenharia Detalhada",
    category: "Fundamentos",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m1-l1", "m1-l3"],
    takeaways: ["Analogia visual clara de tensão, corrente e potência", "Como ler etiquetas de eletrodomésticos"],
  },
  {
    youtubeId: "u-LUzUwsHs0",
    title: "Como MONTAR um QUADRO de DISTRIBUIÇÃO 127V MONOFÁSICO",
    channel: "Engehall Elétrica",
    category: "Quadros (QDC)",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m5-l1", "m1-l2"],
    takeaways: ["Sequência real de montagem no trilho DIN", "Uso de terminais tubulares e barramento pente", "Separação de Neutro e Terra"],
  },
  {
    youtubeId: "JwLYgGg1dhE",
    title: "Como MONTAR QUADRO DE DISTRIBUIÇÃO 'QDC' 220V em detalhes!",
    channel: "Engehall Elétrica",
    category: "Quadros (QDC)",
    level: "Intermediário",
    xp: 60,
    lessonIds: ["m5-l1"],
    takeaways: ["Organização de QDC bifásico/220V", "Balanceamento e identificação de circuitos", "Acabamento profissional"],
  },
  {
    youtubeId: "4avlmLXbtac",
    title: "Montagem de QDC com DPS e IDR",
    channel: "Mundo da Elétrica",
    category: "Proteção (DR e DPS)",
    level: "Intermediário",
    xp: 60,
    lessonIds: ["m2-l1", "m4-l1", "m4-l2"],
    takeaways: ["Conexão correta do DPS ao barramento PE", "Entrada e saída do IDR 30mA sem desarme falso", "Coordenação com disjuntor geral"],
  },
  {
    youtubeId: "YSZptAS_fV8",
    title: "Three Way — Como Ligar Interruptor Paralelo em 4 minutos!",
    channel: "Engehall Elétrica",
    category: "Iluminação",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m3-l1"],
    takeaways: ["Identificação do borne comum e retornos paralelos", "Fase sempre entrando no interruptor"],
  },
  {
    youtubeId: "qtzaCvY5ZFQ",
    title: "Como instalar um interruptor paralelo (Three Way)?",
    channel: "Engehall Elétrica",
    category: "Iluminação",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m3-l1"],
    takeaways: ["Esquema prático para escadas, corredores e quartos", "Erros comuns que causam curto"],
  },
  {
    youtubeId: "4DVXrBtCYTs",
    title: "Você PRECISA saber disso para INSTALAR um CHUVEIRO CORRETAMENTE",
    channel: "Dicas Flash - Engehall",
    category: "Chuveiro & Tomadas",
    level: "Intermediário",
    xp: 60,
    lessonIds: ["m3-l2"],
    takeaways: ["Escolha correta de conector (sem emenda derretida)", "Importância do circuito exclusivo TUE e aterramento"],
  },
  {
    youtubeId: "v0cm9nrIpl8",
    title: "Como Instalar CHUVEIRO ELÉTRICO usando Também DR",
    channel: "Elétrica Dicas e Variedades",
    category: "Chuveiro & Tomadas",
    level: "Intermediário",
    xp: 60,
    lessonIds: ["m3-l2", "m4-l2"],
    takeaways: ["Compatibilidade do chuveiro com IDR 30mA", "Conexão segura do condutor terra (PE)"],
  },
  {
    youtubeId: "u4W93w8FxJQ",
    title: "Aprenda como usar o Multímetro Digital na Prática",
    channel: "Sala da Elétrica",
    category: "Multímetro",
    level: "Iniciante",
    xp: 60,
    lessonIds: ["m1-l3"],
    takeaways: ["Seleção de V~, V=, Ω e Continuidade", "Posição correta das pontas de prova"],
  },
  {
    youtubeId: "NMU4gZwHT_4",
    title: "Como Usar Multímetro Digital: Guia Completo para Iniciantes",
    channel: "Fluke Brasil",
    category: "Multímetro",
    level: "Iniciante",
    xp: 60,
    takeaways: ["Categorias de segurança CAT II / CAT III / CAT IV", "Cuidados essenciais para não queimar o instrumento"],
  },
  {
    youtubeId: "YdlhRwUGtOQ",
    title: "FUGA DE CORRENTE: Como Encontrar esse Problema na Instalação Elétrica?",
    channel: "Dicas Flash - Engehall",
    category: "Diagnóstico",
    level: "Avançado",
    xp: 60,
    lessonIds: ["m6-l1"],
    takeaways: ["Como isolar circuitos no QDC para localizar fugas", "Diferença entre sobrecarga, curto e fuga"],
  },
  {
    youtubeId: "sZF8xOYJIY8",
    title: "Como pegar FUGA de CORRENTE com o MULTÍMETRO?",
    channel: "Engehall Elétrica",
    category: "Diagnóstico",
    level: "Avançado",
    xp: 60,
    lessonIds: ["m6-l1"],
    takeaways: ["Raciocínio técnico passo a passo em campo", "Interpretação segura de medições"],
  },
  {
    youtubeId: "1Wppot4ttzM",
    title: "Desenergização elétrica e NR10. Está mesmo seguro?",
    channel: "Mundo da Elétrica",
    category: "Segurança NR-10",
    level: "Iniciante",
    xp: 60,
    takeaways: ["Os 6 passos obrigatórios da NR-10", "Por que nunca confiar apenas em desligar o disjuntor sem testar"],
  },
  {
    youtubeId: "cbOoUdznYSE",
    title: "DESENERGIZAÇÃO SEGUNDO A NORMA NR-10",
    channel: "Engehall Segurança do Trabalho",
    category: "Segurança NR-10",
    level: "Iniciante",
    xp: 60,
    takeaways: ["Seccionamento, bloqueio e constatação de ausência de tensão", "Uso correto de EPIs"],
  },
];

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}
