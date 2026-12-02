import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BoardClient } from "@/components/board/board-client";
import { getCurrentUser } from "@/lib/auth";
import { getBoardForUser, listBoardsForUser } from "@/lib/data";

export const metadata: Metadata = {
  title: "Meu quadro",
};

export default async function BoardPage({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { boardId } = await params;
  const board = getBoardForUser(boardId, user.id);

  if (!board) notFound();

  const boards = listBoardsForUser(user.id);

  return <BoardClient user={user} initialBoard={board} boards={boards} />;
}
