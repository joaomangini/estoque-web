"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "@/lib/api";
import Nav from "@/components/Nav";

type Item = { id: string; name: string; stock: number };
type Movement = {
  id: string; type: string; quantity: number; notes?: string; createdAt: string;
  item: { name: string };
};

export default function MovimentacoesPage() {
  const router = useRouter();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [itemId, setItemId] = useState("");
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    Promise.all([apiFetch("/movements"), apiFetch("/items")])
      .then(([m, i]) => { setMovements(m); setItems(i); })
      .catch(() => router.push("/login"));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await apiFetch("/movements", {
        method: "POST",
        body: JSON.stringify({ itemId, type, quantity: Number(quantity), notes: notes || undefined }),
      });
      setItemId(""); setQuantity("1"); setNotes("");
      const [m, i] = await Promise.all([apiFetch("/movements"), apiFetch("/items")]);
      setMovements(m); setItems(i);
    } catch (err) { setError(err instanceof Error ? err.message : "Erro ao registrar"); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Nav />
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="mb-4 text-xl font-bold text-zinc-800">Movimentações</h1>

        <form onSubmit={handleAdd} className="mb-6 rounded-xl bg-white p-4 shadow-sm">
          <p className="mb-3 font-medium text-zinc-700">Registrar movimentação</p>
          {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <select value={itemId} onChange={(e) => setItemId(e.target.value)} required
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500">
              <option value="">Selecionar item...</option>
              {items.map((i) => <option key={i.id} value={i.id}>{i.name} (estoque: {i.stock})</option>)}
            </select>
            <select value={type} onChange={(e) => setType(e.target.value as "IN" | "OUT")}
              className="w-28 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500">
              <option value="IN">Entrada</option>
              <option value="OUT">Saída</option>
            </select>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required
              className="w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <input placeholder="Observação (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <button type="submit" disabled={loading}
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50">
              {loading ? "..." : "Registrar"}
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {movements.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
              <div>
                <p className="font-medium text-zinc-800">{m.item.name}</p>
                <p className="text-sm text-zinc-500">
                  {new Date(m.createdAt).toLocaleString("pt-BR")}
                  {m.notes && ` · ${m.notes}`}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${m.type === "IN" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {m.type === "IN" ? "+" : "-"}{m.quantity}
              </span>
            </div>
          ))}
          {movements.length === 0 && <p className="text-center text-zinc-400">Nenhuma movimentação registrada.</p>}
        </div>
      </main>
    </div>
  );
}
