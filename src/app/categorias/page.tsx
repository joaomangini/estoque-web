"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "@/lib/api";
import Nav from "@/components/Nav";

type Item = { id: string; name: string };

export default function CategoriasPage() {
  const router = useRouter();
  const [list, setList] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    apiFetch("/categories").then(setList).catch(() => router.push("/login"));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      await apiFetch("/categories", { method: "POST", body: JSON.stringify({ name }) });
      setName(""); setList(await apiFetch("/categories"));
    } catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remover?")) return;
    await apiFetch(`/categories/${id}`, { method: "DELETE" });
    setList((p) => p.filter((i) => i.id !== id));
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Nav />
      <main className="mx-auto max-w-xl p-6">
        <h1 className="mb-4 text-xl font-bold text-zinc-800">Categorias</h1>
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input placeholder="Nova categoria" value={name} onChange={(e) => setName(e.target.value)} required
            className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <button type="submit" className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
            Adicionar
          </button>
        </form>
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        <div className="space-y-2">
          {list.map((i) => (
            <div key={i.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
              <span className="font-medium text-zinc-800">{i.name}</span>
              <button onClick={() => handleDelete(i.id)} className="text-xs text-red-500 hover:text-red-700">Remover</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
