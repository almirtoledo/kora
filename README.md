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

## Modelo e custo do experimento

- **Modelo testado:** Amazon Ergo (`amazon/ergo-1.0`), via OpenRouter, variante `high`.
- **Custo registrado até a publicação:** **US$ 4,76795** (aproximadamente **US$ 4,77**), somando a sessão principal e o subagente que construiu a landing page.
- **Tokens registrados:** 1.769.580 de entrada, 85.497 de saída, 127.416 de raciocínio e 23.654.208 de leitura de cache.

Os valores foram extraídos do registro local do OpenCode no momento da publicação e podem variar conforme a continuidade da sessão.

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

## Prompt original

Prompt enviado ao modelo no início do projeto, preservado sem correções:

```text
aqui inicie um projeto next js com bun como runtime e usando apenas apis do bun, usando também react hookform, tailwind, zod e base ui. estrutura enxuta.  O projeto é um quadro kanban estilo trello, e n´vel de personalização estilo trello também, porem com uma UI muito moderna, responsiva, com animações usando motion, transição de telas, web socket em tempo real, etc..quero que você seja um especialista em UI e em design centrado no usuário. Utilize cores modernas, nada muito vivo, gosto de cores meio apagadas, laranja, verde e café, veja como escolher cores de base, nada branco e nada preto. quero colorido, uns 5 ou 6 variações de cores após primária e secundária.

vou rodar com sqlite do bun. Etnão faça tudo funcionar perfeitamente.

um usuário cria uma conta, e já é feito o login no mesmo momento também, com uma boa XP. Mas também a página de login precisa ser feita pra quem já tem conta.

faça uma lading page, depois com tudo que tem nosso projeto, pode brilhar aqui, algo totalmente desruptivo, moderno, conceito. Escolha uma branding, logo, nome.

Cada usuário pode ter apenas um quadro, mas pode ser colaborativo, ele pode compartilhar o link do quadro adicionarndo outras pessoas que já tem conta, por e-mail, pra ser mebmbro do seu quadro. Veja a melhor forma de fazer isso. Deixe o dev server rodando na porta 3100 pra ir vendo o progresso
```
