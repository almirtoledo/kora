import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  badRequest,
  boardResponse,
  forbidden,
  getMembershipForBoard,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { getBoardForUser, getCardBoardId } from "@/lib/data";
import { db, now } from "@/lib/db";
import { cardSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ cardId: string }> };

async function authorize(cardId: string) {
  const user = await apiUser();
  if (!user) return { response: unauthorized() };

  const boardId = getCardBoardId(cardId);
  if (!boardId) return { response: notFound("Cartão não encontrado.") };

  const membership = getMembershipForBoard(boardId, user.id);
  if (!membership) return { response: forbidden() };

  return { user, boardId };
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { cardId } = await context.params;
    const auth = await authorize(cardId);
    if ("response" in auth) return auth.response;

    const parsed = cardSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const board = getBoardForUser(auth.boardId, auth.user.id);
    if (
      parsed.data.assigneeId &&
      !board?.members.some((member) => member.id === parsed.data.assigneeId)
    ) {
      return badRequest("A pessoa escolhida não faz parte deste quadro.");
    }

    db.query(
      `UPDATE cards
       SET title = ?, description = ?, color = ?, assignee_id = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      parsed.data.title,
      parsed.data.description,
      parsed.data.color,
      parsed.data.assigneeId ?? null,
      now(),
      cardId,
    );

    await broadcastBoardUpdate(auth.boardId, auth.user.id, "card:updated");

    return NextResponse.json(boardResponse(auth.boardId, auth.user.id));
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { cardId } = await context.params;
    const auth = await authorize(cardId);
    if ("response" in auth) return auth.response;

    db.query("DELETE FROM cards WHERE id = ?").run(cardId);

    await broadcastBoardUpdate(auth.boardId, auth.user.id, "card:deleted");

    return NextResponse.json(boardResponse(auth.boardId, auth.user.id));
  } catch (error) {
    return apiError(error);
  }
}