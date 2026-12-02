import { NextResponse } from "next/server";
import {
  apiError,
  apiUser,
  badRequest,
  notFound,
  unauthorized,
} from "@/lib/api";
import { getBoardIdByShareToken } from "@/lib/data";
import { db, now } from "@/lib/db";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ token: string }> };

export async function POST(_request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { token } = await context.params;
    const boardId = getBoardIdByShareToken(token);
    if (!boardId) return notFound("Este convite não é mais válido.");

    const existing = db
      .query(
        "SELECT role FROM board_members WHERE board_id = ? AND user_id = ?",
      )
      .get(boardId, user.id);

    if (!existing) {
      db.query(
        `INSERT INTO board_members (board_id, user_id, role, joined_at)
         VALUES (?, ?, 'member', ?)`,
      ).run(boardId, user.id, now());

      await broadcastBoardUpdate(boardId, user.id, "member:joined");
    }

    return NextResponse.json({ boardId });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return badRequest("Você já participa deste quadro.");
    }

    return apiError(error);
  }
}