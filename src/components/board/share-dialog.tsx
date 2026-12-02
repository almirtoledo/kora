"use client";

import { Dialog } from "@base-ui/react/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Copy,
  Link2,
  Mail,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSyncExternalStore, useState } from "react";
import { useForm } from "react-hook-form";
import { Avatar } from "@/components/brand";
import { useToast } from "@/components/toast-provider";
import { apiRequest } from "@/lib/client";
import { inviteSchema } from "@/lib/schemas";
import type { Board } from "@/types";
import type { z } from "zod";

type ShareDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  board: Board;
  currentUserId: string;
  onlineIds: Set<string>;
  onBoardChange: (board: Board) => void;
};

type InviteInput = z.infer<typeof inviteSchema>;

export function ShareDialog({
  open,
  onOpenChange,
  board,
  currentUserId,
  onlineIds,
  onBoardChange,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InviteInput>({ resolver: zodResolver(inviteSchema) });

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

  const inviteLink = `${origin}/convite/${board.shareToken}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.add({
        title: "Não foi possível copiar",
        description: "Selecione o link e copie manualmente.",
        type: "error",
      });
    }
  }

  async function invite(values: InviteInput) {
    try {
      const data = await apiRequest<{
        board: Board;
        invitedName: string;
      }>(`/api/boards/${board.id}/members`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      onBoardChange(data.board);
      reset();
      toast.add({
        title: `${data.invitedName} entrou para o quadro`,
        description: "Agora vocês podem mover ideias juntos.",
        type: "success",
      });
    } catch (error) {
      setError("email", {
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível convidar.",
      });
    }
  }

  async function removeMember(userId: string) {
    setRemoving(userId);
    try {
      await apiRequest(`/api/boards/${board.id}/members/${userId}`, {
        method: "DELETE",
      });

      if (userId === currentUserId) {
        onOpenChange(false);
        router.push("/board");
        router.refresh();
        return;
      }

      const data = await apiRequest<{ board: Board }>(
        `/api/boards/${board.id}`,
      );
      onBoardChange(data.board);
      toast.add({ title: "Pessoa removida do quadro", type: "success" });
    } catch (error) {
      toast.add({
        title: "Não foi possível remover",
        description: error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
    } finally {
      setRemoving(null);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[101] max-h-[min(44rem,calc(100dvh-2rem))] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[1.75rem] border border-line bg-canvas p-6 card-shadow outline-none transition duration-200 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-moss uppercase">
                Criar junto é melhor
              </p>
              <Dialog.Title className="font-display mt-1 text-2xl font-medium tracking-[-0.04em]">
                Traga sua gente para o fluxo.
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted">
                Quem entrar pode criar, mover e editar cartões com você.
              </Dialog.Description>
            </div>
            <Dialog.Close className="rounded-xl border border-line bg-paper p-2 text-muted hover:text-ink focus-ring">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <div className="mt-6 rounded-2xl border border-line bg-paper/65 p-4">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Link2 className="size-4 text-clay" /> Link de convite
            </div>
            <div className="mt-3 flex gap-2">
              <div className="min-w-0 flex-1 truncate rounded-xl border border-line bg-cream px-3 py-3 text-xs text-muted">
                {inviteLink || "Preparando link…"}
              </div>
              <button
                onClick={copyLink}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-ink px-4 text-xs font-bold text-cream transition hover:bg-coffee focus-ring"
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
              O link funciona para quem já tem conta e para quem ainda vai
              criar a sua.
            </p>
          </div>

          {board.role === "owner" && (
            <form onSubmit={handleSubmit(invite)} className="mt-5">
              <label className="text-xs font-bold text-ink-soft">
                Adicionar por e-mail
              </label>
              <div className="mt-2 flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Mail className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted" />
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="pessoa@exemplo.com"
                    className="h-12 w-full rounded-2xl border border-line bg-paper/55 pr-3 pl-10 text-sm outline-none transition focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10"
                  />
                </div>
                <button
                  disabled={isSubmitting}
                  className="flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-clay px-4 text-xs font-bold text-cream hover:bg-clay-deep disabled:opacity-60 focus-ring"
                >
                  <UserPlus className="size-4" />
                  {isSubmitting ? "Adicionando…" : "Adicionar"}
                </button>
              </div>
              {errors.email && (
                <p className="mt-2 text-xs leading-relaxed text-clay-deep">
                  {errors.email.message}
                </p>
              )}
            </form>
          )}

          <div className="mt-7">
            <div className="flex items-center gap-2 text-xs font-bold text-ink-soft">
              <Users className="size-4 text-moss" />
              {board.members.length}{" "}
              {board.members.length === 1 ? "pessoa" : "pessoas"} no quadro
            </div>
            <div className="mt-3 space-y-2">
              {board.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-2xl border border-line/70 bg-paper/40 p-3"
                >
                  <Avatar
                    name={member.name}
                    color={member.color}
                    size="md"
                    online={onlineIds.has(member.id)}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {member.name}
                      {member.id === currentUserId && (
                        <span className="font-normal text-muted"> (você)</span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {member.email}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold tracking-wide text-muted uppercase">
                    {member.role === "owner" ? "Criador" : "Membro"}
                  </span>
                  {member.role !== "owner" &&
                    (board.role === "owner" ||
                      member.id === currentUserId) && (
                      <button
                        onClick={() => removeMember(member.id)}
                        disabled={removing === member.id}
                        className="rounded-lg px-2 py-1 text-[11px] font-semibold text-clay-deep transition hover:bg-clay/10 disabled:opacity-50"
                      >
                        {member.id === currentUserId ? "Sair" : "Remover"}
                      </button>
                    )}
                </div>
              ))}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
