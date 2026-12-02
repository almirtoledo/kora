"use client";

import { Dialog } from "@base-ui/react/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Trash2, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Avatar } from "@/components/brand";
import { colorNames } from "@/lib/client";
import { cardSchema, type CardInput } from "@/lib/schemas";
import { CARD_COLORS, type Card, type Member } from "@/types";

type CardDialogProps = {
  card: Card | null;
  members: Member[];
  onClose: () => void;
  onSave: (cardId: string, values: Partial<Card>) => Promise<void>;
  onDelete: (cardId: string) => Promise<void>;
};

export function CardDialog({
  card,
  members,
  onClose,
  onSave,
  onDelete,
}: CardDialogProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CardInput>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      title: "",
      description: "",
      color: "clay",
      assigneeId: null,
    },
  });

  useEffect(() => {
    if (card) {
      reset({
        title: card.title,
        description: card.description,
        color: card.color as CardInput["color"],
        assigneeId: card.assigneeId,
      });
    }
  }, [card, reset]);

  const selectedColor = useWatch({ control, name: "color" });
  const creator = members.find((member) => member.id === card?.createdBy);

  async function submit(values: CardInput) {
    if (!card) return;
    await onSave(card.id, values);
  }

  function closeDialog() {
    setConfirmDelete(false);
    onClose();
  }

  return (
    <Dialog.Root
      open={Boolean(card)}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[101] max-h-[min(42rem,calc(100dvh-2rem))] w-[min(35rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[1.75rem] border border-line bg-canvas p-6 card-shadow outline-none transition duration-200 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-clay uppercase">
                Detalhes do cartão
              </p>
              <Dialog.Title className="font-display mt-1 text-2xl font-medium tracking-[-0.04em]">
                Dê forma à ideia.
              </Dialog.Title>
            </div>
            <Dialog.Close className="rounded-xl border border-line bg-paper p-2 text-muted transition hover:text-ink focus-ring">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-ink-soft">
                Título
              </span>
              <input
                {...register("title")}
                className="h-12 w-full rounded-2xl border border-line bg-paper/55 px-4 text-sm font-semibold outline-none transition focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10"
                placeholder="O que precisa acontecer?"
              />
              {errors.title && (
                <span className="mt-1.5 block text-xs text-clay-deep">
                  {errors.title.message}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-bold text-ink-soft">
                Descrição
              </span>
              <textarea
                {...register("description")}
                rows={5}
                className="w-full resize-none rounded-2xl border border-line bg-paper/55 p-4 text-sm leading-relaxed outline-none transition focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10"
                placeholder="Adicione contexto, links ou próximos passos…"
              />
              {errors.description && (
                <span className="mt-1.5 block text-xs text-clay-deep">
                  {errors.description.message}
                </span>
              )}
            </label>

            <fieldset>
              <legend className="mb-2.5 text-xs font-bold text-ink-soft">
                Cor do cartão
              </legend>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {CARD_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setValue("color", color)}
                    className={`relative h-10 rounded-xl border transition hover:-translate-y-0.5 focus-ring ${
                      selectedColor === color
                        ? "border-ink ring-2 ring-ink/15"
                        : "border-line/60"
                    }`}
                    style={{ backgroundColor: `var(--${color})` }}
                    title={colorNames[color]}
                    aria-label={`Cor ${colorNames[color]}`}
                    aria-pressed={selectedColor === color}
                  />
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-xs font-bold text-ink-soft">
                <UserRound className="size-3.5" /> Pessoa responsável
              </span>
              <select
                {...register("assigneeId")}
                className="h-12 w-full rounded-2xl border border-line bg-paper/55 px-4 text-sm outline-none transition focus:border-clay focus:bg-cream"
              >
                <option value="">Ninguém por enquanto</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {member.id === creator?.id ? " (criador)" : ""}
                  </option>
                ))}
              </select>
            </label>

            {card && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-paper/60 px-4 py-3 text-[11px] text-muted">
                {creator && (
                  <span className="flex items-center gap-2">
                    <Avatar
                      name={creator.name}
                      color={creator.color}
                      size="sm"
                    />
                    Criado por {creator.name.split(" ")[0]}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  {new Intl.DateTimeFormat("pt-BR", {
                    day: "2-digit",
                    month: "short",
                  }).format(new Date(card.createdAt))}
                </span>
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="font-display h-12 flex-1 rounded-2xl bg-clay text-sm font-semibold text-cream transition hover:bg-clay-deep disabled:opacity-60 focus-ring"
              >
                {isSubmitting ? "Guardando…" : "Salvar alterações"}
              </button>
              {confirmDelete ? (
                <button
                  type="button"
                  onClick={() => card && onDelete(card.id)}
                  className="h-12 rounded-2xl bg-clay-deep px-4 text-xs font-bold text-cream"
                >
                  Confirmar exclusão
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="rounded-2xl border border-line bg-paper p-3 text-muted transition hover:border-clay/30 hover:text-clay-deep focus-ring"
                  aria-label="Excluir cartão"
                >
                  <Trash2 className="size-5" />
                </button>
              )}
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
