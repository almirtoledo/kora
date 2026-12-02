import { z } from "zod";
import { CARD_COLORS } from "@/types";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Conte seu nome para começarmos.")
    .max(60, "Use um nome com até 60 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Digite um e-mail válido."),
  password: z
    .string()
    .min(8, "A senha precisa ter pelo menos 8 caracteres.")
    .max(100, "A senha pode ter até 100 caracteres.")
    .regex(/[a-zA-Z]/, "Inclua pelo menos uma letra.")
    .regex(/[0-9]/, "Inclua pelo menos um número."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Digite um e-mail válido."),
  password: z.string().min(1, "Digite sua senha."),
});

export const boardSchema = z.object({
  title: z.string().trim().min(2, "Dê um nome ao quadro.").max(60),
  description: z.string().trim().max(180),
});

export const columnSchema = z.object({
  title: z.string().trim().min(1, "Dê um nome à coluna.").max(40),
  color: z.enum(CARD_COLORS),
});

export const cardSchema = z.object({
  title: z.string().trim().min(1, "Escreva um título para o cartão.").max(140),
  description: z.string().trim().max(2000),
  color: z.enum(CARD_COLORS),
  assigneeId: z.string().nullable(),
});

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Digite um e-mail válido."),
});

export const reorderSchema = z.object({
  columns: z.array(
    z.object({
      id: z.string(),
      cardIds: z.array(z.string()),
    }),
  ),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CardInput = z.infer<typeof cardSchema>;