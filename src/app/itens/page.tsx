"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "@/lib/api";
import Nav from "@/components/Nav";

type Category = { id: string; name: string };
type Item = {
  id: string; name: string; sku?: string; minStock: number; stock: number;
  category?: Category;
};

export default function ItensPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [minStock, setMinStock] = useState("0");
  const [catId, setCatId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    Promise.all([apiFetch("/items"), apiFetch("/categories")])
      .then(([i, c]) => { setItems(i); setCategories(c); })
      .catch(() => router.push("/login"));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await apiFetch("/items", {
        method: "POST",
        body: JSON.stringify({ name, sku: sku || undefined, minStock: Number(minStock), categoryId: catId || undefined }),
      });
      setName(""); setSku(""); setMinStock("0"); setCatId("");
      setItems(await apiFetch("/items"));
    } catch (err) { setError(err instanceof Error ? err.message : "Erro ao salvar"); }
    finally { setLoading(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remover item?")) return;
    await apiFetch(`/items/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Nav />
      <main className="mx-auto max-w-3xl p-6">
        <h1 className="mb-4 text-xl font-bold text-zinc-800">Itens em Estoque</h1>

        <form onSubmit={handleAdd} className="mb-6 rounded-xl bg-white p-4 shadow-sm">
          <p className="mb-3 font-medium text-zinc-700">Novo item</p>
          {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <input placeholder="Nome do item" value={name} onChange={(e) => setName(e.target.value)} required
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <input placeholder="SKU (opcional)" value={sku} onChange={(e) => setSku(e.target.value)}
              className="w-32 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <input placeholder="Estoque mínimo" type="number" min="0" value={minStock} onChange={(e) => setMinStock(e.target.value)}
              className="w-36 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <select value={catId} onChange={(e) => setCatId(e.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500">
              <option value="">Categoria...</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button type="submit" disabled={loading}
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50">
              {loading ? "..." : "Adicionar"}
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {items.map((item) => {
            const low = item.stock <= item.minStock;
            return (
              <div key={item.id} className={`flex items-center justify-between rounded-xl px-4 py-3 shadow-sm ${low ? "bg-red-50 border border-red-200" : "bg-white"}`}>
                <div>
                  <p className="font-medium text-zinc-800">
                    {item.name}
                    {item.sku && <span className="ml-2 text-xs text-zinc-400">#{item.sku}</span>}
                    {low && <span className="ml-2 text-xs font-medium text-red-600">⚠ Estoque baixo</span>}
                  </p>
                  <p className="text-sm text-zinc-500">
                    Estoque: <span className={`font-semibold ${low ? "text-red-600" : "text-zinc-800"}`}>{item.stock}</span>
                    {" "}· Mínimo: {item.minStock}
                    {item.category && ` · ${item.category.name}`}
                  </p>
                </div>
                <button onClick={() => handleDelete(item.id)} className="text-xs text-red-500 hover:text-red-700">Remover</button>
              </div>
            );
          })}
          {items.length === 0 && <p className="text-center text-zinc-400">Nenhum item cadastrado.</p>}
        </div>
      </main>
    </div>
  );
}
