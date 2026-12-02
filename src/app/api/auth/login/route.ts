import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { apiError, badRequest, validationError } from "@/lib/api";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/schemas";

type LoginRow = {
  id: string;
  name: string;
  email: string;
  color: string;
  password_hash: string;
};

export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await request.json());

    if (!parsed.success) return validationError(parsed.error);

    const { email, password } = parsed.data;
    const user = db
      .query(
        `SELECT id, name, email, color, password_hash
         FROM users WHERE email = ?`,
      )
      .get(email) as LoginRow | null;

    if (!user || !(await Bun.password.verify(password, user.password_hash))) {
      return badRequest("E-mail ou senha não conferem. Tente novamente.");
    }

    await createSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        color: user.color,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}