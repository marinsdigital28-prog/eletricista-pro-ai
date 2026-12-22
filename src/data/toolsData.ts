export interface ToolCatalogItem {
  id: string;
  name: string;
  group: "Medição" | "Manuais" | "EPI / Segurança";
  category: string;
  functionText: string;
  applications: string[];
  limitations: string;
  safetyCare: string[];
  commonErrors: string[];
}

export const TOOLS_CATALOG: ToolCatalogItem[] = [
  {
    id: "multimetro",
    name: "Multímetro Digital True RMS",
    group: "Medição",
    category: "CAT III 600V / CAT II 1000V",
    functionText: "Mede tensão alternada (V~), tensão contínua (V=), resistência (Ω), continuidade e pequenas correntes.",
    applications: ["Verificar tensão em tomadas e disjuntores", "Testar continuidade de cabos desenergizados", "Medir resistência de chuveiros desligados"],
    limitations: "Não mede isolação sob alta tensão (papel do megômetro) nem correntes elevadas sem garra.",
    safetyCare: ["Verificar categoria CAT compatível com o quadro", "Conferir posição das pontas de prova antes de encostar", "Nunca medir Ω ou continuidade em circuito energizado"],
    commonErrors: ["Deixar ponta vermelha no borne de 10A e tentar medir tensão (causa curto-circuito!)", "Medir rede CA na escala de CC"],
  },
  {
    id: "alicate-amperimetro",
    name: "Alicate Amperímetro Digital",
    group: "Medição",
    category: "CAT III 600V",
    functionText: "Mede corrente elétrica (A) sem precisar abrir o circuito, envolvendo apenas UM condutor por vez na garra.",
    applications: ["Medir corrente real de chuveiros, bombas e ar-condicionado", "Verificar balanceamento de fases no QDC", "Identificar sobrecarga"],
    limitations: "Se abraçar fase e neutro juntos, os campos se anulam e a leitura marca 0 A.",
    safetyCare: ["Manter dedos atrás da barreira de proteção da garra", "Atividade em quadro aberto exige profissional autorizado e EPI NR-10"],
    commonErrors: ["Abraçar o cabo inteiro (fase + neutro) achando que vai medir a corrente"],
  },
  {
    id: "detector-tensao",
    name: "Detector de Tensão sem Contato (Caneta Teste)",
    group: "Medição",
    category: "CAT IV 1000V",
    functionText: "Indica presença de campo elétrico (tensão CA) por aproximação sem contato metálico direto.",
    applications: ["Triagem rápida de fios energizados", "Identificação preliminar de condutor fase"],
    limitations: "Pode sofrer interferência por indução ou falhar com bateria fraca — NÃO substitui a verificação conclusiva de ausência de tensão com multímetro.",
    safetyCare: ["Testar antes e depois em uma fonte sabidamente energizada (regra testa-verifica-testa)"],
    commonErrors: ["Confiar 100% na caneta sem testar a bateria antes"],
  },
  {
    id: "testador-tomadas",
    name: "Testador de Tomadas 2P+T",
    group: "Medição",
    category: "CAT II 300V",
    functionText: "Verifica rapidamente polaridade (fase, neutro, terra) e presença de aterramento em tomadas padrão NBR 14136.",
    applications: ["Vistoria rápida de tomadas após instalação", "Detectar inversão de fase/neutro ou falta de terra"],
    limitations: "Não mede a resistência real do aterramento em Ohms e pode ser enganado por 'neutro jumpeado no terra'.",
    safetyCare: ["Não usar em tomadas visivelmente derretidas ou com faísca"],
    commonErrors: ["Achar que o LED verde garante que o aterramento está dentro da norma"],
  },
  {
    id: "megometro",
    name: "Megômetro (Testador de Isolação)",
    group: "Medição",
    category: "CAT III / CAT IV",
    functionText: "Aplica tensão contínua controlada (250V, 500V ou 1000V) para medir a resistência de isolação de cabos e motores (em MΩ).",
    applications: ["Descobrir fuga de corrente invisível em cabos úmidos", "Inspeção de motores e instalações novas (NBR 5410)"],
    limitations: "Deve ser usado SOMENTE com circuito totalmente desenergizado e equipamentos eletrônicos desconectados!",
    safetyCare: ["Desconectar TVs, fontes, DR e eletrônicos antes do ensaio (alta tensão de teste queima eletrônicos)", "Descarregar o cabo após o teste"],
    commonErrors: ["Aplicar 500V com equipamentos eletrônicos ainda plugados nas tomadas"],
  },
  {
    id: "terrometro",
    name: "Terrômetro Digital",
    group: "Medição",
    category: "Instrumento de Ensaio",
    functionText: "Mede a resistência de aterramento do solo (em Ohms) utilizando estacas auxiliares.",
    applications: ["Comissionamento de malhas de aterramento", "Laudos técnicos e inspeções"],
    limitations: "Requer espaço para cravar hastes auxiliares ou uso de terrômetro alicate em sistemas multiaterrados.",
    safetyCare: ["Não realizar ensaios durante tempestades ou risco de descargas atmosféricas"],
    commonErrors: ["Colocar as hastes auxiliares próximas demais gerando leitura falsa"],
  },
  {
    id: "testador-dr",
    name: "Testador de DR (RCD Tester)",
    group: "Medição",
    category: "CAT III 300V",
    functionText: "Injeta correntes calibradas de fuga (ex.: 15mA, 30mA) para medir o tempo real de disparo (ms) do IDR.",
    applications: ["Validar se o DR desarma dentro do tempo normativo", "Entrega técnica de quadros"],
    limitations: "Exige aterramento funcional para injeção da corrente de teste.",
    safetyCare: ["Avisar ocupantes do imóvel antes de provocar o desarme do circuito"],
    commonErrors: ["Confundir o botão 'T' do DR com um teste completo de sensibilidade e tempo"],
  },
  {
    id: "alicates-chaves",
    name: "Alicates (Universal, Corte, Desencapador) e Chaves Isoladas 1000V",
    group: "Manuais",
    category: "Isolação IEC 60900 — 1000V",
    functionText: "Ferramentas manuais com isolação certificada para corte, decapagem, aperto e crimpagem segura.",
    applications: ["Montagem de quadros", "Aperto de bornes de disjuntores", "Crimpagem de terminais ilhós"],
    limitations: "A isolação de 1000V é barreira adicional de segurança — não autoriza trabalhar em circuito energizado sem treinamento NR-10.",
    safetyCare: ["Inspecionar a capa isolante antes do uso; descartar se houver rachaduras ou cortes", "Usar alicate desencapador calibrado para não cortar fios de cobre do cabo"],
    commonErrors: ["Usar alicate comum sem certificação 1000V", "Decapar fio com faca ou estilete ferindo o cobre"],
  },
  {
    id: "epis-nr10",
    name: "EPIs Elétricos (NR-10)",
    group: "EPI / Segurança",
    category: "NR-10 / NR-6 (CA válido)",
    functionText: "Óculos de segurança, luvas isolantes de borracha (com luva de cobertura), calçado isolante sem biqueira metálica e capacete Classe B.",
    applications: ["Proteção individual contra choque elétrico e arco elétrico em atividades autorizadas"],
    limitations: "EPI não elimina o risco; a primeira medida da NR-10 é sempre DESENERGIZAR o circuito.",
    safetyCare: ["Verificar Certificado de Aprovação (CA) e validade dos ensaios dielétricos das luvas", "Retirar anéis, pulseiras, correntes e relógios metálicos"],
    commonErrors: ["Trabalhar de chinelo ou com adornos metálicos (anéis/correntes)"],
  },
];
