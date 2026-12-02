import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listBoardsForUser } from "@/lib/data";

export default async function BoardIndexPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/board");

  const boards = listBoardsForUser(user.id);

  if (boards.length === 0) {
    redirect("/cadastro");
  }

  redirect(`/board/${boards[0].id}`);
}
