import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { InviteAccept } from "./invite-accept";
import { Brand } from "@/components/brand";
import { getCurrentUser } from "@/lib/auth";
import { getBoardIdByShareToken } from "@/lib/data";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Convite para um quadro",
};

export const instant = false;

type InviteRow = {
  id: string;
  title: string;
  description: string;
  ownerName: string;
  isMember: number;
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/convite/${token}`)}`);
  }

  const boardId = getBoardIdByShareToken(token);

  if (!boardId) {
    return (
      <InviteShell>
        <p className="font-display text-6xl font-medium tracking-[-0.06em] text-clay">
          Hmm.
        </p>
        <h1 className="font-display mt-4 text-3xl font-medium tracking-[-0.04em]">
          Este convite saiu de circulação.
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          Peça um novo link para quem administra o quadro.
        </p>
        <Link
          href="/board"
          className="mt-8 inline-flex h-12 items-center rounded-2xl bg-clay px-6 text-sm font-bold text-cream hover:bg-clay-deep"
        >
          Ir para meus quadros
        </Link>
      </InviteShell>
    );
  }

  const invite = db
    .query(
      `SELECT b.id, b.title, b.description, u.name AS ownerName,
              EXISTS(
                SELECT 1 FROM board_members bm
                WHERE bm.board_id = b.id AND bm.user_id = ?
              ) AS isMember
       FROM boards b
       JOIN users u ON u.id = b.owner_id
       WHERE b.id = ?`,
    )
    .get(user.id, boardId) as InviteRow;

  if (invite.isMember) redirect(`/board/${boardId}`);

  return (
    <InviteShell>
      <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-clay/12 text-clay">
        <span className="font-display text-2xl font-semibold">K</span>
      </div>
      <p className="mt-7 text-xs font-bold tracking-[0.2em] text-clay uppercase">
        Um convite de {invite.ownerName}
      </p>
      <h1 className="font-display mt-3 text-4xl font-medium tracking-[-0.05em]">
        {invite.title}
      </h1>
      {invite.description && (
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted">
          {invite.description}
        </p>
      )}
      <div className="mt-7 rounded-2xl border border-line bg-paper/60 p-4 text-left">
        <p className="text-xs font-bold text-ink-soft">Você entra como colaborador</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Poderá criar, mover e editar cartões. Seu próprio quadro continua
          separado e só seu.
        </p>
      </div>
      <InviteAccept token={token} boardTitle={invite.title} />
      <Link
        href="/board"
        className="mt-5 inline-block text-xs font-semibold text-muted underline decoration-line underline-offset-4 hover:text-ink"
      >
        Agora não, ir para meus quadros
      </Link>
    </InviteShell>
  );
}

function InviteShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-canvas px-5 py-12">
      <div className="absolute -top-32 -left-32 size-96 rounded-full bg-ochre/15 blur-3xl" />
      <div className="absolute -right-32 -bottom-32 size-96 rounded-full bg-moss/15 blur-3xl" />
      <div className="absolute top-7 left-7">
        <Brand />
      </div>
      <div className="relative w-full max-w-md rounded-[2rem] border border-line bg-cream/65 p-8 text-center card-shadow sm:p-10">
        {children}
      </div>
    </main>
  );
}
