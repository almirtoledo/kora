"use client";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { AnimatePresence, motion } from "motion/react";
import {
  AlignLeft,
  Check,
  GripVertical,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/brand";
import { useToast } from "@/components/toast-provider";
import { colorNames } from "@/lib/client";
import { CARD_COLORS, type Card, type Column, type Member } from "@/types";

type BoardColumnProps = {
  column: Column;
  members: Member[];
  onlineIds: Set<string>;
  onAddCard: (columnId: string, title: string) => Promise<void>;
  onOpenCard: (cardId: string) => void;
  onUpdateColumn: (
    columnId: string,
    values: { title: string; color: string },
  ) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
};

export function BoardColumn({
  column,
  members,
  onlineIds,
  onAddCard,
  onOpenCard,
  onUpdateColumn,
  onDeleteColumn,
}: BoardColumnProps) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [columnTitle, setColumnTitle] = useState(column.title);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toast = useToast();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  async function submitCard(event?: React.FormEvent) {
    event?.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || saving) return;

    setSaving(true);
    try {
      await onAddCard(column.id, cleanTitle);
      setTitle("");
      setAdding(false);
    } catch (error) {
      toast.add({
        title: "Não foi possível criar o cartão",
        description: error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function saveColumnTitle() {
    const cleanTitle = columnTitle.trim();
    setEditingTitle(false);

    if (!cleanTitle || cleanTitle === column.title) {
      setColumnTitle(column.title);
      return;
    }

    try {
      await onUpdateColumn(column.id, {
        title: cleanTitle,
        color: column.color,
      });
    } catch (error) {
      setColumnTitle(column.title);
      toast.add({
        title: "Não foi possível renomear",
        description: error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
    }
  }

  return (
    <>
      <section
        ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex max-h-full w-[82vw] max-w-[21rem] shrink-0 snap-center flex-col rounded-[1.65rem] border border-line/80 bg-paper/75 sm:w-80 ${
        isDragging ? "z-20 opacity-45" : ""
      }`}
      aria-label={`Coluna ${column.title}`}
    >
      <header className="flex items-center gap-2 px-4 pt-4 pb-3">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: `var(--${column.color})` }}
        />
        {editingTitle ? (
          <input
            autoFocus
            value={columnTitle}
            onChange={(event) => setColumnTitle(event.target.value)}
            onBlur={saveColumnTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") {
                setColumnTitle(column.title);
                setEditingTitle(false);
              }
            }}
            className="min-w-0 flex-1 rounded-lg border border-clay bg-cream px-2 py-1 text-sm font-bold outline-none"
            aria-label="Nome da coluna"
          />
        ) : (
          <h2 className="font-display min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.02em]">
            {column.title}
          </h2>
        )}
        <span className="rounded-full bg-paper-deep/75 px-2 py-0.5 text-[10px] font-bold text-muted">
          {column.cards.length}
        </span>

        <Menu.Root>
          <Menu.Trigger
            className="rounded-lg p-1.5 text-muted transition hover:bg-paper-deep hover:text-ink focus-ring"
            aria-label={`Opções da coluna ${column.title}`}
          >
            <MoreHorizontal className="size-4" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner sideOffset={7} align="end">
              <Menu.Popup className="z-[110] min-w-52 origin-[var(--transform-origin)] rounded-2xl border border-line bg-cream p-1.5 card-shadow outline-none transition data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0">
                <Menu.Item
                  onClick={() => {
                    setColumnTitle(column.title);
                    setEditingTitle(true);
                  }}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm outline-none data-highlighted:bg-paper"
                >
                  <Pencil className="size-4 text-muted" /> Renomear
                </Menu.Item>
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold tracking-wider text-muted uppercase">
                  <Palette className="mr-1 inline size-3" /> Cor da coluna
                </div>
                <div className="grid grid-cols-4 gap-1.5 px-2 pb-2">
                  {CARD_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() =>
                        onUpdateColumn(column.id, {
                          title: column.title,
                          color,
                        })
                      }
                      className="flex h-8 items-center justify-center rounded-lg border border-line/70 transition hover:scale-105 focus-ring"
                      style={{ backgroundColor: `var(--${color})` }}
                      title={colorNames[color]}
                      aria-label={`Usar cor ${colorNames[color]}`}
                    >
                      {column.color === color && (
                        <Check className="size-3.5 text-cream" />
                      )}
                    </button>
                  ))}
                </div>
                <Menu.Separator className="my-1 h-px bg-line" />
                <Menu.Item
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-clay-deep outline-none data-highlighted:bg-clay/10"
                >
                  <Trash2 className="size-4" /> Excluir coluna
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>

        <button
          {...attributes}
          {...listeners}
          className="hidden cursor-grab touch-none rounded-lg p-1.5 text-muted/60 hover:bg-paper-deep hover:text-ink active:cursor-grabbing sm:block"
          aria-label={`Mover coluna ${column.title}`}
        >
          <GripVertical className="size-4" />
        </button>
      </header>

      <div className="board-scroll min-h-16 flex-1 space-y-2.5 overflow-y-auto px-3 pb-2">
        <SortableCardsContext column={column}>
          <AnimatePresence initial={false}>
            {column.cards.map((card) => (
              <SortableCard
                key={card.id}
                card={card}
                members={members}
                onlineIds={onlineIds}
                onOpen={() => onOpenCard(card.id)}
              />
            ))}
          </AnimatePresence>
        </SortableCardsContext>

        {column.cards.length === 0 && !adding && (
          <div className="flex min-h-24 items-center justify-center rounded-2xl border border-dashed border-line/90 px-4 text-center text-xs leading-relaxed text-muted/75">
            Solte um cartão aqui
            <br />
            ou comece algo novo.
          </div>
        )}
      </div>

      <div className="p-3 pt-2">
        {adding ? (
          <form onSubmit={submitCard} className="rounded-2xl bg-cream p-3 card-shadow">
            <textarea
              ref={inputRef}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submitCard();
                }
                if (event.key === "Escape") setAdding(false);
              }}
              rows={3}
              maxLength={140}
              placeholder="O que precisa acontecer?"
              className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted/65"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                disabled={saving || !title.trim()}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-clay text-xs font-bold text-cream hover:bg-clay-deep disabled:opacity-50"
              >
                <Plus className="size-3.5" /> Criar cartão
              </button>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="rounded-xl p-2 text-muted hover:bg-paper"
                aria-label="Cancelar"
              >
                <X className="size-4" />
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-xs font-semibold text-muted transition hover:bg-paper-deep/65 hover:text-ink focus-ring"
          >
            <Plus className="size-4" /> Adicionar cartão
          </button>
        )}
      </div>
    </section>

      <Dialog.Root open={confirmDelete} onOpenChange={setConfirmDelete}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[100] bg-ink/45 backdrop-blur-sm transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-[101] w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] border border-line bg-canvas p-6 card-shadow outline-none transition data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-clay/12 text-clay-deep">
              <Trash2 className="size-5" />
            </div>
            <Dialog.Title className="font-display mt-4 text-2xl font-medium tracking-[-0.04em]">
              Excluir “{column.title}”?
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted">
              {column.cards.length > 0
                ? `Os ${column.cards.length} cartões desta coluna também serão removidos. Essa ação não pode ser desfeita.`
                : "A coluna será removida deste quadro."}
            </Dialog.Description>
            <div className="mt-6 flex gap-3">
              <Dialog.Close className="h-11 flex-1 rounded-2xl border border-line bg-paper text-sm font-bold text-ink-soft hover:bg-paper-deep focus-ring">
                Cancelar
              </Dialog.Close>
              <button
                onClick={async () => {
                  await onDeleteColumn(column.id);
                  setConfirmDelete(false);
                }}
                className="h-11 flex-1 rounded-2xl bg-clay-deep text-sm font-bold text-cream hover:bg-clay focus-ring"
              >
                Excluir coluna
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function SortableCardsContext({
  column,
  children,
}: {
  column: Column;
  children: React.ReactNode;
}) {
  return (
    <SortableContext
      items={column.cards.map((card) => card.id)}
      strategy={verticalListSortingStrategy}
    >
      {children}
    </SortableContext>
  );
}

function SortableCard({
  card,
  members,
  onlineIds,
  onOpen,
}: {
  card: Card;
  members: Member[];
  onlineIds: Set<string>;
  onOpen: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", columnId: card.columnId },
  });
  const assignee = members.find((member) => member.id === card.assigneeId);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isDragging ? 0.35 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      className="group relative cursor-grab touch-none overflow-hidden rounded-2xl border border-line/75 bg-cream p-3.5 text-left card-shadow transition-[border-color,box-shadow] hover:border-clay/35 active:cursor-grabbing"
      aria-label={`Abrir cartão ${card.title}`}
    >
      <span
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: `var(--${card.color})` }}
      />
      <div className="pl-1.5">
        <div className="mb-2 flex items-center gap-2">
          <span
            className="h-1.5 w-7 rounded-full"
            style={{ backgroundColor: `var(--${card.color})` }}
          />
          {card.description && <AlignLeft className="size-3 text-muted/55" />}
        </div>
        <h3 className="text-[13px] leading-[1.45] font-semibold text-ink-soft">
          {card.title}
        </h3>
        {card.description && (
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
            {card.description}
          </p>
        )}
        {assignee && (
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar
                name={assignee.name}
                color={assignee.color}
                size="sm"
                online={onlineIds.has(assignee.id)}
              />
              <span className="text-[10px] text-muted">
                {assignee.name.split(" ")[0]}
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function CardPreview({ card }: { card: Card; dragging?: boolean }) {
  return (
    <article className="w-80 rotate-2 rounded-2xl border border-clay/30 bg-cream p-4 card-shadow">
      <span
        className="mb-2 block h-1.5 w-8 rounded-full"
        style={{ backgroundColor: `var(--${card.color})` }}
      />
      <h3 className="text-sm font-semibold text-ink-soft">{card.title}</h3>
      {card.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-muted">
          {card.description}
        </p>
      )}
    </article>
  );
}
