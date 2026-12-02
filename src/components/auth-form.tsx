"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { Brand, BrandMark } from "./brand";
import { loginSchema, signupSchema } from "@/lib/schemas";
import type { LoginInput, SignupInput } from "@/lib/schemas";

type AuthFormProps = {
  mode: "login" | "signup";
  next?: string;
};

export function AuthForm({ mode, next }: AuthFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const isSignup = mode === "signup";
  const schema = isSignup ? signupSchema : loginSchema;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput | LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: isSignup
      ? { name: "", email: "", password: "" }
      : { email: "", password: "" },
  });

  async function onSubmit(values: SignupInput | LoginInput) {
    setServerError("");

    const response = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json();

    if (!response.ok) {
      setServerError(data.error ?? "Não foi possível continuar.");
      return;
    }

    const destination = next?.startsWith("/") ? next : "/board";
    router.push(destination);
    router.refresh();
  }

  const fieldClass =
    "h-13 w-full rounded-2xl border border-line bg-paper/55 pl-11 pr-4 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-clay focus:bg-cream focus:ring-4 focus:ring-clay/10";

  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside className="relative hidden w-[46%] overflow-hidden bg-coffee p-12 text-cream lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -top-28 -right-24 size-[32rem] rounded-full bg-clay/35 blur-3xl" />
        <div className="absolute -bottom-40 -left-28 size-[30rem] rounded-full bg-moss/35 blur-3xl" />
        <div className="absolute top-[18%] left-[12%] size-36 rotate-12 rounded-[2.5rem] border border-cream/15" />
        <div className="absolute right-[12%] bottom-[22%] size-24 -rotate-12 rounded-full border border-cream/15" />

        <Brand inverse />

        <div className="relative z-10 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mb-7 text-xs font-bold tracking-[0.24em] text-cream/60 uppercase">
              Um espaço para criar junto
            </p>
            <h1 className="font-display text-5xl leading-[1.02] font-medium tracking-[-0.055em] xl:text-7xl">
              Ideias ficam
              <span className="font-serif font-normal italic"> melhores</span>
              <br />
              quando circulam.
            </h1>
            <p className="mt-7 max-w-md text-base leading-relaxed text-cream/65">
              Organize o que importa, encontre seu ritmo e transforme planos em
              movimento — sem perder a leveza.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, rotate: 5, y: 24 }}
            animate={{ opacity: 1, rotate: -3, y: 0 }}
            transition={{ delay: 0.25, duration: 0.9 }}
            className="mt-12 grid max-w-md grid-cols-3 gap-3"
          >
            {[
              [" clay", "Descobrir", "01"],
              ["ochre", "Criar", "02"],
              ["sage", "Fluir", "03"],
            ].map(([color, label, number], index) => (
              <div
                key={label}
                className="rounded-2xl border border-cream/15 bg-cream/8 p-4 backdrop-blur-sm"
                style={{ transform: `translateY(${index * 10}px)` }}
              >
                <span
                  className="mb-7 block size-3 rounded-full"
                  style={{ backgroundColor: `var(--${color.trim()})` }}
                />
                <span className="text-[10px] text-cream/45">{number}</span>
                <p className="font-display mt-1 text-sm">{label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <p className="relative z-10 text-xs text-cream/45">
          Feito para pessoas, não para processos.
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[27rem]">
          <div className="mb-12 flex items-center justify-between lg:hidden">
            <Brand />
            <BrandMark className="size-7 text-clay" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-clay uppercase">
              {isSignup ? "Seu novo espaço" : "Que bom ver você de novo"}
            </p>
            <h2 className="font-display text-4xl font-medium tracking-[-0.05em] text-ink sm:text-[2.75rem]">
              {isSignup ? "Comece pelo seu nome." : "Entre no seu fluxo."}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {isSignup
                ? "Crie sua conta e seu quadro já nasce pronto para usar."
                : "Seus projetos e pessoas estão esperando por você."}
            </p>
          </motion.div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-9 space-y-5"
            noValidate
          >
            {isSignup && (
              <Field
                label="Como podemos chamar você?"
                error={"name" in errors ? errors.name?.message : undefined}
              >
                <UserRound className="pointer-events-none absolute top-4 left-4 size-[18px] text-muted" />
                <input
                  {...register("name" as const)}
                  autoComplete="name"
                  placeholder="Seu nome"
                  className={fieldClass}
                />
              </Field>
            )}

            <Field label="E-mail" error={errors.email?.message}>
              <Mail className="pointer-events-none absolute top-4 left-4 size-[18px] text-muted" />
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                className={fieldClass}
              />
            </Field>

            <Field label="Senha" error={errors.password?.message}>
              <LockKeyhole className="pointer-events-none absolute top-4 left-4 size-[18px] text-muted" />
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder={isSignup ? "8+ caracteres, letras e números" : "Sua senha"}
                className={`${fieldClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute top-3.5 right-3.5 rounded-lg p-1.5 text-muted transition hover:bg-paper hover:text-ink focus-ring"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? (
                  <EyeOff className="size-[18px]" />
                ) : (
                  <Eye className="size-[18px]" />
                )}
              </button>
            </Field>

            {serverError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-xl border border-clay/25 bg-clay/8 px-4 py-3 text-sm text-clay-deep"
              >
                {serverError}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group font-display flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-clay px-5 text-[15px] font-semibold text-cream transition hover:bg-clay-deep focus-ring disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <>
                  {isSignup ? "Criar conta e meu quadro" : "Entrar no Kora"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted">
            {isSignup ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
            <Link
              href={`${isSignup ? "/login" : "/cadastro"}${
                next ? `?next=${encodeURIComponent(next)}` : ""
              }`}
              className="font-bold text-clay-deep underline decoration-clay/30 underline-offset-4 transition hover:decoration-clay-deep"
            >
              {isSignup ? "Entrar" : "Criar gratuitamente"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-bold text-ink-soft">
        {label}
      </span>
      <span className="relative block">{children}</span>
      {error && (
        <span className="mt-1.5 block text-xs text-clay-deep">{error}</span>
      )}
    </label>
  );
}
