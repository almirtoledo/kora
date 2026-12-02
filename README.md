# Kora

**Ideias merecem movimento.**

Kora é um quadro Kanban colaborativo, com uma interface editorial, cores terrosas e sincronização em tempo real. Cada pessoa tem um quadro próprio e pode participar dos quadros de outras pessoas por convite.

## Stack

- [Next.js 16](https://nextjs.org/) com App Router, executado pelo runtime do Bun
- [Bun](https://bun.sh/) para runtime, scripts, senhas (`Bun.password`), IDs e WebSocket (`Bun.serve`)
- SQLite com `bun:sqlite`
- React Hook Form + Zod
- Tailwind CSS 4
- Base UI para diálogos, menus e toasts
- Motion para animações
- dnd-kit para drag and drop

## Como rodar

```bash
bun install
bun run dev
```

Abra [http://localhost:3100](http://localhost:3100).

O script de desenvolvimento sobe dois processos:

- `3100`: aplicação Next.js
- `3101`: servidor Bun de WebSocket e presença

O banco local é criado automaticamente em `data/kora.sqlite`.

## Scripts

- `bun run dev` — app + WebSocket em desenvolvimento
- `bun run build` — build de produção do Next.js
- `bun run start` — app + WebSocket em produção
- `bun run lint` — ESLint
- `bun run db:reset` — apaga o banco local

## Estrutura

```text
server/realtime.ts       WebSocket, salas por quadro e presença
scripts/                 Processos de dev, produção e reset do banco
src/app/                 Rotas, páginas e APIs
src/components/          Landing, autenticação e quadro
src/lib/                 Banco, sessão, consultas, schemas e realtime
src/types.ts             Tipos compartilhados
```

## Colaboração

- O criador pode adicionar pessoas pelo e-mail de uma conta existente.
- O link do quadro também pode ser compartilhado. Quem ainda não tem conta cria uma e volta para o convite.
- Cada usuário possui apenas um quadro como criador, mas pode ser membro de vários.
- Cartões, colunas, ordem, membros e presença são sincronizados por WebSocket.

## Variáveis opcionais

- `REALTIME_PORT` — porta do WebSocket, padrão `3101`
- `NEXT_PUBLIC_REALTIME_PORT` — porta usada pelo navegador, padrão `3101`
- `KORA_REALTIME_SECRET` — segredo do canal interno de publicação

Em produção, defina `KORA_REALTIME_SECRET` com um valor privado e mantenha a porta de WebSocket acessível para os clientes.
