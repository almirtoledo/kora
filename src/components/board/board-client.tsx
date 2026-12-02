"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings2,
  Share2,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Brand } from "@/components/brand";
import { useToast } from "@/components/toast-provider";
import { apiRequest } from "@/lib/client";
import type {
  Board,
  BoardSummary,
  Card,
  Column,
  User,
} from "@/types";
import { BoardColumn, CardPreview } from "./board-column";
import { CardDialog } from "./card-dialog";
import { ShareDialog } from "./share-dialog";
import { BoardSettingsDialog } from "./board-settings-dialog";
import { useRealtime } from "./use-realtime";

type BoardClientProps = {
  user: User;
  initialBoard: Board;
  boards: BoardSummary[];
};

type ActiveItem =
  | { type: "card"; card: Card }
  | { type: "column"; column: Column }
  | null;

function findCardColumn(board: Board, cardId: string) {
  return board.columns.find((column) =>
    column.cards.some((card) => card.id === cardId),
  );
}

function orderPayload(board: Board) {
  return {
    columns: board.columns.map((column) => ({
      id: column.id,
      cardIds: column.cards.map((card) => card.id),
    })),
  };
}

export function BoardClient({
  user,
  initialBoard,
  boards,
}: BoardClientProps) {
  const [board, setBoard] = useState(initialBoard);
  const [activeItem, setActiveItem] = useState<ActiveItem>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const boardRef = useRef(board);
  const draggingRef = useRef(false);
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  const updateBoard = useCallback(
    (updater: (current: Board) => Board) => {
      const next = updater(boardRef.current);
      boardRef.current = next;
      setBoard(next);
      return next;
    },
    [],
  );

  const replaceBoard = useCallback((next: Board) => {
    boardRef.current = next;
    setBoard(next);
  }, []);

  const refreshBoard = useCallback(async () => {
    try {
      const data = await apiRequest<{ board: Board }>(
        `/api/boards/${board.id}`,
      );
      replaceBoard(data.board);
    } catch {
      // A reconnect will try again.
    }
  }, [board.id, replaceBoard]);

  const handleRealtimeUpdate = useCallback(
    (kind: string, actorId: string) => {
      if (actorId === user.id) return;
      if (draggingRef.current) return;

      void refreshBoard();

      if (kind === "member:joined") {
        toast.add({
          title: "Tem gente nova no quadro",
          description: "As pessoas e os cartões foram atualizados.",
          type: "success",
        });
      }
    },
    [refreshBoard, toast, user.id],
  );

  const { onlineUsers, status } = useRealtime({
    boardId: board.id,
    userId: user.id,
    onBoardUpdate: handleRealtimeUpdate,
  });

  const selectedCard = useMemo(() => {
    if (!selectedCardId) return null;
    for (const column of board.columns) {
      const card = column.cards.find((item) => item.id === selectedCardId);
      if (card) return card;
    }
    return null;
  }, [board, selectedCardId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function persistOrder(next: Board) {
    try {
      const data = await apiRequest<{ board: Board }>(
        `/api/boards/${board.id}/reorder`,
        {
          method: "POST",
          body: JSON.stringify(orderPayload(next)),
        },
      );
      replaceBoard(data.board);
    } catch (error) {
      toast.add({
        title: "Não foi possível mover",
        description:
          error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
      void refreshBoard();
    }
  }

  function handleDragStart(event: DragStartEvent) {
    draggingRef.current = true;
    const type = event.active.data.current?.type;

    if (type === "card") {
      const column = findCardColumn(boardRef.current, String(event.active.id));
      const card = column?.cards.find(
        (item) => item.id === String(event.active.id),
      );
      if (card) setActiveItem({ type: "card", card });
    }

    if (type === "column") {
      const column = boardRef.current.columns.find(
        (item) => item.id === String(event.active.id),
      );
      if (column) setActiveItem({ type: "column", column });
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || active.data.current?.type !== "card") return;

    const activeId = String(active.id);
    const overId = String(over.id);

    updateBoard((current) => {
      const source = findCardColumn(current, activeId);
      const target = current.columns.find(
        (column) =>
          column.id === overId ||
          column.cards.some((card) => card.id === overId),
      );

      if (!source || !target || source.id === target.id) return current;

      const card = source.cards.find((item) => item.id === activeId);
      if (!card) return current;

      const overIndex = target.cards.findIndex((item) => item.id === overId);
      const insertionIndex =
        overIndex >= 0 ? overIndex : target.cards.length;
      const nextCard = { ...card, columnId: target.id };

      return {
        ...current,
        columns: current.columns.map((column) => {
          if (column.id === source.id) {
            return {
              ...column,
              cards: column.cards.filter((item) => item.id !== activeId),
            };
          }

          if (column.id === target.id) {
            const cards = [...column.cards];
            cards.splice(insertionIndex, 0, nextCard);
            return { ...column, cards };
          }

          return column;
        }),
      };
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    draggingRef.current = false;
    setActiveItem(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const type = active.data.current?.type;

    if (type === "column") {
      const next = updateBoard((current) => {
        const oldIndex = current.columns.findIndex(
          (column) => column.id === activeId,
        );
        const newIndex = current.columns.findIndex(
          (column) =>
            column.id === overId ||
            column.cards.some((card) => card.id === overId),
        );

        if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) {
          return current;
        }

        return {
          ...current,
          columns: arrayMove(current.columns, oldIndex, newIndex),
        };
      });

      void persistOrder(next);
      return;
    }

    if (type === "card") {
      const next = updateBoard((current) => {
        const column = findCardColumn(current, activeId);
        if (!column) return current;

        const oldIndex = column.cards.findIndex(
          (card) => card.id === activeId,
        );
        const overIndex = column.cards.findIndex(
          (card) => card.id === overId,
        );
        const newIndex = overIndex >= 0 ? overIndex : column.cards.length - 1;

        if (oldIndex === newIndex) return current;

        return {
          ...current,
          columns: current.columns.map((item) =>
            item.id === column.id
              ? { ...item, cards: arrayMove(item.cards, oldIndex, newIndex) }
              : item,
          ),
        };
      });

      void persistOrder(next);
    }
  }

  async function addCard(columnId: string, title: string) {
    const column = boardRef.current.columns.find(
      (item) => item.id === columnId,
    );
    if (!column) return;

    const data = await apiRequest<{ board: Board }>(
      `/api/boards/${board.id}/cards`,
      {
        method: "POST",
        body: JSON.stringify({
          columnId,
          title,
          description: "",
          color: column.color,
          assigneeId: null,
        }),
      },
    );
    replaceBoard(data.board);
  }

  async function addColumn(event: React.FormEvent) {
    event.preventDefault();
    if (!newColumnTitle.trim()) return;

    setBusy(true);
    try {
      const colors = ["clay", "ochre", "moss", "lagoon", "plum", "rose"];
      const data = await apiRequest<{ board: Board }>(
        `/api/boards/${board.id}/columns`,
        {
          method: "POST",
          body: JSON.stringify({
            title: newColumnTitle,
            color: colors[board.columns.length % colors.length],
          }),
        },
      );
      replaceBoard(data.board);
      setNewColumnTitle("");
      setAddingColumn(false);
    } catch (error) {
      toast.add({
        title: "Não foi possível criar a coluna",
        description: error instanceof Error ? error.message : "Tente novamente.",
        type: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function updateColumn(
    columnId: string,
    values: { title: string; color: string },
  ) {
    const data = await apiRequest<{ board: Board }>(
      `/api/columns/${columnId}`,
      { method: "PATCH", body: JSON.stringify(values) },
    );
    replaceBoard(data.board);
  }

  async function deleteColumn(columnId: string) {
    const data = await apiRequest<{ board: Board }>(
      `/api/columns/${columnId}`,
      { method: "DELETE" },
    );
    replaceBoard(data.board);
    toast.add({ title: "Coluna removida", type: "success" });
  }

  async function saveCard(cardId: string, values: Partial<Card>) {
    const data = await apiRequest<{ board: Board }>(
      `/api/cards/${cardId}`,
      { method: "PATCH", body: JSON.stringify(values) },
    );
    replaceBoard(data.board);
    setSelectedCardId(null);
    toast.add({ title: "Cartão atualizado", type: "success" });
  }

  async function deleteCard(cardId: string) {
    const data = await apiRequest<{ board: Board }>(
      `/api/cards/${cardId}`,
      { method: "DELETE" },
    );
    replaceBoard(data.board);
    setSelectedCardId(null);
    toast.add({ title: "Cartão removido", type: "success" });
  }

  async function logout() {
    await apiRequest("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const onlineIds = new Set(onlineUsers.map((item) => item.id));
  const totalCards = board.columns.reduce(
    (total, column) => total + column.cards.length,
    0,
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
      <aside className="hidden w-[17rem] shrink-0 flex-col bg-coffee px-5 py-6 text-cream lg:flex">
        <div className="px-2">
          <Brand inverse />
        </div>

        <div className="mt-10 px-2">
          <p className="text-[10px] font-bold tracking-[0.22em] text-cream/40 uppercase">
            Seus espaços
          </p>
          <nav className="mt-3 space-y-1.5">
            {boards.map((item) => (
              <Link
                key={item.id}
                href={`/board/${item.id}`}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  item.id === board.id
                    ? "bg-cream/12 text-cream"
                    : "text-cream/55 hover:bg-cream/7 hover:text-cream"
                }`}
              >
                <LayoutDashboard className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {item.role === "member" && (
                  <Users className="size-3.5 text-cream/35" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-9 min-h-0 flex-1 px-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold tracking-[0.22em] text-cream/40 uppercase">
              Pessoas no quadro
            </p>
            <span className="rounded-full bg-cream/10 px-2 py-0.5 text-[10px] text-cream/55">
              {board.members.length}
            </span>
          </div>
          <div className="board-scroll mt-4 space-y-3 overflow-y-auto">
            {board.members.map((member) => (
              <div key={member.id} className="flex items-center gap-3">
                <Avatar
                  name={member.name}
                  color={member.color}
                  size="sm"
                  online={onlineIds.has(member.id)}
                />
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-cream/80">
                    {member.name}
                    {member.id === user.id && (
                      <span className="text-cream/35"> (você)</span>
                    )}
                  </p>
                  <p className="text-[10px] text-cream/35">
                    {member.role === "owner" ? "Criador" : "Colaborador"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-cream/10 px-2 pt-5">
          <Avatar name={user.name} color={user.color} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-[11px] text-cream/40">{user.email}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg p-2 text-cream/45 transition hover:bg-cream/10 hover:text-cream focus-ring"
            aria-label="Sair da conta"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[4.5rem] shrink-0 items-center gap-3 border-b border-line/80 bg-canvas/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="rounded-xl border border-line bg-paper p-2.5 lg:hidden focus-ring"
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </button>

          <div className="hidden lg:block">
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold sm:flex ${
                status === "online"
                  ? "border-moss/20 bg-moss/8 text-moss"
                  : "border-line bg-paper text-muted"
              }`}
              title={
                status === "online"
                  ? "Alterações sincronizadas em tempo real"
                  : "Tentando reconectar"
              }
            >
              {status === "online" ? (
                <Wifi className="size-3.5" />
              ) : (
                <WifiOff className="size-3.5" />
              )}
              {status === "online" ? "Ao vivo" : "Reconectando"}
            </span>

            <div className="hidden items-center -space-x-2 md:flex">
              {board.members.slice(0, 5).map((member) => (
                <Avatar
                  key={member.id}
                  name={member.name}
                  color={member.color}
                  size="sm"
                  online={onlineIds.has(member.id)}
                />
              ))}
            </div>

            <button
              onClick={() => setShareOpen(true)}
              className="font-display flex h-10 items-center gap-2 rounded-xl bg-clay px-3.5 text-sm font-semibold text-cream transition hover:bg-clay-deep focus-ring sm:px-4"
            >
              <Share2 className="size-4" />
              <span className="hidden sm:inline">Compartilhar</span>
            </button>

            <button
              onClick={logout}
              className="rounded-xl border border-line bg-paper p-2.5 text-muted transition hover:text-ink lg:hidden focus-ring"
              aria-label="Sair da conta"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 flex-col gap-3 px-4 pt-6 pb-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pt-8">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-muted uppercase">
                <span>{board.role === "owner" ? "Meu quadro" : "Compartilhado comigo"}</span>
                <span className="size-1 rounded-full bg-clay" />
                <span>{totalCards} cartões</span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <h1 className="font-display truncate text-3xl font-medium tracking-[-0.05em] sm:text-4xl">
                  {board.title}
                </h1>
                {board.role === "owner" && (
                  <button
                    onClick={() => setSettingsOpen(true)}
                    className="rounded-lg p-2 text-muted transition hover:bg-paper hover:text-clay focus-ring"
                    aria-label="Configurar quadro"
                  >
                    <Settings2 className="size-4" />
                  </button>
                )}
              </div>
              {board.description && (
                <p className="mt-1.5 max-w-2xl truncate text-sm text-muted">
                  {board.description}
                </p>
              )}
            </div>
            <p className="hidden text-xs text-muted lg:block">
              Arraste os cartões para mudar o rumo das ideias.
            </p>
          </div>

          <DndContext
            id="kora-board-dnd"
            sensors={sensors}
            collisionDetection={closestCorners}
            measuring={{
              droppable: { strategy: MeasuringStrategy.WhileDragging },
            }}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={() => {
              draggingRef.current = false;
              setActiveItem(null);
            }}
          >
            <div className="board-scroll flex min-h-0 flex-1 snap-x snap-mandatory items-start gap-4 overflow-x-auto px-4 pb-6 sm:px-6 lg:snap-none lg:px-8">
              <SortableContext
                items={board.columns.map((column) => column.id)}
                strategy={horizontalListSortingStrategy}
              >
                {board.columns.map((column) => (
                  <BoardColumn
                    key={column.id}
                    column={column}
                    members={board.members}
                    onlineIds={onlineIds}
                    onAddCard={addCard}
                    onOpenCard={setSelectedCardId}
                    onUpdateColumn={updateColumn}
                    onDeleteColumn={deleteColumn}
                  />
                ))}
              </SortableContext>

              <div className="w-[82vw] max-w-[21rem] shrink-0 snap-center sm:w-80">
                {addingColumn ? (
                  <form
                    onSubmit={addColumn}
                    className="rounded-3xl border border-line bg-paper p-4"
                  >
                    <label className="text-xs font-bold text-muted">
                      Nome da nova coluna
                    </label>
                    <input
                      autoFocus
                      value={newColumnTitle}
                      onChange={(event) => setNewColumnTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setAddingColumn(false);
                      }}
                      placeholder="Ex.: Em revisão"
                      className="mt-2 h-11 w-full rounded-xl border border-line bg-cream px-3 text-sm outline-none focus:border-clay focus:ring-4 focus:ring-clay/10"
                    />
                    <div className="mt-3 flex gap-2">
                      <button
                        disabled={busy}
                        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-clay text-sm font-bold text-cream hover:bg-clay-deep disabled:opacity-60"
                      >
                        <Plus className="size-4" /> Adicionar
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingColumn(false)}
                        className="rounded-xl border border-line px-3 text-muted hover:bg-cream"
                        aria-label="Cancelar"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setAddingColumn(true)}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-line bg-paper/45 text-sm font-semibold text-muted transition hover:border-clay/50 hover:bg-paper hover:text-clay focus-ring"
                  >
                    <Plus className="size-4" /> Nova coluna
                  </button>
                )}
              </div>
            </div>

            <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}>
              {activeItem?.type === "card" && (
                <CardPreview card={activeItem.card} dragging />
              )}
              {activeItem?.type === "column" && (
                <div className="w-80 rounded-3xl border border-clay/30 bg-paper p-4 opacity-95 card-shadow">
                  <p className="font-display font-semibold">
                    {activeItem.column.title}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {activeItem.column.cards.length} cartões
                  </p>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </main>
      </div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            className="fixed inset-0 z-[90] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Fechar menu"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 330, damping: 34 }}
              className="relative flex h-full w-[min(20rem,86vw)] flex-col bg-coffee p-6 text-cream"
            >
              <div className="flex items-center justify-between">
                <Brand inverse />
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg p-2 text-cream/60 hover:bg-cream/10"
                  aria-label="Fechar menu"
                >
                  <X className="size-5" />
                </button>
              </div>
              <p className="mt-10 text-[10px] font-bold tracking-[0.22em] text-cream/40 uppercase">
                Seus espaços
              </p>
              <nav className="mt-3 space-y-2">
                {boards.map((item) => (
                  <Link
                    key={item.id}
                    href={`/board/${item.id}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                      item.id === board.id
                        ? "bg-cream/12 text-cream"
                        : "text-cream/55"
                    }`}
                  >
                    <LayoutDashboard className="size-4" />
                    <span className="truncate">{item.title}</span>
                    {item.id === board.id && <Check className="ml-auto size-4" />}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex items-center gap-3 border-t border-cream/10 pt-5">
                <Avatar name={user.name} color={user.color} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-cream/40">{user.email}</p>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <CardDialog
        card={selectedCard}
        members={board.members}
        onClose={() => setSelectedCardId(null)}
        onSave={saveCard}
        onDelete={deleteCard}
      />
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        board={board}
        currentUserId={user.id}
        onlineIds={onlineIds}
        onBoardChange={replaceBoard}
      />
      <BoardSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        board={board}
        onBoardChange={replaceBoard}
      />
    </div>
  );
}
