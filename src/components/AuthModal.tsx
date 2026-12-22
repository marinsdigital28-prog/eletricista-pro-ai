import React, { useState } from "react";
import { X, Cloud, LogOut, CheckCircle2 } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface AuthModalProps {
  open: boolean;
  userEmail: string | null;
  onClose: () => void;
  onAuthChange: (email: string | null) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, userEmail, onClose, onAuthChange }) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setMsg("");
    setErr("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user?.email) {
          onAuthChange(data.user.email);
          setMsg("Conta criada! Verifique seu e-mail se a confirmação estiver ativa.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuthChange(data.user?.email ?? null);
        setMsg("Conectado com sucesso à nuvem Supabase!");
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onAuthChange(null);
    setMsg("Sessão encerrada. Seus dados continuam salvos localmente no dispositivo.");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#14181F] border border-zinc-800 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-sm">
            <Cloud className="w-4 h-4" /> Sincronização em Nuvem (Supabase)
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-400">
          O app funciona 100% offline no seu celular/computador. Entrar com sua conta é opcional e permite sincronizar seu progresso e orçamentos no banco Supabase.
        </p>

        {!isSupabaseConfigured ? (
          <div className="p-3 rounded-xl bg-amber-950/50 border border-yellow-500/40 text-xs text-amber-200">
            Variáveis <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> não configuradas neste ambiente. Modo local ativo.
          </div>
        ) : userEmail ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center gap-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Conectado como <strong>{userEmail}</strong></span>
            </div>
            <button onClick={handleLogout} className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer">
              <LogOut className="w-4 h-4" /> Sair da Conta
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-2">
              <button type="button" onClick={() => setMode("login")} className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${mode === "login" ? "bg-yellow-400 text-black" : "bg-[#0B0D10] text-zinc-400"}`}>Entrar</button>
              <button type="button" onClick={() => setMode("signup")} className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${mode === "signup" ? "bg-yellow-400 text-black" : "bg-[#0B0D10] text-zinc-400"}`}>Criar Conta</button>
            </div>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu e-mail" className="w-full px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha (mín. 6 caracteres)" className="w-full px-3 py-2 rounded-xl bg-[#0B0D10] border border-zinc-700 text-xs text-white" />
            {err && <p className="text-xs text-red-400">{err}</p>}
            {msg && <p className="text-xs text-emerald-400">{msg}</p>}
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-extrabold cursor-pointer disabled:opacity-50">
              {loading ? "Conectando..." : mode === "login" ? "Entrar e Sincronizar" : "Criar Conta"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
