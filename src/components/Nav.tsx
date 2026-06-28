"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearTokens } from "@/lib/api";

export default function Nav() {
  const router = useRouter();
  function logout() { clearTokens(); router.push("/login"); }

  return (
    <nav className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3">
      <div className="flex items-center gap-6">
        <Link href="/itens" className="font-bold text-orange-600">
          📦 Estoque
        </Link>
        <Link href="/itens" className="text-sm text-zinc-600 hover:text-orange-600">Itens</Link>
        <Link href="/movimentacoes" className="text-sm text-zinc-600 hover:text-orange-600">Movimentações</Link>
        <Link href="/categorias" className="text-sm text-zinc-600 hover:text-orange-600">Categorias</Link>
        <Link href="/fornecedores" className="text-sm text-zinc-600 hover:text-orange-600">Fornecedores</Link>
        <Link href="/localizacoes" className="text-sm text-zinc-600 hover:text-orange-600">Localizações</Link>
      </div>
      <button onClick={logout} className="text-sm text-zinc-500 hover:text-zinc-800">Sair</button>
    </nav>
  );
}
