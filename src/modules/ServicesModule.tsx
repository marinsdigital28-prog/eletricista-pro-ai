import React, { useState } from "react";
import { Briefcase, Users, CheckSquare, Square, Plus, Trash2, DollarSign } from "lucide-react";
import type { ClientRecord, QuoteRecord, ServiceOrderRecord } from "../types";

interface ServicesModuleProps {
  clients: ClientRecord[];
  quotes: QuoteRecord[];
  orders: ServiceOrderRecord[];
  onSaveClients: (next: ClientRecord[]) => void;
  onSaveOrders: (next: ServiceOrderRecord[]) => void;
}

export const ServicesModule: React.FC<ServicesModuleProps> = ({
  clients,
  quotes,
  orders,
  onSaveClients,
  onSaveOrders,
}) => {
  const [tab, setTab] = useState<"orders" | "clients">("orders");
  const [cName, setCName] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cAddr, setCAddr] = useState("");
  const [cProp, setCProp] = useState("Residencial");

  const [oTitle, setOTitle] = useState("");
  const [oClient, setOClient] = useState("");
  const [oValue, setOValue] = useState(300);
  const [oExpenses, setOExpenses] = useState(80);

  const revenue = orders.filter((o) => o.status === "concluido").reduce((s, o) => s + o.receivedValue, 0);
  const expenses = orders.filter((o) => o.status === "concluido").reduce((s, o) => s + o.expenses, 0);
  const profit = revenue - expenses;
  const approvedQuotes = quotes.filter((q) => q.status === "aprovado").length;
  const completedOrders = orders.filter((o) => o.status === "concluido").length;

  const addClient = () => {
    if (!cName.trim()) return;
    onSaveClients([
      {
        id: crypto.randomUUID(),
        name: cName.trim(),
        phone: cPhone,
        address: cAddr,
        propertyType: cProp,
        notes: "",
        createdAt: new Date().toLocaleDateString("pt-BR"),
      },
      ...clients,
    ]);
    setCName("");
    setCPhone("");
    setCAddr("");
  };

  const addOrder = () => {
    if (!oTitle.trim()) return;
    onSaveOrders([
      {
        id: crypto.randomUUID(),
        clientName: oClient.trim() || "Cliente",
        address: "",
        title: oTitle.trim(),
        status: "pendente",
        checklist: [
          { id: "1", text: "Desenergização e bloqueio NR-10", done: false },
          { id: "2", text: "Execução conforme NBR 5410", done: false },
          { id: "3", text: "Testes finais e limpeza", done: false },
        ],
        receivedValue: oValue,
        expenses: oExpenses,
        scheduledDate: new Date().toISOString().slice(0, 10),
        notes: "",
        createdAt: new Date().toLocaleDateString("pt-BR"),
      },
      ...orders,
    ]);
    setOTitle("");
    setOClient("");
  };

  const toggleChecklist = (orderId: string, itemId: string) => {
    onSaveOrders(
      orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              checklist: o.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
            }
          : o
      )
    );
  };

  const updateOrderStatus = (orderId: string, status: ServiceOrderRecord["status"]) => {
    onSaveOrders(orders.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const removeOrder = (orderId: string) => {
    onSaveOrders(orders.filter((o) => o.id !== orderId));
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-wider">
          <Briefcase className="w-4 h-4" /> Gestão Profissional do Eletricista
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Meus Serviços & Clientes</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Acompanhe ordens de serviço com checklist técnico, cadastre clientes e controle faturamento e lucro estimado.
        </p>
      </div>

      {/* KPI Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-400">Clientes</p>
          <p className="text-xl font-extrabold text-white font-mono mt-0.5">{clients.length}</p>
        </div>
        <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-400">Orçamentos / Aprov.</p>
          <p className="text-xl font-extrabold text-sky-400 font-mono mt-0.5">{quotes.length} / {approvedQuotes}</p>
        </div>
        <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-400">Serviços Concluídos</p>
          <p className="text-xl font-extrabold text-emerald-400 font-mono mt-0.5">{completedOrders}</p>
        </div>
        <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-400">Faturamento</p>
          <p className="text-lg font-extrabold text-white font-mono mt-0.5">R$ {revenue.toFixed(0)}</p>
        </div>
        <div className="rounded-xl bg-[#14181F] border border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-400">Despesas</p>
          <p className="text-lg font-extrabold text-red-400 font-mono mt-0.5">R$ {expenses.toFixed(0)}</p>
        </div>
        <div className="rounded-xl bg-[#14181F] border border-yellow-400/40 p-3">
          <p className="text-[11px] text-zinc-400">Lucro Estimado</p>
          <p className="text-lg font-extrabold text-yellow-400 font-mono mt-0.5">R$ {profit.toFixed(0)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("orders")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${tab === "orders" ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-300 border border-zinc-800"}`}
        >
          <DollarSign className="w-4 h-4" /> Ordens de Serviço ({orders.length})
        </button>
        <button
          onClick={() => setTab("clients")}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${tab === "clients" ? "bg-yellow-400 text-black" : "bg-[#14181F] text-zinc-300 border border-zinc-800"}`}
        >
          <Users className="w-4 h-4" /> Clientes ({clients.length})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-4">
              <label className="text-[11px] text-zinc-400 block mb-1">Novo Serviço</label>
              <input value={oTitle} onChange={(e) => setOTitle(e.target.value)} placeholder="Ex.: Troca de Disjuntor e Revisão QDC" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            </div>
            <div className="sm:col-span-3">
              <label className="text-[11px] text-zinc-400 block mb-1">Cliente</label>
              <input value={oClient} onChange={(e) => setOClient(e.target.value)} placeholder="Nome do cliente" className="w-full px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] text-zinc-400 block mb-1">Valor (R$)</label>
              <input type="number" value={oValue} onChange={(e) => setOValue(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white font-mono" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] text-zinc-400 block mb-1">Despesas (R$)</label>
              <input type="number" value={oExpenses} onChange={(e) => setOExpenses(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white font-mono" />
            </div>
            <button onClick={addOrder} className="sm:col-span-1 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs flex items-center justify-center cursor-pointer">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-6 text-center text-sm text-zinc-400">
              Nenhuma ordem de serviço cadastrada ainda. Crie uma acima ou converta um orçamento aprovado!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <div key={order.id} className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">{order.title}</p>
                      <p className="text-xs text-zinc-400">{order.clientName} • {order.scheduledDate}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as ServiceOrderRecord["status"])}
                        className="px-2 py-1 rounded-lg bg-[#0B0D10] border border-zinc-700 text-[11px] text-yellow-400 font-semibold"
                      >
                        <option value="pendente">Pendente</option>
                        <option value="em_andamento">Em andamento</option>
                        <option value="concluido">Concluído</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                      <button onClick={() => removeOrder(order.id)} className="text-zinc-500 hover:text-red-400 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs font-mono">
                    <span className="text-emerald-400">Receita: R$ {order.receivedValue.toFixed(2)}</span>
                    <span className="text-zinc-400">Desp.: R$ {order.expenses.toFixed(2)}</span>
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                    {order.checklist.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => toggleChecklist(order.id, item.id)}
                        className="w-full flex items-center gap-2 text-left text-xs text-zinc-300 cursor-pointer"
                      >
                        {item.done ? <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Square className="w-3.5 h-3.5 text-zinc-500 shrink-0" />}
                        <span className={item.done ? "line-through text-zinc-500" : ""}>{item.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#14181F] border border-zinc-800 p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nome do cliente" className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="WhatsApp / Telefone" className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            <input value={cAddr} onChange={(e) => setCAddr(e.target.value)} placeholder="Endereço" className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            <button onClick={addClient} className="sm:col-span-2 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs cursor-pointer">
              + Cadastrar
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {clients.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-[#14181F] border border-zinc-800 text-xs space-y-1">
                <p className="text-sm font-bold text-white">{c.name}</p>
                <p className="text-yellow-400 font-mono">{c.phone || "Sem telefone"}</p>
                <p className="text-zinc-400">{c.address || "Sem endereço"}</p>
                <p className="text-[10px] text-zinc-500">{c.propertyType} • Cadastrado em {c.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
