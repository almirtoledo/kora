import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  boardResponse,
  memberBoard,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { db, id, now } from "@/lib/db";
import { columnSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string }> };

export async function POST(request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId } = await context.params;
    const board = await memberBoard(boardId, user.id);
    if (!board) return notFound("Este quadro não está disponível para você.");

    const parsed = columnSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const position = board.columns.length;
    const columnId = id();

    db.query(
      `INSERT INTO columns (id, board_id, title, color, position, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      columnId,
      boardId,
      parsed.data.title,
      parsed.data.color,
      position,
      now(),
    );

    await broadcastBoardUpdate(boardId, user.id, "column:created");

    return NextResponse.json(boardResponse(boardId, user.id), {
      status: 201,
    });
  } catch (error) {
    return apiError(error);
  }
}