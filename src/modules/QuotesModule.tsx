import React, { useMemo, useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  Share2,
  Copy,
  CheckCircle2,
  Briefcase,
  Save,
} from "lucide-react";
import type { QuoteMaterialItem, QuoteRecord, ServiceOrderRecord } from "../types";

const QUOTE_TEMPLATES: { label: string; title: string; desc: string; labor: number; items: Omit<QuoteMaterialItem, "id">[] }[] = [
  {
    label: "Instalação de Chuveiro",
    title: "Instalação de Circuito Dedicado para Chuveiro Elétrico",
    desc: "Passagem de circuito dedicado (Fase, Neutro/Fase e Terra), instalação de disjuntor DIN no QDC, conector adequado e teste final.",
    labor: 250,
    items: [
      { name: "Cabo Flexível 4,0 mm² 750V", spec: "Fase/Terra NBR 5410", qty: 30, unit: "m", unitPrice: 0 },
      { name: "Disjuntor DIN Bipolar 32A Curva B", spec: "Proteção exclusiva", qty: 1, unit: "un", unitPrice: 0 },
      { name: "Conector de Porcelana / Wago 41A", spec: "Conexão segura sem emenda frouxa", qty: 3, unit: "un", unitPrice: 0 },
    ],
  },
  {
    label: "Instalação de Tomadas",
    title: "Instalação / Substituição de Pontos de Tomada 2P+T",
    desc: "Instalação de tomadas padrão brasileiro NBR 14136 (10A/20A) com revisão de conexões e polaridade.",
    labor: 180,
    items: [
      { name: "Conjunto Tomada 2P+T 20A", spec: "NBR 14136 com placa 4x2", qty: 4, unit: "un", unitPrice: 0 },
      { name: "Cabo Flexível 2,5 mm² 750V", spec: "Derivação de tomadas", qty: 20, unit: "m", unitPrice: 0 },
      { name: "Conector a Mola 3 vias", spec: "Derivação segura", qty: 6, unit: "un", unitPrice: 0 },
    ],
  },
  {
    label: "Montagem de QDC",
    title: "Montagem e Organização de Quadro de Distribuição (QDC)",
    desc: "Substituição/montagem de QDC completo com Disjuntor Geral, DPS, IDR 30mA, barramento pente, terminais ilhós e identificação dos circuitos.",
    labor: 650,
    items: [
      { name: "Quadro QDC 18 Módulos DIN", spec: "Embutir com barramentos", qty: 1, unit: "un", unitPrice: 0 },
      { name: "IDR 2P 40A 30mA", spec: "Proteção contra choques", qty: 1, unit: "un", unitPrice: 0 },
      { name: "DPS Classe II 275V 20kA", spec: "Proteção contra surtos", qty: 3, unit: "un", unitPrice: 0 },
      { name: "Kit Terminais Ilhós + Anilhas", spec: "Acabamento profissional", qty: 1, unit: "kit", unitPrice: 0 },
    ],
  },
  {
    label: "Iluminação LED",
    title: "Instalação de Pontos de Iluminação e Interruptores",
    desc: "Instalação de luminárias LED, interruptores simples/paralelos e revisão do circuito de iluminação.",
    labor: 220,
    items: [
      { name: "Painel LED Embutir 18W", spec: "Bivolt", qty: 4, unit: "un", unitPrice: 0 },
      { name: "Interruptor Simples 10A", spec: "Conjunto 4x2", qty: 2, unit: "un", unitPrice: 0 },
      { name: "Cabo Flexível 1,5 mm²", spec: "Circuito de iluminação", qty: 25, unit: "m", unitPrice: 0 },
    ],
  },
  {
    label: "Revisão Elétrica",
    title: "Revisão Preventiva de Instalação Residencial",
    desc: "Inspeção do QDC, reaperto de bornes desenergizados, verificação de aquecimentos, teste de DR e relatório técnico.",
    labor: 280,
    items: [
      { name: "Kit Terminais Ilhós e Conectores", spec: "Adequação de conexões", qty: 1, unit: "kit", unitPrice: 0 },
    ],
  },
];

interface QuotesModuleProps {
  quotes: QuoteRecord[];
  draftItemsFromOtherModule: { title: string; items: QuoteMaterialItem[] } | null;
  onClearDraftImport: () => void;
  onSaveQuotes: (next: QuoteRecord[]) => void;
  onConvertToServiceOrder: (order: ServiceOrderRecord) => void;
}

