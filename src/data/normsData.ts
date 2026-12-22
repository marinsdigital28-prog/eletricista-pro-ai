export interface NormReferenceItem {
  id: string;
  code: string;
  title: string;
  edition: string;
  section: string;
  source: string;
  updatedAt: string;
  summary: string;
  keyRules: string[];
  limitations: string;
}

export const NORMS_LIBRARY: NormReferenceItem[] = [
  {
    id: "nbr-5410",
    code: "ABNT NBR 5410",
    title: "Instalações Elétricas de Baixa Tensão",
    edition: "2004 (Versão Corrigida 2008)",
    section: "Seções 5 (Proteção), 6 (Seleção e Instalação) e 9 (Locais de Habitação)",
    source: "ABNT — Associação Brasileira de Normas Técnicas",
    updatedAt: "Referência técnica consolidada (sem reprodução integral protegida por direitos autorais)",
    summary:
      "Principal norma brasileira que estabelece as condições de segurança e desempenho para instalações elétricas de baixa tensão (até 1.000 V CA).",
    keyRules: [
      "Tabela 47 — Seção mínima de cobre: 1,5 mm² para iluminação e 2,5 mm² para circuitos de força/tomadas.",
      "Item 6.1.5.3 — Cores obrigatórias: Azul-claro para Neutro; Verde ou Verde-Amarelo para condutor de proteção (Terra/PE).",
      "Item 5.1.3.2.2 — Uso obrigatório de DR (≤ 30 mA) em banheiros, cozinhas, áreas de serviço, áreas externas e tomadas específicas.",
      "Item 6.2.7.1 — Queda de tensão máxima de 4% em circuitos terminais (alimentação direta da rede pública BT).",
      "Item 5.3.4 — Coordenação condutor × proteção: Ib ≤ In ≤ Iz.",
      "Item 6.2.11.1.6 — Ocupação máxima de eletrodutos: 53% (1 fio), 31% (2 fios), 40% (3 ou mais fios).",
    ],
    limitations:
      "Este resumo é educativo e não substitui a consulta ao texto integral oficial adquirido na ABNT nem o projeto assinado por profissional habilitado.",
  },
  {
    id: "nr-10",
    code: "NR-10 (MTE)",
    title: "Segurança em Instalações e Serviços em Eletricidade",
    edition: "Portaria MTb nº 3.214/1978 e atualizações vigentes (Portaria SEPRT nº 915/2019)",
    section: "Item 10.5 — Segurança em Instalações Elétricas Desenergizadas",
    source: "Ministério do Trabalho e Emprego (Gov.br)",
    updatedAt: "Referência regulatória brasileira vigente",
    summary:
      "Estabelece os requisitos e condições mínimas para implementação de medidas de controle e sistemas preventivos garantindo a segurança de trabalhadores que interagem com eletricidade.",
    keyRules: [
      "Sequência obrigatória de desenergização (Item 10.5.1): 1) Seccionamento; 2) Impedimento de reenergização (bloqueio/etiqueta); 3) Constatação da ausência de tensão; 4) Instalação de aterramento temporário (quando aplicável); 5) Proteção dos elementos energizados na zona controlada; 6) Sinalização de impedimento.",
      "A reenergização só é autorizada após retirada de ferramentas, retirada de todos os trabalhadores não envolvidos e remoção dos bloqueios.",
      "Trabalhos em instalações energizadas são restritos a profissionais qualificados, capacitados e formalmente autorizados com curso NR-10 válido.",
      "Proibido uso de adornos pessoais (anéis, correntes, relógios metálicos) em serviços com eletricidade.",
    ],
    limitations:
      "A leitura deste guia não substitui o curso presencial/obrigatório de 40h da NR-10 nem a autorização formal do empregador.",
  },
  {
    id: "nbr-14136",
    code: "ABNT NBR 14136",
    title: "Plugues e Tomadas para Uso Doméstico e Análogo até 20 A / 250 V",
    edition: "2012 (e atualizações)",
    section: "Padronização de pinos 2P+T (10 A e 20 A)",
    source: "ABNT",
    updatedAt: "Referência normativa padrão brasileiro",
    summary: "Define o padrão brasileiro de tomadas hexagonais recuadas de 3 pinos (2P+T) com proteção contra contato acidental.",
    keyRules: [
      "Tomada 10 A: furos de 4,0 mm de diâmetro.",
      "Tomada 20 A: furos de 4,8 mm de diâmetro (para equipamentos de maior corrente).",
      "Polaridade recomendada vista de frente (pino terra central abaixo): Neutro à esquerda, Fase à direita.",
    ],
    limitations: "Sempre verificar a corrente máxima do circuito antes de instalar uma tomada de 20 A.",
  },
  {
    id: "nbr-5419",
    code: "ABNT NBR 5419",
    title: "Proteção contra Descargas Atmosféricas (SPDA e Surtos)",
    edition: "2015 (Partes 1 a 4)",
    section: "Parte 4 — Sistemas elétricos e eletrônicos internos (DPS)",
    source: "ABNT",
    updatedAt: "Referência normativa consolidada",
    summary: "Estabelece requisitos para proteção de estruturas contra raios e coordenação de dispositivos DPS contra surtos eletromagnéticos.",
    keyRules: [
      "Uso coordenado de DPS Classe I, II ou III conforme exposição da edificação.",
      "Conexões do DPS ao barramento de equipotencialização (PE) devem ser as mais curtas possíveis (ideal ≤ 50 cm somados).",
    ],
    limitations: "Projetos de SPDA completo exigem análise de risco (Parte 2) por engenheiro habilitado com ART.",
  },
  {
    id: "concessionaria",
    code: "Padrão de Entrada (Concessionária Local)",
    title: "Normas Técnicas de Fornecimento em Baixa Tensão",
    edition: "Varia conforme região (Light, Enel, Cemig, Copel, Neoenergia, CPFL, etc.)",
    section: "Padrão de medição, ramal de entrada e limite de carga mono/bi/trifásica",
    source: "Concessionária local de energia elétrica",
    updatedAt: "Consultar sempre a versão vigente no portal da concessionária local",
    summary: "Cada distribuidora define limites de potência para atendimento monofásico, bifásico ou trifásico, altura do poste/pontalete e modelo de caixa de medidor.",
    keyRules: [
      "Confirmar a tensão fase-neutro e fase-fase da região (ex.: RJ 127/220V; partes do Nordeste/Sul 220/380V).",
      "Confirmar seção mínima do ramal de entrada e tipo de disjuntor geral exigido na caixa do medidor.",
    ],
    limitations: "Como existem dezenas de concessionárias no Brasil com regras próprias, sempre confirme no manual técnico da distribuidora da cidade do cliente.",
  },
];

export const NR10_DESENERGIZACAO_CHECKLIST = [
  { id: "c1", step: "1. Seccionamento", desc: "Desligar o disjuntor do circuito e/ou disjuntor geral da instalação." },
  { id: "c2", step: "2. Impedimento de reenergização", desc: "Travar/bloquear o disjuntor com dispositivo de bloqueio e avisar todos no local para não religarem." },
  { id: "c3", step: "3. Constatação da ausência de tensão", desc: "Testar o multímetro em ponto energizado conhecido, testar o circuito desligado (0 V) e testar novamente o instrumento." },
  { id: "c4", step: "4. Inspeção de EPIs e ferramentas", desc: "Confirmar ausência de adornos metálicos (anéis/relógios), calçado isolante e ferramentas 1000V." },
  { id: "c5", step: "5. Sinalização da área", desc: "Sinalizar o quadro com etiqueta 'NÃO LIGAR — MANUTENÇÃO EM ANDAMENTO'." },
];
