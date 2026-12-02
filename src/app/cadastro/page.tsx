import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua conta e comece a mover suas ideias no Kora.",
};

export const instant = false;

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const { next } = await searchParams;

  if (user) redirect(next?.startsWith("/") ? next : "/board");

  return <AuthForm mode="signup" next={next} />;
}
