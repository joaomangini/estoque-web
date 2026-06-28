"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "@/lib/api";
import Nav from "@/components/Nav";

type Supplier = { id: string; name: string; contact?: string; email?: string };

export default function FornecedoresPage() {
  const router = useRouter();
  const [list, setList] = useState<Supplier[]>([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) { router.push("/login"); return; }
    apiFetch("/suppliers").then(setList).catch(() => router.push("/login"));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      await apiFetch("/suppliers", { method: "POST", body: JSON.stringify({ name, contact: contact || undefined, email: email || undefined }) });
      setName(""); setContact(""); setEmail("");
      setList(await apiFetch("/suppliers"));
    } catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remover?")) return;
    await apiFetch(`/suppliers/${id}`, { method: "DELETE" });
    setList((p) => p.filter((s) => s.id !== id));
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Nav />
      <main className="mx-auto max-w-2xl p-6">
        <h1 className="mb-4 text-xl font-bold text-zinc-800">Fornecedores</h1>
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required
            className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="Contato" value={contact} onChange={(e) => setContact(e.target.value)}
            className="w-36 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <input placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-44 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
          <button type="submit" className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700">
            Adicionar
          </button>
        </form>
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        <div className="space-y-2">
          {list.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm">
              <div>
                <p className="font-medium text-zinc-800">{s.name}</p>
                <p className="text-sm text-zinc-500">{[s.contact, s.email].filter(Boolean).join(" · ") || "Sem contato"}</p>
              </div>
              <button onClick={() => handleDelete(s.id)} className="text-xs text-red-500 hover:text-red-700">Remover</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
