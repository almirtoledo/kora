import { NextResponse } from "next/server";
import { createDefaultBoard, createSession } from "@/lib/auth";
import { apiError, badRequest, validationError } from "@/lib/api";
import { db, id, now } from "@/lib/db";
import { signupSchema } from "@/lib/schemas";

const avatarColors = ["clay", "moss", "ochre", "plum", "lagoon", "rose"];

export async function POST(request: Request) {
  try {
    const parsed = signupSchema.safeParse(await request.json());

    if (!parsed.success) return validationError(parsed.error);

    const { name, email, password } = parsed.data;
    const existing = db
      .query("SELECT id FROM users WHERE email = ?")
      .get(email);

    if (existing) {
      return badRequest("Este e-mail já tem uma conta. Que tal entrar?");
    }

    const userId = id();
    const passwordHash = await Bun.password.hash(password);
    const color =
      avatarColors[Math.floor(Math.random() * avatarColors.length)];

    db.query(
      `INSERT INTO users (id, name, email, password_hash, color, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(userId, name, email, passwordHash, color, now());

    const boardId = createDefaultBoard(userId, name);
    await createSession(userId);

    return NextResponse.json({
      user: { id: userId, name, email, color },
      boardId,
    });
  } catch (error) {
    return apiError(error);
  }
}