import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  badRequest,
  boardResponse,
  memberBoard,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { db, now } from "@/lib/db";
import { reorderSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId } = await context.params;
    const board = await memberBoard(boardId, user.id);
    if (!board) return notFound("Este quadro não está disponível para você.");

    const parsed = reorderSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const columnIds = new Set(board.columns.map((column) => column.id));
    const cardIds = new Set(
      board.columns.flatMap((column) => column.cards.map((card) => card.id)),
    );
    const receivedCards = parsed.data.columns.flatMap(
      (column) => column.cardIds,
    );

    if (
      parsed.data.columns.some((column) => !columnIds.has(column.id)) ||
      parsed.data.columns.length !== columnIds.size ||
      receivedCards.length !== cardIds.size ||
      new Set(receivedCards).size !== receivedCards.length ||
      receivedCards.some((cardId) => !cardIds.has(cardId))
    ) {
      return badRequest("A ordem enviada não corresponde a este quadro.");
    }

    const timestamp = now();
    const reorder = db.transaction(() => {
      parsed.data.columns.forEach((column, columnPosition) => {
        db.query("UPDATE columns SET position = ? WHERE id = ?").run(
          columnPosition,
          column.id,
        );

        column.cardIds.forEach((cardId, cardPosition) => {
          db.query(
            `UPDATE cards
             SET column_id = ?, position = ?, updated_at = ?
             WHERE id = ? AND board_id = ?`,
          ).run(column.id, cardPosition, timestamp, cardId, boardId);
        });
      });
    });

    reorder();
    await broadcastBoardUpdate(boardId, user.id, "board:reordered");

    return NextResponse.json(boardResponse(boardId, user.id));
  } catch (error) {
    return apiError(error);
  }
}