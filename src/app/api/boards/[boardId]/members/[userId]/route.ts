import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  badRequest,
  boardResponse,
  forbidden,
  memberBoard,
  notFound,
  unauthorized,
} from "@/lib/api";
import { db } from "@/lib/db";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string; userId: string }> };

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId, userId } = await context.params;
    const board = await memberBoard(boardId, user.id);
    if (!board) return notFound("Este quadro não está disponível para você.");

    if (userId === board.ownerId) {
      return badRequest("Quem criou o quadro não pode ser removido.");
    }

    if (board.role !== "owner" && user.id !== userId) {
      return forbidden("Você só pode remover a si mesmo deste quadro.");
    }

    const result = db
      .query("DELETE FROM board_members WHERE board_id = ? AND user_id = ?")
      .run(boardId, userId);

    if (result.changes === 0) return notFound("Membro não encontrado.");

    await broadcastBoardUpdate(boardId, user.id, "member:removed");

    return NextResponse.json({
      board: boardResponse(boardId, user.id).board,
      removedUserId: userId,
    });
  } catch (error) {
    return apiError(error);
  }
}