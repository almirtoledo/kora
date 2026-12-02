"use client";

import { Dialog } from "@base-ui/react/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { Settings2, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/toast-provider";
import { apiRequest } from "@/lib/client";
import { boardSchema } from "@/lib/schemas";
import type { Board } from "@/types";
import type { z } from "zod";

type BoardSettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  board: Board;
  onBoardChange: (board: Board) => void;
};

type BoardInput = z.infer<typeof boardSchema>;

export function BoardSettingsDialog({
  open,
  onOpenChange,
  board,
  onBoardChange,
}: BoardSettingsDialogProps) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BoardInput>({
    resolver: zodResolver(boardSchema),
    defaultValues: {
      title: board.title,
      description: board.description,
    },
  });

  useEffect(() => {
    if (open) {
      reset({ title: board.title, description: board.description });
    }
  }, [board.description, board.title, open, reset]);

  async function submit(values: BoardInput) {
    try {
      const data = await apiRequest<{ board: Board }>(
        `/api/boards/${board.id}`,
        { method: "PATCH", body: JSON.stringify(values) },
      );
      onBoardChange(data.board);
      onOpenChange(false);
      toast.add({ title: "Quadro atualizado", type: "success" });
    } catch (error) {
      toast.add({
        title: "Não foi possível salvar",
        description: error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[101] w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] border border-line bg-canvas p-6 card-shadow outline-none transition duration-200 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <Settings2 className="mb-4 size-6 text-clay" />
              <Dialog.Title className="font-display text-2xl font-medium tracking-[-0.04em]">
                A cara do seu quadro
              </Dialog.Title>
              <Dialog.Description className="mt-1.5 text-sm text-muted">
                Dê um nome e um propósito ao espaço.
              </Dialog.Description>
            </div>
            <Dialog.Close className="rounded-xl border border-line bg-paper p-2 text-muted hover:text-ink focus-ring">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-xs font-bold">Nome do quadro</span>
              <input
                {...register("title")}
                className="h-12 w-full rounded-2xl border border-line bg-paper/55 px-4 text-sm outline-none focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10"
              />
              {errors.title && (
                <span className="mt-1.5 block text-xs text-clay-deep">
                  {errors.title.message}
                </span>
              )}
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold">Descrição</span>
              <textarea
                {...register("description")}
                rows={3}
                className="w-full resize-none rounded-2xl border border-line bg-paper/55 p-4 text-sm leading-relaxed outline-none focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10"
                placeholder="O que este quadro ajuda a mover?"
              />
            </label>
            <button
              disabled={isSubmitting}
              className="font-display h-12 w-full rounded-2xl bg-clay text-sm font-semibold text-cream hover:bg-clay-deep disabled:opacity-60 focus-ring"
            >
              {isSubmitting ? "Guardando…" : "Salvar quadro"}
            </button>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
