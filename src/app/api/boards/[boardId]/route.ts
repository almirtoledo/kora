import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  boardResponse,
  forbidden,
  memberBoard,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { db, now } from "@/lib/db";
import { boardSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string }> };

export async function GET(_request: Request, context: Context) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const { boardId } = await context.params;
  const board = await memberBoard(boardId, user.id);

  if (!board) return notFound("Este quadro não está disponível para você.");

  return NextResponse.json({ board });
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId } = await context.params;
    const board = await memberBoard(boardId, user.id);

    if (!board) return notFound("Este quadro não está disponível para você.");
    if (board.role !== "owner") {
      return forbidden("Somente quem criou o quadro pode editar esses dados.");
    }

    const parsed = boardSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    db.query(
      "UPDATE boards SET title = ?, description = ? WHERE id = ?",
    ).run(parsed.data.title, parsed.data.description, boardId);

    await broadcastBoardUpdate(boardId, user.id, "board:updated");

    return NextResponse.json({
      ...boardResponse(boardId, user.id),
      updatedAt: now(),
    });
  } catch (error) {
    return apiError(error);
  }
}