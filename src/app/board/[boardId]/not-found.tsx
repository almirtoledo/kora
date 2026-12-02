import Link from "next/link";
import { Brand } from "@/components/brand";

export default function BoardNotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-6">
      <div className="max-w-md text-center">
        <Brand />
        <p className="font-display mt-12 text-7xl font-medium tracking-[-0.07em] text-clay">
          Ops.
        </p>
        <h1 className="font-display mt-4 text-3xl font-medium tracking-[-0.04em]">
          Este quadro não está no seu mapa.
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          Ele pode ter sido removido ou você ainda não recebeu acesso.
        </p>
        <Link
          href="/board"
          className="mt-8 inline-flex h-12 items-center rounded-2xl bg-clay px-6 text-sm font-bold text-cream transition hover:bg-clay-deep focus-ring"
        >
          Voltar para meus quadros
        </Link>
      </div>
    </main>
  );
}
