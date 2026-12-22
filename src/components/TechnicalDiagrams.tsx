import React from "react";

export type LessonDiagramType =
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

export const TechnicalLessonDiagram: React.FC<{ type: LessonDiagramType }> = ({ type }) => {
  switch (type) {
    case "ohm":
      return (
        <svg viewBox="0 0 560 220" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">LEI DE OHM E POTÊNCIA ELÉTRICA</text>
          {/* Triangle V / I R */}
          <polygon points="120,45 40,185 200,185" fill="#14181F" stroke="#FACC15" strokeWidth="2.5" />
          <line x1="78" y1="118" x2="162" y2="118" stroke="#FACC15" strokeWidth="2" />
          <line x1="120" y1="118" x2="120" y2="185" stroke="#FACC15" strokeWidth="2" />
          <text x="120" y="102" fill="#FFFFFF" fontSize="24" fontWeight="800" textAnchor="middle">V</text>
          <text x="90" y="162" fill="#38BDF8" fontSize="22" fontWeight="800" textAnchor="middle">I</text>
          <text x="150" y="162" fill="#F97316" fontSize="22" fontWeight="800" textAnchor="middle">R</text>
          <text x="120" y="205" fill="#A1A1AA" fontSize="11" textAnchor="middle">V = R × I  |  I = V / R</text>

          {/* Power Triangle P / V I */}
          <polygon points="340,45 260,185 420,185" fill="#14181F" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="298" y1="118" x2="382" y2="118" stroke="#38BDF8" strokeWidth="2" />
          <line x1="340" y1="118" x2="340" y2="185" stroke="#38BDF8" strokeWidth="2" />
          <text x="340" y="102" fill="#FACC15" fontSize="24" fontWeight="800" textAnchor="middle">P</text>
          <text x="310" y="162" fill="#FFFFFF" fontSize="22" fontWeight="800" textAnchor="middle">V</text>
          <text x="370" y="162" fill="#38BDF8" fontSize="22" fontWeight="800" textAnchor="middle">I</text>
          <text x="340" y="205" fill="#A1A1AA" fontSize="11" textAnchor="middle">P = V × I  |  I = P / V</text>

          {/* Legend */}
          <rect x="442" y="55" width="104" height="128" rx="8" fill="#14181F" stroke="#27272A" />
          <text x="454" y="78" fill="#FFFFFF" fontSize="11" fontWeight="700">V = Volts</text>
          <text x="454" y="102" fill="#38BDF8" fontSize="11" fontWeight="700">I = Amperes</text>
          <text x="454" y="126" fill="#F97316" fontSize="11" fontWeight="700">R = Ohms (Ω)</text>
          <text x="454" y="150" fill="#FACC15" fontSize="11" fontWeight="700">P = Watts (W)</text>
          <text x="454" y="172" fill="#71717A" fontSize="9.5">Base de cálculo</text>
        </svg>
      );

    case "wire_colors":
      return (
        <svg viewBox="0 0 560 210" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">PADRÃO DE CORES DE CONDUTORES — ABNT NBR 5410</text>
          {/* Fase */}
          <line x1="30" y1="68" x2="290" y2="68" stroke="#EF4444" strokeWidth="10" strokeLinecap="round" />
          <circle cx="305" cy="68" r="6" fill="#EF4444" />
          <text x="325" y="64" fill="#FCA5A5" fontSize="13" fontWeight="700">FASE (L1 / L2 / L3)</text>
          <text x="325" y="80" fill="#A1A1AA" fontSize="10.5">Vermelho, Preto, Branco ou Marrom (energizado)</text>
          {/* Neutro */}
          <line x1="30" y1="118" x2="290" y2="118" stroke="#38BDF8" strokeWidth="10" strokeLinecap="round" />
          <circle cx="305" cy="118" r="6" fill="#38BDF8" />
          <text x="325" y="114" fill="#7DD3FC" fontSize="13" fontWeight="700">NEUTRO (N) — OBRIGATÓRIO</text>
          <text x="325" y="130" fill="#A1A1AA" fontSize="10.5">Exclusivamente AZUL-CLARO (NBR 5410 item 6.1.5.3)</text>
          {/* Terra */}
          <line x1="30" y1="168" x2="290" y2="168" stroke="#22C55E" strokeWidth="10" strokeLinecap="round" />
          <line x1="30" y1="168" x2="290" y2="168" stroke="#FACC15" strokeWidth="4" strokeDasharray="16 16" />
          <circle cx="305" cy="168" r="6" fill="#22C55E" />
          <text x="325" y="164" fill="#86EFAC" fontSize="13" fontWeight="700">TERRA / PROTEÇÃO (PE)</text>
          <text x="325" y="180" fill="#A1A1AA" fontSize="10.5">Exclusivamente VERDE ou VERDE-AMARELO</text>
        </svg>
      );

    case "ac_dc":
      return (
        <svg viewBox="0 0 560 200" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">CORRENTE ALTERNADA (CA ~) vs CORRENTE CONTÍNUA (CC ⎓)</text>
          {/* CA box */}
          <rect x="20" y="42" width="250" height="140" rx="10" fill="#14181F" stroke="#27272A" />
          <text x="35" y="64" fill="#FACC15" fontSize="12" fontWeight="700">CA / AC (~) — Rede Residencial 60 Hz</text>
          <line x1="35" y1="115" x2="255" y2="115" stroke="#3F3F46" strokeDasharray="4 4" />
          <path d="M 35 115 Q 62 65, 90 115 T 145 115 T 200 115 T 255 115" fill="none" stroke="#FACC15" strokeWidth="3.5" />
          <text x="35" y="168" fill="#A1A1AA" fontSize="10.5">Oscila entre + e − 60 vezes/seg (Tomadas)</text>

          {/* CC box */}
          <rect x="290" y="42" width="250" height="140" rx="10" fill="#14181F" stroke="#27272A" />
          <text x="305" y="64" fill="#38BDF8" fontSize="12" fontWeight="700">CC / DC (⎓) — Baterias e Fontes</text>
          <line x1="305" y1="115" x2="525" y2="115" stroke="#3F3F46" strokeDasharray="4 4" />
          <line x1="305" y1="88" x2="525" y2="88" stroke="#38BDF8" strokeWidth="3.5" />
          <text x="305" y="168" fill="#A1A1AA" fontSize="10.5">Sentido constante e polaridade fixa (+ / −)</text>
        </svg>
      );

    case "dr_dps":
      return (
        <svg viewBox="0 0 560 215" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">TRÍADE DE PROTEÇÃO NO QUADRO DE DISTRIBUIÇÃO</text>
          {/* Disjuntor */}
          <rect x="20" y="46" width="164" height="148" rx="10" fill="#14181F" stroke="#FACC15" strokeWidth="1.5" />
          <rect x="78" y="60" width="48" height="58" rx="4" fill="#1C222D" stroke="#FACC15" />
          <rect x="92" y="78" width="20" height="12" rx="2" fill="#FACC15" />
          <text x="102" y="138" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">DISJUNTOR</text>
          <text x="102" y="156" fill="#FACC15" fontSize="10.5" fontWeight="600" textAnchor="middle">Protege os FIOS</text>
          <text x="102" y="174" fill="#A1A1AA" fontSize="9.5" textAnchor="middle">Sobrecarga e Curto</text>

          {/* DR */}
          <rect x="198" y="46" width="164" height="148" rx="10" fill="#14181F" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="250" y="60" width="60" height="58" rx="4" fill="#1C222D" stroke="#38BDF8" />
          <circle cx="294" cy="74" r="6" fill="#FACC15" />
          <text x="294" y="77" fill="#000" fontSize="8" fontWeight="800" textAnchor="middle">T</text>
          <rect x="260" y="88" width="24" height="12" rx="2" fill="#38BDF8" />
          <text x="280" y="138" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">DR / IDR (30mA)</text>
          <text x="280" y="156" fill="#38BDF8" fontSize="10.5" fontWeight="600" textAnchor="middle">Protege PESSOAS</text>
          <text x="280" y="174" fill="#A1A1AA" fontSize="9.5" textAnchor="middle">Choques e Fugas</text>

          {/* DPS */}
          <rect x="376" y="46" width="164" height="148" rx="10" fill="#14181F" stroke="#EF4444" strokeWidth="1.5" />
          <rect x="434" y="60" width="48" height="58" rx="4" fill="#1C222D" stroke="#EF4444" />
          <rect x="448" y="74" width="20" height="10" rx="2" fill="#22C55E" />
          <text x="458" y="106" fill="#EF4444" fontSize="11" fontWeight="800" textAnchor="middle">⚡</text>
          <text x="458" y="138" fill="#FFFFFF" fontSize="13" fontWeight="700" textAnchor="middle">DPS Classe II</text>
          <text x="458" y="156" fill="#FCA5A5" fontSize="10.5" fontWeight="600" textAnchor="middle">Protege APARELHOS</text>
          <text x="458" y="174" fill="#A1A1AA" fontSize="9.5" textAnchor="middle">Raios e Surtos → PE</text>
        </svg>
      );

    case "lighting_circuit":
      return (
        <svg viewBox="0 0 560 210" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">CIRCUITO DE ILUMINAÇÃO — INTERRUPTOR SEMPRE NA FASE</text>
          {/* Disjuntor */}
          <rect x="24" y="65" width="76" height="54" rx="6" fill="#14181F" stroke="#FACC15" />
          <text x="62" y="88" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">Disj. 10A</text>
          <text x="62" y="104" fill="#FACC15" fontSize="9.5" textAnchor="middle">Curva B</text>

          {/* Fase to Interruptor */}
          <path d="M 100 84 L 220 84 L 220 148" fill="none" stroke="#EF4444" strokeWidth="3" />
          <text x="155" y="76" fill="#FCA5A5" fontSize="10" fontWeight="700">FASE (1,5 mm²)</text>

          {/* Interruptor */}
          <rect x="186" y="148" width="96" height="38" rx="6" fill="#14181F" stroke="#FACC15" />
          <text x="234" y="171" fill="#FACC15" fontSize="11" fontWeight="700" textAnchor="middle">Interruptor</text>

          {/* Retorno to Lamp */}
          <path d="M 282 167 L 395 167 L 395 112" fill="none" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 3" />
          <text x="338" y="158" fill="#FCD34D" fontSize="10" fontWeight="700" textAnchor="middle">RETORNO</text>

          {/* Lamp */}
          <circle cx="395" cy="84" r="26" fill="#14181F" stroke="#FACC15" strokeWidth="2.5" />
          <line x1="378" y1="67" x2="412" y2="101" stroke="#FACC15" strokeWidth="2" />
          <line x1="412" y1="67" x2="378" y2="101" stroke="#FACC15" strokeWidth="2" />
          <text x="458" y="88" fill="#FFFFFF" fontSize="12" fontWeight="700">Lâmpada</text>

          {/* Neutro direct */}
          <path d="M 24 48 L 395 48 L 395 58" fill="none" stroke="#38BDF8" strokeWidth="3" />
          <text x="210" y="42" fill="#7DD3FC" fontSize="10" fontWeight="700">NEUTRO (Azul-claro) direto na lâmpada</text>
        </svg>
      );

    case "qdc_flow":
      return (
        <svg viewBox="0 0 560 205" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">FLUXO LÓGICO DE UM QUADRO DE DISTRIBUIÇÃO (QDC)</text>
          {[
            { x: 20, label: "ENTRADA", sub: "Medidor", color: "#A1A1AA" },
            { x: 126, label: "DISJ. GERAL", sub: "Proteção Geral", color: "#FACC15" },
            { x: 232, label: "DPS", sub: "Surtos → PE", color: "#EF4444" },
            { x: 338, label: "IDR / DR", sub: "30 mA Choques", color: "#38BDF8" },
            { x: 444, label: "CIRCUITOS", sub: "C1, C2, C3...", color: "#22C55E" },
          ].map((b, i) => (
            <g key={b.label}>
              <rect x={b.x} y="62" width="96" height="86" rx="8" fill="#14181F" stroke={b.color} strokeWidth="2" />
              <text x={b.x + 48} y="100" fill="#FFFFFF" fontSize="11" fontWeight="700" textAnchor="middle">{b.label}</text>
              <text x={b.x + 48} y="120" fill={b.color} fontSize="9.5" textAnchor="middle">{b.sub}</text>
              {i < 4 && (
                <path d={`M ${b.x + 96} 105 L ${b.x + 106} 105`} stroke="#FACC15" strokeWidth="2.5" />
              )}
            </g>
          ))}
          <text x="280" y="182" fill="#A1A1AA" fontSize="10.5" textAnchor="middle">
            Barramentos separados: Neutro Pré-DR | Neutro Pós-DR (Azul) | Terra PE (Verde)
          </text>
        </svg>
      );

    case "grounding":
      return (
        <svg viewBox="0 0 560 205" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">ESQUEMA DE ATERRAMENTO E EQUIPOTENCIALIZAÇÃO (BEP)</text>
          <rect x="30" y="54" width="130" height="62" rx="8" fill="#14181F" stroke="#22C55E" strokeWidth="2" />
          <text x="95" y="80" fill="#86EFAC" fontSize="12" fontWeight="700" textAnchor="middle">BARRAMENTO PE</text>
          <text x="95" y="98" fill="#A1A1AA" fontSize="10" textAnchor="middle">Dentro do QDC</text>

          <line x1="160" y1="85" x2="360" y2="85" stroke="#22C55E" strokeWidth="3.5" />
          <text x="260" y="75" fill="#86EFAC" fontSize="10.5" textAnchor="middle">Condutor de Proteção (Verde)</text>

          <rect x="360" y="54" width="170" height="62" rx="8" fill="#14181F" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="445" y="80" fill="#FFFFFF" fontSize="11.5" fontWeight="700" textAnchor="middle">Tomadas 2P+T / Chuveiro</text>
          <text x="445" y="98" fill="#A1A1AA" fontSize="10" textAnchor="middle">Carcaças metálicas + DPS</text>

          {/* Ground rod */}
          <line x1="95" y1="116" x2="95" y2="158" stroke="#22C55E" strokeWidth="3.5" />
          <line x1="65" y1="158" x2="125" y2="158" stroke="#22C55E" strokeWidth="3" />
          <line x1="75" y1="168" x2="115" y2="168" stroke="#22C55E" strokeWidth="3" />
          <line x1="85" y1="178" x2="105" y2="178" stroke="#22C55E" strokeWidth="3" />
          <text x="145" y="172" fill="#A1A1AA" fontSize="10.5">Hastes de aterramento no solo (BEP) — NUNCA seccionar o fio terra!</text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 560 195" className="w-full h-auto rounded-xl bg-[#0B0D10] border border-zinc-800">
          <text x="20" y="26" fill="#FACC15" fontSize="13" fontWeight="700">COORDENAÇÃO DE PROTEÇÃO E DIAGNÓSTICO — NBR 5410</text>
          <rect x="26" y="54" width="150" height="92" rx="8" fill="#14181F" stroke="#38BDF8" />
          <text x="101" y="84" fill="#38BDF8" fontSize="13" fontWeight="700" textAnchor="middle">Ib (Carga)</text>
          <text x="101" y="106" fill="#A1A1AA" fontSize="10" textAnchor="middle">Corrente real do</text>
          <text x="101" y="122" fill="#A1A1AA" fontSize="10" textAnchor="middle">equipamento (A)</text>

          <text x="193" y="106" fill="#FACC15" fontSize="20" fontWeight="800" textAnchor="middle">≤</text>

          <rect x="210" y="54" width="150" height="92" rx="8" fill="#14181F" stroke="#FACC15" />
          <text x="285" y="84" fill="#FACC15" fontSize="13" fontWeight="700" textAnchor="middle">In (Disjuntor)</text>
          <text x="285" y="106" fill="#A1A1AA" fontSize="10" textAnchor="middle">Proteção térmica</text>
          <text x="285" y="122" fill="#A1A1AA" fontSize="10" textAnchor="middle">e magnética (B/C)</text>

          <text x="377" y="106" fill="#FACC15" fontSize="20" fontWeight="800" textAnchor="middle">≤</text>

          <rect x="394" y="54" width="144" height="92" rx="8" fill="#14181F" stroke="#22C55E" />
          <text x="466" y="84" fill="#22C55E" fontSize="13" fontWeight="700" textAnchor="middle">Iz (Cabo)</text>
          <text x="466" y="106" fill="#A1A1AA" fontSize="10" textAnchor="middle">Capacidade corrigida</text>
          <text x="466" y="122" fill="#A1A1AA" fontSize="10" textAnchor="middle">do condutor (A)</text>

          <text x="280" y="176" fill="#A1A1AA" fontSize="10.5" textAnchor="middle">
            Regra de Ouro NBR 5410: o disjuntor SEMPRE deve proteger o cabo contra superaquecimento!
          </text>
        </svg>
      );
  }
};
