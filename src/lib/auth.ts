import { cookies } from "next/headers";
import { cache } from "react";
import { db, id, now } from "./db";
import type { User } from "@/types";

export const SESSION_COOKIE = "kora_session";
const SESSION_DURATION = 1000 * 60 * 60 * 24 * 30;

type SessionUserRow = User & {
  expires_at: number;
};

export async function createSession(userId: string) {
  const token = `${Bun.randomUUIDv7()}${Bun.randomUUIDv7()}`;
  const expiresAt = now() + SESSION_DURATION;

  db.query(
    "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(token, userId, expiresAt, now());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });

  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    db.query("DELETE FROM sessions WHERE token = ?").run(token);
  }

  cookieStore.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) return null;

  const user = db
    .query(
      `SELECT u.id, u.name, u.email, u.color, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .get(token) as SessionUserRow | null;

  if (!user) return null;

  if (user.expires_at <= now()) {
    db.query("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    color: user.color,
  };
});

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}

export function getUserBySessionToken(token: string) {
  return db
    .query(
      `SELECT u.id, u.name, u.email, u.color
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`,
    )
    .get(token, now()) as User | null;
}

export function createDefaultBoard(userId: string, name: string) {
  const boardId = id();
  const timestamp = now();
  const shareToken = Bun.randomUUIDv7().replaceAll("-", "");
  const firstName = name.trim().split(/\s+/)[0];

  const create = db.transaction(() => {
    db.query(
      `INSERT INTO boards (id, owner_id, title, description, share_token, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      boardId,
      userId,
      `Quadro de ${firstName}`,
      "Um espaço para tirar boas ideias do papel.",
      shareToken,
      timestamp,
    );

    db.query(
      `INSERT INTO board_members (board_id, user_id, role, joined_at)
       VALUES (?, ?, 'owner', ?)`,
    ).run(boardId, userId, timestamp);

    const starterColumns = [
      { title: "Para começar", color: "clay" },
      { title: "Em movimento", color: "ochre" },
      { title: "Feito", color: "moss" },
    ];

    const columnIds: string[] = [];

    starterColumns.forEach((column, position) => {
      const columnId = id();
      columnIds.push(columnId);
      db.query(
        `INSERT INTO columns (id, board_id, title, color, position, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      ).run(columnId, boardId, column.title, column.color, position, timestamp);
    });

    const starterCards = [
      {
        columnId: columnIds[0],
        title: "Arraste este cartão para outro lugar",
        description: "O quadro é seu. Mova, edite e deixe com a sua cara.",
        color: "clay",
      },
      {
        columnId: columnIds[0],
        title: "Convide alguém para criar com você",
        description: "Use o botão Compartilhar para trazer pessoas do seu time.",
        color: "sage",
      },
      {
        columnId: columnIds[1],
        title: "Uma boa ideia começa pequena",
        description: "Clique no cartão para adicionar detalhes e escolher uma cor.",
        color: "ochre",
      },
    ];

    starterCards.forEach((card, position) => {
      db.query(
        `INSERT INTO cards (
          id, board_id, column_id, title, description, color,
          assignee_id, position, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id(),
        boardId,
        card.columnId,
        card.title,
        card.description,
        card.color,
        userId,
        position,
        userId,
        timestamp,
        timestamp,
      );
    });
  });

  create();
  return boardId;
}