"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/lib/client";

export function InviteAccept({
  token,
  boardTitle,
}: {
  token: string;
  boardTitle: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function accept() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest<{ boardId: string }>(
        `/api/invites/${token}/accept`,
        { method: "POST" },
      );
      router.push(`/board/${data.boardId}`);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível aceitar o convite.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        onClick={accept}
        disabled={loading}
        className="group font-display flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-clay text-sm font-semibold text-cream transition hover:bg-clay-deep disabled:opacity-65 focus-ring"
      >
        {loading ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <>
            Entrar em {boardTitle}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </button>
      {error && <p className="mt-3 text-xs text-clay-deep">{error}</p>}
    </div>
  );
}
