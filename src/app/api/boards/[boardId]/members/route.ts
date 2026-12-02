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
  validationError,
} from "@/lib/api";
import { db, now } from "@/lib/db";
import { inviteSchema } from "@/lib/schemas";
import { broadcastBoardUpdate } from "@/lib/realtime";

type Context = { params: Promise<{ boardId: string }> };
type UserRow = { id: string; name: string; email: string };

export async function POST(request: Request, context: Context) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { boardId } = await context.params;
    const board = await memberBoard(boardId, user.id);
    if (!board) return notFound("Este quadro não está disponível para você.");
    if (board.role !== "owner") {
      return forbidden("Somente quem criou o quadro pode convidar pessoas.");
    }

    const parsed = inviteSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const invited = db
      .query("SELECT id, name, email FROM users WHERE email = ?")
      .get(parsed.data.email) as UserRow | null;

    if (!invited) {
      return notFound(
        "Ainda não existe uma conta com este e-mail. Envie o link do quadro para a pessoa se cadastrar.",
      );
    }

    if (board.members.some((member) => member.id === invited.id)) {
      return badRequest("Esta pessoa já faz parte do quadro.");
    }

    db.query(
      `INSERT INTO board_members (board_id, user_id, role, joined_at)
       VALUES (?, ?, 'member', ?)`,
    ).run(boardId, invited.id, now());

    await broadcastBoardUpdate(boardId, user.id, "member:added");

    return NextResponse.json({
      ...boardResponse(boardId, user.id),
      invitedName: invited.name,
    });
  } catch (error) {
    return apiError(error);
  }
}