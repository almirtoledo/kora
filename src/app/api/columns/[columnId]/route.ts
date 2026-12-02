import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  boardResponse,
  forbidden,
  getMembershipForBoard,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { getColumnBoardId } from "@/lib/data";
import { db } from "@/lib/db";
import { columnSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ columnId: string }> };

async function authorize(columnId: string) {
  const user = await apiUser();
  if (!user) return { response: unauthorized() };

  const boardId = getColumnBoardId(columnId);
  if (!boardId) return { response: notFound("Coluna não encontrada.") };

  const membership = getMembershipForBoard(boardId, user.id);
  if (!membership) return { response: forbidden() };

  return { user, boardId };
}

export async function PATCH(request: Request, context: Context) {
  try {
    const { columnId } = await context.params;
    const auth = await authorize(columnId);
    if ("response" in auth) return auth.response;

    const parsed = columnSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    db.query("UPDATE columns SET title = ?, color = ? WHERE id = ?").run(
      parsed.data.title,
      parsed.data.color,
      columnId,
    );

    await broadcastBoardUpdate(auth.boardId, auth.user.id, "column:updated");

    return NextResponse.json(boardResponse(auth.boardId, auth.user.id));
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const { columnId } = await context.params;
    const auth = await authorize(columnId);
    if ("response" in auth) return auth.response;

    db.query("DELETE FROM columns WHERE id = ?").run(columnId);

    await broadcastBoardUpdate(auth.boardId, auth.user.id, "column:deleted");

    return NextResponse.json(boardResponse(auth.boardId, auth.user.id));
  } catch (error) {
    return apiError(error);
  }
}