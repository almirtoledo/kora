import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listBoardsForUser } from "@/lib/data";

export const instant = false;

export default async function BoardIndexPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/board");

  const boards = listBoardsForUser(user.id);

  if (boards.length === 0) {
    redirect("/cadastro");
  }

  redirect(`/board/${boards[0].id}`);
}
