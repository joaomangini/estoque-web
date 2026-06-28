# Estoque Web

Frontend do sistema de controle de estoque e patrimônio, construído com Next.js e Tailwind CSS.

**Demo ao vivo:** https://estoque-web-six.vercel.app/login

> Servidor gratuito (Render free tier) — primeira requisição pode levar ~50s para acordar.

## Tecnologias

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Deploy: Vercel

## Funcionalidades

- Autenticação (login e cadastro)
- Itens em estoque — cadastro com SKU e estoque mínimo, destaque visual para itens com estoque baixo
- Movimentações — registro de entradas (IN) e saídas (OUT) com atualização automática do estoque
- Categorias, fornecedores e localizações — CRUDs auxiliares
- Redirecionamento automático para login quando não autenticado

## Como rodar localmente

```bash
npm install
```

Crie o arquivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=https://estoque-api-qg3l.onrender.com/api
```

```bash
npm run dev
```

Acesse: http://localhost:3001

## API

Consome a [Estoque API](https://github.com/joaomangini/estoque-api) — NestJS + Prisma + PostgreSQL (Neon).
