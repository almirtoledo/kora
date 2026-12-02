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
import { db, id, now } from "@/lib/db";
import { cardSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId } = await context.params;
    const board = await memberBoard(boardId, user.id);
    if (!board) return notFound("Este quadro não está disponível para você.");

    const body = await request.json();
    const parsed = cardSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const columnId = typeof body.columnId === "string" ? body.columnId : "";
    const column = board.columns.find((item) => item.id === columnId);
    if (!column) return badRequest("Escolha uma coluna válida para o cartão.");

    if (
      parsed.data.assigneeId &&
      !board.members.some((member) => member.id === parsed.data.assigneeId)
    ) {
      return badRequest("A pessoa escolhida não faz parte deste quadro.");
    }

    const timestamp = now();
    const cardId = id();
    const position = column.cards.length;

    db.query(
      `INSERT INTO cards (
        id, board_id, column_id, title, description, color,
        assignee_id, position, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      cardId,
      boardId,
      columnId,
      parsed.data.title,
      parsed.data.description,
      parsed.data.color,
      parsed.data.assigneeId ?? null,
      position,
      user.id,
      timestamp,
      timestamp,
    );

    await broadcastBoardUpdate(boardId, user.id, "card:created");

    return NextResponse.json(
      { ...boardResponse(boardId, user.id), cardId },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}