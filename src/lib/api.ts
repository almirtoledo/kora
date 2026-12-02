import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentUser } from "./auth";
import { getBoardForUser, getMembership } from "./data";

export async function apiUser() {
  return getCurrentUser();
}

export function unauthorized() {
  return NextResponse.json(
    { error: "Sua sessão expirou. Entre novamente." },
    { status: 401 },
  );
}

export function forbidden(message = "Você não pode fazer isso neste quadro.") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function notFound(message = "Não encontramos o que você procura.") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function validationError(error: ZodError) {
  return NextResponse.json(
    {
      error: "Confira os campos destacados.",
      fields: error.flatten().fieldErrors,
    },
    { status: 422 },
  );
}

export function apiError(error: unknown) {
  if (error instanceof ZodError) return validationError(error);

  console.error(error);
  return NextResponse.json(
    { error: "Algo saiu do lugar. Tente novamente em instantes." },
    { status: 500 },
  );
}

export async function memberBoard(boardId: string, userId: string) {
  const board = getBoardForUser(boardId, userId);

  if (!board) return null;
  return board;
}

export function isOwner(boardId: string, userId: string) {
  return getMembership(boardId, userId)?.role === "owner";
}

export function getMembershipForBoard(boardId: string, userId: string) {
  return getMembership(boardId, userId);
}

export function boardResponse(boardId: string, userId: string) {
  return { board: getBoardForUser(boardId, userId) };
}