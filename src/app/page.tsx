import Landing from "@/components/landing";
import { getCurrentUser } from "@/lib/auth";

export const instant = false;

export default async function Home() {
  let loggedIn = false;

  try {
    const user = await getCurrentUser();
    loggedIn = Boolean(user);
  } catch {
    loggedIn = false;
  }

  return <Landing loggedIn={loggedIn} />;
}