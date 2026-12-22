import React, { useMemo, useState } from "react";
import { Package, Search, PlusCircle, CheckCircle2 } from "lucide-react";
import { MATERIAL_CATEGORIES, MATERIALS_CATALOG, type MaterialCategory, type MaterialCatalogItem } from "../data/materialsData";
import { loadCustomMaterialPrices, saveCustomMaterialPrices } from "../lib/storage";

interface MaterialsModuleProps {
  onAddMaterialToQuote: (item: MaterialCatalogItem, unitPrice: number) => void;
}

export const MaterialsModule: React.FC<MaterialsModuleProps> = ({ onAddMaterialToQuote }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<MaterialCategory | "Todas">("Todas");
  const [prices, setPrices] = useState<Record<string, number>>(loadCustomMaterialPrices());
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return MATERIALS_CATALOG.filter((item) => {
      const catOk = category === "Todas" || item.category === category;
      const textOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [search, category]);

  const updatePrice = (key: string, val: number) => {
    const next = { ...prices, [key]: Math.max(0, val) };
    setPrices(next);
    saveCustomMaterialPrices(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <Package className="w-4 h-4" /> Catálogo Técnico • ABNT NBR 5410
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Biblioteca de Materiais Elétricos</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Consulte especificações técnicas, normas aplicáveis, cadastre seus próprios preços de compra e envie direto para o orçamento.
        </p>
      </div>

      {/* Search + Category filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cabo, disjuntor, DR, DPS, tomada, eletroduto..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#14181F] border border-zinc-800 text-sm text-white focus:border-yellow-400 outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCategory("Todas")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${category === "Todas" ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-400 border border-zinc-800"}`}
          >
            Todas ({MATERIALS_CATALOG.length})
          </button>
          {MATERIAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${category === cat ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-400 border border-zinc-800 hover:text-white"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const price = prices[item.key] ?? 0;
          return (
            <div key={item.key} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-yellow-400/15 text-yellow-400 text-[10px] font-bold uppercase">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">Unid.: {item.unit}</span>
                </div>
                <h2 className="text-sm font-bold text-white leading-snug">{item.name}</h2>
                <p className="text-xs text-zinc-400">{item.description}</p>
                <div className="p-2.5 rounded-xl bg-[#0B0D10] border border-zinc-800 text-[11px] space-y-1">
                  <p className="text-zinc-300"><strong className="text-zinc-100">Especificação:</strong> {item.specs}</p>
                  <p className="text-zinc-400"><strong className="text-zinc-200">Aplicação:</strong> {item.applications}</p>
                  <p className="text-amber-300/90"><strong>Norma:</strong> {item.normNote}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-zinc-400">Seu preço (R$):</span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={price}
                    onChange={(e) => updatePrice(item.key, Number(e.target.value))}
                    className="w-20 px-2 py-1 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-yellow-300 font-mono"
                  />
                </div>
                <button
                  onClick={() => {
                    onAddMaterialToQuote(item, price);
                    setAddedKey(item.key);
                    setTimeout(() => setAddedKey(null), 1800);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold cursor-pointer"
                >
                  {addedKey === item.key ? <CheckCircle2 className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
                  {addedKey === item.key ? "Adicionado!" : "Orçamento"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