export const QuotesModule: React.FC<QuotesModuleProps> = ({
  quotes,
  draftItemsFromOtherModule,
  onClearDraftImport,
  onSaveQuotes,
  onConvertToServiceOrder,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState(draftItemsFromOtherModule?.title || "Instalação Elétrica Residencial");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [propertyType, setPropertyType] = useState("Residencial");
  const [serviceDescription, setServiceDescription] = useState("Execução de serviço elétrico conforme ABNT NBR 5410 e procedimentos de segurança NR-10.");
  const [materials, setMaterials] = useState<QuoteMaterialItem[]>(
    draftItemsFromOtherModule?.items || [
      { id: "m1", name: "Cabo Flexível 2,5 mm²", spec: "750V Cobre", qty: 20, unit: "m", unitPrice: 0 },
    ]
  );
  const [laborCost, setLaborCost] = useState(250);
  const [travelCost, setTravelCost] = useState(0);
  const [otherCosts, setOtherCosts] = useState(0);
  const [profitMarginPct, setProfitMarginPct] = useState(15);
  const [depositPct, setDepositPct] = useState(40);
  const [estimatedDays, setEstimatedDays] = useState("1 dia útil");
  const [paymentTerms, setPaymentTerms] = useState("40% de sinal na aprovação + 60% na conclusão (PIX/Cartão)");
  const [status, setStatus] = useState<QuoteRecord["status"]>("rascunho");
  const [showPreview, setShowPreview] = useState(false);
  const [toast, setToast] = useState("");

  React.useEffect(() => {
    if (draftItemsFromOtherModule) {
      setTitle(draftItemsFromOtherModule.title);
      setMaterials(draftItemsFromOtherModule.items);
      onClearDraftImport();
    }
  }, [draftItemsFromOtherModule, onClearDraftImport]);

  const totals = useMemo(() => {
    const matCost = materials.reduce((s, m) => s + m.qty * m.unitPrice, 0);
    const baseCost = matCost + laborCost + travelCost + otherCosts;
    const marginVal = baseCost * (profitMarginPct / 100);
    const total = baseCost + marginVal;
    const deposit = total * (depositPct / 100);
    const balance = total - deposit;
    return { matCost, baseCost, marginVal, total, deposit, balance };
  }, [materials, laborCost, travelCost, otherCosts, profitMarginPct, depositPct]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const applyTemplate = (tpl: (typeof QUOTE_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setServiceDescription(tpl.desc);
    setLaborCost(tpl.labor);
    setMaterials(tpl.items.map((it, idx) => ({ ...it, id: `tpl-${Date.now()}-${idx}` })));
    notify(`Modelo "${tpl.label}" carregado! Informe os preços reais dos materiais na sua região.`);
  };

  const addMaterialRow = () => {
    setMaterials((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: "", spec: "", qty: 1, unit: "un", unitPrice: 0 },
    ]);
  };

  const updateMaterial = (id: string, patch: Partial<QuoteMaterialItem>) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveQuote = () => {
    const record: QuoteRecord = {
      id: editingId || crypto.randomUUID(),
      title: title.trim() || "Orçamento Elétrico",
      clientName: clientName.trim() || "Cliente não informado",
      clientPhone,
      clientAddress,
      propertyType,
      serviceDescription,
      materials,
      laborCost,
      travelCost,
      otherCosts,
      profitMarginPct,
      depositPct,
      estimatedDays,
      paymentTerms,
      status,
      createdAt: new Date().toLocaleDateString("pt-BR"),
    };
    const next = editingId
      ? quotes.map((q) => (q.id === editingId ? record : q))
      : [record, ...quotes];
    onSaveQuotes(next);
    setEditingId(record.id);
    notify("Orçamento salvo no histórico!");
  };

  const loadQuoteToEditor = (q: QuoteRecord, duplicate = false) => {
    setEditingId(duplicate ? null : q.id);
    setTitle(duplicate ? `${q.title} (Cópia)` : q.title);
    setClientName(q.clientName);
    setClientPhone(q.clientPhone);
    setClientAddress(q.clientAddress);
    setPropertyType(q.propertyType);
    setServiceDescription(q.serviceDescription);
    setMaterials(q.materials);
    setLaborCost(q.laborCost);
    setTravelCost(q.travelCost);
    setOtherCosts(q.otherCosts);
    setProfitMarginPct(q.profitMarginPct);
    setDepositPct(q.depositPct);
    setEstimatedDays(q.estimatedDays);
    setPaymentTerms(q.paymentTerms);
    setStatus(duplicate ? "rascunho" : q.status);
    notify(duplicate ? "Orçamento duplicado no editor!" : "Orçamento carregado para edição.");
  };

  const buildWhatsAppText = () => {
    const lines = [
      `⚡ *ORÇAMENTO ELÉTRICO — ELETRICISTA PRO AI*`,
      `*Serviço:* ${title}`,
      `*Cliente:* ${clientName || "A definir"}`,
      clientAddress ? `*Endereço:* ${clientAddress}` : "",
      ``,
      `*Descrição:* ${serviceDescription}`,
      ``,
      `*Lista de Materiais:*`,
      ...materials.map((m) => `• ${m.qty} ${m.unit} — ${m.name} (${m.unitPrice > 0 ? `R$ ${(m.qty * m.unitPrice).toFixed(2)}` : "valor a confirmar"})`),
      ``,
      `*Resumo Financeiro:*`,
      `• Materiais: R$ ${totals.matCost.toFixed(2)}`,
      `• Mão de obra: R$ ${laborCost.toFixed(2)}`,
      travelCost + otherCosts > 0 ? `• Deslocamento/Outros: R$ ${(travelCost + otherCosts).toFixed(2)}` : "",
      `• *VALOR TOTAL: R$ ${totals.total.toFixed(2)}*`,
      `• Sinal (${depositPct}%): R$ ${totals.deposit.toFixed(2)} | Saldo: R$ ${totals.balance.toFixed(2)}`,
      `• Prazo estimado: ${estimatedDays}`,
      `• Pagamento: ${paymentTerms}`,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppText());
      notify("Texto formatado para WhatsApp copiado!");
    } catch {
      notify("Use o botão WhatsApp para abrir diretamente.");
    }
  };

  const handleOpenWhatsApp = () => {
    const phoneDigits = clientPhone.replace(/\D/g, "");
    const url = `https://wa.me/${phoneDigits ? `55${phoneDigits}` : ""}?text=${encodeURIComponent(buildWhatsAppText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleConvert = () => {
    handleSaveQuote();
    onConvertToServiceOrder({
      id: crypto.randomUUID(),
      quoteId: editingId || undefined,
      clientName: clientName.trim() || "Cliente",
      address: clientAddress,
      title: title.trim() || "Serviço Elétrico",
      status: "pendente",
      checklist: [
        { id: "s1", text: "Desenergizar e bloquear circuito (NR-10)", done: false },
        { id: "s2", text: "Conferir lista de materiais no local", done: false },
        { id: "s3", text: "Executar instalação conforme ABNT NBR 5410", done: false },
        { id: "s4", text: "Testar tensões, polaridade e atuação do DR", done: false },
        { id: "s5", text: "Identificar circuitos no quadro e limpar local", done: false },
      ],
      receivedValue: Number(totals.total.toFixed(2)),
      expenses: Number((totals.matCost + travelCost + otherCosts).toFixed(2)),
      scheduledDate: new Date().toISOString().slice(0, 10),
      notes: serviceDescription,
      createdAt: new Date().toLocaleDateString("pt-BR"),
    });
    notify("Orçamento transformado em Ordem de Serviço em 'Meus Serviços'!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
            <FileText className="w-4 h-4" /> Profissionalização Comercial
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Orçamentos Profissionais</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Crie propostas organizadas, cadastre os preços reais da sua região, exporte PDF ou envie pelo WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleSaveQuote} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white border border-zinc-700 cursor-pointer">
            <Save className="w-4 h-4 text-yellow-400" /> Salvar
          </button>
          <button onClick={() => setShowPreview((v) => !v)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white border border-zinc-700 cursor-pointer">
            <Printer className="w-4 h-4 text-sky-400" /> {showPreview ? "Voltar ao Editor" : "Visualizar / PDF"}
          </button>
          <button onClick={handleOpenWhatsApp} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold cursor-pointer">
            <Share2 className="w-4 h-4" /> WhatsApp
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-200 flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}

      {showPreview ? (
        <div className="rounded-2xl bg-white text-zinc-900 p-6 sm:p-8 space-y-5 shadow-xl max-w-3xl mx-auto">
          <div className="flex justify-between items-start border-b-2 border-zinc-900 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">PROPOSTA COMERCIAL DE SERVIÇOS ELÉTRICOS</p>
              <h2 className="text-2xl font-extrabold text-zinc-900 mt-1">{title}</h2>
              <p className="text-xs text-zinc-500 mt-1">Emitido via ELETRICISTA PRO AI • Data: {new Date().toLocaleDateString("pt-BR")}</p>
            </div>
            <button onClick={() => window.print()} className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-bold cursor-pointer">
              <Printer className="w-4 h-4" /> Imprimir / Salvar PDF
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-zinc-100 p-4 rounded-xl">
            <div><strong>Cliente:</strong> {clientName || "Não informado"}</div>
            <div><strong>Telefone:</strong> {clientPhone || "Não informado"}</div>
            <div><strong>Endereço:</strong> {clientAddress || "Não informado"}</div>
            <div><strong>Imóvel:</strong> {propertyType}</div>
          </div>

          <div className="text-sm">
            <h3 className="font-bold text-zinc-800 mb-1">Escopo do Serviço</h3>
            <p className="text-zinc-700">{serviceDescription}</p>
          </div>

          <div>
            <h3 className="font-bold text-zinc-800 text-sm mb-2">Materiais Previstos</h3>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-300 text-zinc-500 text-left">
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5">Qtd</th>
                  <th className="py-1.5 text-right">Unit.</th>
                  <th className="py-1.5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {materials.map((m) => (
                  <tr key={m.id}>
                    <td className="py-1.5 font-medium">{m.name} <span className="text-zinc-500">({m.spec})</span></td>
                    <td className="py-1.5">{m.qty} {m.unit}</td>
                    <td className="py-1.5 text-right">R$ {m.unitPrice.toFixed(2)}</td>
                    <td className="py-1.5 text-right font-semibold">R$ {(m.qty * m.unitPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-zinc-900 text-white p-4 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div><span className="text-zinc-400 block">Materiais</span><strong>R$ {totals.matCost.toFixed(2)}</strong></div>
            <div><span className="text-zinc-400 block">Mão de Obra</span><strong>R$ {laborCost.toFixed(2)}</strong></div>
            <div><span className="text-zinc-400 block">Sinal ({depositPct}%)</span><strong className="text-amber-300">R$ {totals.deposit.toFixed(2)}</strong></div>
            <div><span className="text-zinc-400 block">VALOR TOTAL</span><strong className="text-lg text-yellow-400">R$ {totals.total.toFixed(2)}</strong></div>
          </div>

          <div className="text-xs text-zinc-600 space-y-1">
            <p><strong>Prazo estimado:</strong> {estimatedDays}</p>
            <p><strong>Condições de pagamento:</strong> {paymentTerms}</p>
            <p className="text-[11px] text-zinc-500 pt-2">Os valores de materiais podem sofrer alteração conforme cotação vigente no ato da compra.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-5 no-print">
          {/* Templates */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">Modelos prontos:</span>
            {QUOTE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                onClick={() => applyTemplate(tpl)}
                className="px-3 py-1.5 rounded-lg bg-[#14181F] hover:bg-[#1C222D] border border-zinc-800 hover:border-yellow-400/50 text-xs text-zinc-200 cursor-pointer"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Form */}
            <div className="lg:col-span-8 space-y-4">
              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
                <h2 className="text-sm font-bold text-yellow-400 uppercase">1. Dados do Cliente e Serviço</h2>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título do Orçamento"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-sm text-white font-semibold"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nome do Cliente" className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
                  <input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="WhatsApp / Telefone (com DDD)" className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
                  <input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Endereço da Obra / Serviço" className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
                  <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white">
                    <option value="Residencial">Residencial</option>
                    <option value="Apartamento">Apartamento</option>
                    <option value="Comercial">Comercial</option>
                    <option value="Predial">Predial</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={serviceDescription}
                  onChange={(e) => setServiceDescription(e.target.value)}
                  placeholder="Descrição detalhada do serviço"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white"
                />
              </div>

              {/* Materials list */}
              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-yellow-400 uppercase">2. Lista de Materiais (Informe seus preços reais)</h2>
                    <p className="text-[11px] text-zinc-400">Não inventamos preços de mercado: digite o preço unitário da loja da sua cidade.</p>
                  </div>
                  <button onClick={addMaterialRow} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-400 text-black text-xs font-bold cursor-pointer">
                    <Plus className="w-3.5 h-3.5" /> Item
                  </button>
                </div>

                <div className="space-y-2">
                  {materials.map((m) => (
                    <div key={m.id} className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-[#0B0D10] border border-zinc-800">
                      <input
                        value={m.name}
                        onChange={(e) => updateMaterial(m.id, { name: e.target.value })}
                        placeholder="Nome do material"
                        className="col-span-5 px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        value={m.qty}
                        onChange={(e) => updateMaterial(m.id, { qty: Number(e.target.value) })}
                        className="col-span-2 px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-white font-mono"
                      />
                      <input
                        value={m.unit}
                        onChange={(e) => updateMaterial(m.id, { unit: e.target.value })}
                        className="col-span-1 px-1.5 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 text-center"
                      />
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={m.unitPrice}
                        onChange={(e) => updateMaterial(m.id, { unitPrice: Number(e.target.value) })}
                        placeholder="R$ unit"
                        className="col-span-3 px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-yellow-300 font-mono"
                      />
                      <button onClick={() => removeMaterial(m.id)} className="col-span-1 flex justify-center text-zinc-500 hover:text-red-400 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
                <h2 className="text-sm font-bold text-yellow-400 uppercase">3. Custos e Margem</h2>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-zinc-400 block mb-1">Mão de Obra (R$)</label>
                    <input type="number" min={0} value={laborCost} onChange={(e) => setLaborCost(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Deslocamento (R$)</label>
                    <input type="number" min={0} value={travelCost} onChange={(e) => setTravelCost(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Outros Custos (R$)</label>
                    <input type="number" min={0} value={otherCosts} onChange={(e) => setOtherCosts(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Margem (%)</label>
                    <input type="number" min={0} max={200} value={profitMarginPct} onChange={(e) => setProfitMarginPct(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Sinal Entrada (%)</label>
                    <input type="number" min={0} max={100} value={depositPct} onChange={(e) => setDepositPct(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-zinc-400 block mb-1">Prazo</label>
                    <input value={estimatedDays} onChange={(e) => setEstimatedDays(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-white" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as QuoteRecord["status"])} className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white">
                    <option value="rascunho">Rascunho</option>
                    <option value="enviado">Enviado</option>
                    <option value="aprovado">Aprovado</option>
                    <option value="recusado">Recusado</option>
                  </select>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-yellow-400/40 space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-400"><span>Materiais:</span><span className="font-mono">R$ {totals.matCost.toFixed(2)}</span></div>
                  <div className="flex justify-between text-zinc-400"><span>Mão de obra + Extras:</span><span className="font-mono">R$ {(laborCost + travelCost + otherCosts).toFixed(2)}</span></div>
                  <div className="flex justify-between text-zinc-400"><span>Margem ({profitMarginPct}%):</span><span className="font-mono">R$ {totals.marginVal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-base font-extrabold text-yellow-400 pt-1.5 border-t border-zinc-800">
                    <span>TOTAL:</span><span className="font-mono">R$ {totals.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-emerald-400">
                    <span>Sinal ({depositPct}%): R$ {totals.deposit.toFixed(2)}</span>
                    <span>Saldo: R$ {totals.balance.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button onClick={handleCopyWhatsApp} className="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer">
                    <Copy className="w-3.5 h-3.5" /> Copiar Texto WhatsApp
                  </button>
                  <button onClick={handleConvert} className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
                    <Briefcase className="w-4 h-4" /> Transformar em Ordem de Serviço
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Saved Quotes History */}
          {quotes.length > 0 && (
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Histórico de Orçamentos ({quotes.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {quotes.map((q) => {
                  const matSum = q.materials.reduce((s, m) => s + m.qty * m.unitPrice, 0);
                  const tot = (matSum + q.laborCost + q.travelCost + q.otherCosts) * (1 + q.profitMarginPct / 100);
                  return (
                    <div key={q.id} className="p-3.5 rounded-xl bg-[#0B0D10] border border-zinc-800 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{q.title}</p>
                        <p className="text-xs text-zinc-400">{q.clientName} • {q.createdAt} • <span className="uppercase text-yellow-400">{q.status}</span></p>
                        <p className="text-xs font-mono font-bold text-emerald-400 mt-0.5">R$ {tot.toFixed(2)}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => loadQuoteToEditor(q, false)} className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 cursor-pointer">Editar</button>
                        <button onClick={() => loadQuoteToEditor(q, true)} className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 cursor-pointer">Duplicar</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
