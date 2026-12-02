import { NextResponse } from "next/server";
import { apiError, apiUser, notFound, unauthorized } from "@/lib/api";
import { getBoardIdByShareToken } from "@/lib/data";
import { db } from "@/lib/db";

type Context = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { token } = await context.params;
    const boardId = getBoardIdByShareToken(token);
    if (!boardId) return notFound("Este convite não é mais válido.");

    const invite = db
      .query(
        `SELECT b.id, b.title, b.description, u.name AS ownerName,
                EXISTS(
                  SELECT 1 FROM board_members bm
                  WHERE bm.board_id = b.id AND bm.user_id = ?
                ) AS isMember
         FROM boards b
         JOIN users u ON u.id = b.owner_id
         WHERE b.id = ?`,
      )
      .get(user.id, boardId) as {
      id: string;
      title: string;
      description: string;
      ownerName: string;
      isMember: number;
    };

    return NextResponse.json({
      invite: { ...invite, isMember: Boolean(invite.isMember) },
    });
  } catch (error) {
    return apiError(error);
  }
}