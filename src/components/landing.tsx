"use client";

import Link from "next/link";
import {
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Check,
  CheckCircle2,
  Coffee,
  GripVertical,
  Menu,
  MousePointer2,
  Palette,
  Plus,
  Radio,
  Sparkles,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Brand, BrandMark } from "@/components/brand";

const EASE = [0.22, 1, 0.36, 1] as const;

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const toneMap = {
  clay: { chip: "bg-clay/15 text-clay-deep", dot: "bg-clay" },
  moss: { chip: "bg-moss/15 text-moss", dot: "bg-moss" },
  ochre: { chip: "bg-ochre/20 text-coffee", dot: "bg-ochre" },
  sage: { chip: "bg-sage/30 text-moss", dot: "bg-sage" },
  coffee: { chip: "bg-coffee/15 text-coffee", dot: "bg-coffee" },
  plum: { chip: "bg-plum/15 text-plum", dot: "bg-plum" },
  lagoon: { chip: "bg-lagoon/15 text-lagoon", dot: "bg-lagoon" },
  rose: { chip: "bg-rose/20 text-clay-deep", dot: "bg-rose" },
} as const;

type Tone = keyof typeof toneMap;

function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Float({
  children,
  className,
  delay = 0,
  distance = 10,
  duration = 6,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      animate={reduce ? undefined : { y: [0, -distance, 0] }}
      transition={
        reduce
          ? undefined
          : { duration, delay, repeat: Infinity, ease: "easeInOut" }
      }
    >
      {children}
    </motion.div>
  );
}

function SectionTag({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-muted">
      <span className="font-serif text-sm italic normal-case tracking-normal text-clay">
        {index}
      </span>
      <span className="h-px w-8 bg-line" />
      {label}
    </div>
  );
}

function LiveCursor({
  name,
  tone,
  className,
  x,
  y,
  duration,
  delay = 0,
}: {
  name: string;
  tone: "clay" | "moss" | "plum";
  className?: string;
  x: number[];
  y: number[];
  duration: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const colors = {
    clay: { text: "text-clay", bg: "bg-clay" },
    moss: { text: "text-moss", bg: "bg-moss" },
    plum: { text: "text-plum", bg: "bg-plum" },
  }[tone];

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-30 flex items-start",
        className,
      )}
      animate={reduce ? undefined : { x, y }}
      transition={
        reduce
          ? undefined
          : {
              duration,
              delay,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
    >
      <MousePointer2
        className={cn("size-5 -rotate-[14deg]", colors.text)}
        fill="currentColor"
        strokeWidth={1.4}
      />
      <span
        className={cn(
          "-ml-0.5 mt-3.5 rounded-full px-2 py-0.5 text-[9px] font-bold text-cream card-shadow",
          colors.bg,
        )}
      >
        {name}
      </span>
    </motion.div>
  );
}

type PreviewCardData = {
  title: string;
  tag: string;
  tone: Tone;
  meta?: string;
  done?: boolean;
  dragging?: boolean;
};

const previewColumns: Array<{
  title: string;
  tone: Tone;
  cards: PreviewCardData[];
}> = [
  {
    title: "Para começar",
    tone: "clay",
    cards: [
      {
        title: "Desenhar a nova home",
        tag: "Design",
        tone: "clay",
        meta: "Bia",
      },
      {
        title: "Ideias para o lançamento",
        tag: "Pauta",
        tone: "sage",
        meta: "3 notas",
      },
    ],
  },
  {
    title: "Em movimento",
    tone: "ochre",
    cards: [
      {
        title: "Prototipar o quadro",
        tag: "Fazendo",
        tone: "ochre",
        meta: "2/4",
        dragging: true,
      },
      {
        title: "Testar com o time",
        tag: "Hoje",
        tone: "rose",
        meta: "Caio",
      },
    ],
  },
  {
    title: "Feito",
    tone: "moss",
    cards: [
      {
        title: "Escolher as cores",
        tag: "Pronto",
        tone: "moss",
        done: true,
      },
      {
        title: "Primeiro rascunho",
        tag: "Texto",
        tone: "coffee",
        done: true,
      },
    ],
  },
];

function PreviewCard({ card }: { card: PreviewCardData }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line/70 bg-cream p-2.5 card-shadow",
        card.dragging && "rotate-3 ring-1 ring-clay/50",
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em]",
            toneMap[card.tone].chip,
          )}
        >
          {card.tag}
        </span>
        {card.done ? (
          <CheckCircle2 className="size-3 text-moss" />
        ) : (
          <GripVertical className="size-3 text-muted/60" />
        )}
      </div>
      <p className="font-display text-[11px] font-semibold leading-snug text-ink">
        {card.title}
      </p>
      {card.meta && (
        <div className="mt-2 flex items-center justify-between">
          <span className="flex items-center gap-1 text-[8px] font-medium text-muted">
            <span
              className={cn("size-1.5 rounded-full", toneMap[card.tone].dot)}
            />
            {card.meta}
          </span>
          <span className="flex -space-x-1">
            <span className="size-3.5 rounded-full border border-cream bg-clay" />
            <span className="size-3.5 rounded-full border border-cream bg-lagoon" />
          </span>
        </div>
      )}
    </div>
  );
}

function BoardPreview({ loggedIn }: { loggedIn: boolean }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const y = useSpring(rawY, { stiffness: 120, damping: 26 });

  return (
    <div ref={heroRef} className="relative mx-auto w-full max-w-[780px]">
      <div
        aria-hidden="true"
        className="absolute -inset-10 -z-10 rounded-[45%_55%_48%_52%/55%_42%_58%_45%] bg-ochre/15 blur-3xl"
      />

      <motion.div style={reduce ? undefined : { y }} className="relative">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: EASE }}
          className="[perspective:1800px]"
        >
          <motion.div
            initial={reduce ? false : { rotateX: 12, rotateZ: -8 }}
            animate={{ rotateX: 6, rotateZ: -4 }}
            transition={{ duration: 1.2, delay: 0.25, ease: EASE }}
            className="relative rounded-[1.6rem] border border-line/80 bg-paper p-2.5 soft-shadow sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="size-2 rounded-full bg-rose/70" />
                  <span className="size-2 rounded-full bg-ochre/70" />
                  <span className="size-2 rounded-full bg-moss/70" />
                </span>
                <span className="ml-1 font-display text-[11px] font-semibold text-ink-soft sm:text-xs">
                  Lançamento da Kora
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full bg-moss/10 px-2 py-1 text-[9px] font-bold text-moss sm:inline-flex">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-moss opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-moss" />
                  </span>
                  3 online
                </span>
                <span className="flex -space-x-1.5">
                  <span className="size-5 rounded-full border-2 border-paper bg-clay" />
                  <span className="size-5 rounded-full border-2 border-paper bg-lagoon" />
                  <span className="size-5 rounded-full border-2 border-paper bg-ochre" />
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {previewColumns.map((column) => (
                <div
                  key={column.title}
                  className="rounded-2xl border border-line/60 bg-canvas/70 p-1.5 sm:p-2"
                >
                  <div className="mb-2 flex items-center justify-between px-1 pt-0.5">
                    <span className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.1em] text-ink-soft sm:text-[9px]">
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          toneMap[column.tone].dot,
                        )}
                      />
                      <span className="hidden sm:inline">{column.title}</span>
                      <span className="sm:hidden">
                        {column.title.split(" ")[0]}
                      </span>
                    </span>
                    <span className="font-serif text-[10px] italic text-muted">
                      {column.cards.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {column.cards.map((card) => (
                      <PreviewCard key={card.title} card={card} />
                    ))}
                    <div className="flex items-center justify-center gap-1 rounded-lg border border-dashed border-line py-1.5 text-[8px] font-semibold text-muted">
                      <Plus className="size-2.5" />
                      <span className="hidden sm:inline">Adicionar</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <Float
          className="absolute -top-8 -right-2 z-20 sm:-top-10 sm:-right-8"
          delay={0.8}
          distance={9}
          duration={5.5}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: 8 }}
            animate={{ opacity: 1, scale: 1, rotate: 5 }}
            transition={{ duration: 0.7, delay: 0.9, ease: EASE }}
            className="flex items-center gap-2.5 rounded-2xl border border-line/80 bg-cream px-3 py-2.5 card-shadow"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-moss/15 text-moss">
              <Check className="size-4" strokeWidth={2.5} />
            </span>
            <span>
              <span className="block font-display text-[11px] font-semibold text-ink">
                Cartão movido
              </span>
              <span className="block text-[9px] text-muted">agora mesmo</span>
            </span>
          </motion.div>
        </Float>

        <Float
          className="absolute -bottom-8 -left-2 z-20 sm:-bottom-10 sm:-left-8"
          delay={1.4}
          distance={12}
          duration={7}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: -5 }}
            transition={{ duration: 0.7, delay: 1.05, ease: EASE }}
            className="w-[158px] rounded-2xl border border-line/80 bg-cream p-3 card-shadow"
          >
            <span className="mb-2 flex items-center justify-between">
              <span className="flex size-7 items-center justify-center rounded-xl bg-clay/15 text-clay">
                <Sparkles className="size-3.5" />
              </span>
              <span className="rounded-full bg-ochre/20 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-coffee">
                Novo
              </span>
            </span>
            <span className="block font-display text-[11px] font-semibold leading-snug text-ink">
              Uma ideia começa pequena
            </span>
            <span className="mt-1 block text-[9px] text-muted">
              Arraste para começar
            </span>
          </motion.div>
        </Float>

        <LiveCursor
          name="Bia"
          tone="clay"
          className="top-[24%] left-[8%]"
          x={[0, 80, 150, 70, 0]}
          y={[0, 45, 12, 80, 0]}
          duration={13}
        />
        <LiveCursor
          name="Caio"
          tone="moss"
          className="right-[6%] bottom-[22%]"
          x={[0, -70, -24, -110, 0]}
          y={[0, -34, 26, -12, 0]}
          duration={15}
          delay={1.2}
        />
      </motion.div>

      <p className="mt-14 text-center font-serif text-sm italic text-muted sm:mt-16">
        {loggedIn
          ? "Seu quadro está te esperando do outro lado."
          : "Um quadro de verdade, não uma imagem. Entre e toque."}
      </p>
    </div>
  );
}

const marqueeItems = [
  "Ideias em movimento",
  "Menos ruído",
  "Mais ritmo",
  "Feito em time",
  "Clareza tátil",
];

function Marquee() {
  return (
    <div className="relative -rotate-1 scale-[1.02] overflow-hidden border-y border-ink/10 bg-ink py-4 text-cream">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((group) => (
          <div
            key={group}
            aria-hidden={group === 1}
            className="flex shrink-0 items-center"
          >
            {marqueeItems.map((item) => (
              <span key={item} className="flex items-center">
                <span className="px-6 font-display text-sm font-semibold uppercase tracking-[0.22em] sm:px-9 sm:text-base">
                  {item}
                </span>
                <Asterisk className="size-5 text-ochre" strokeWidth={1.5} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const swatches: Array<{ name: string; tone: Tone }> = [
  { name: "Argila", tone: "clay" },
  { name: "Musgo", tone: "moss" },
  { name: "Ocre", tone: "ochre" },
  { name: "Sálvia", tone: "sage" },
  { name: "Café", tone: "coffee" },
  { name: "Ameixa", tone: "plum" },
  { name: "Lago", tone: "lagoon" },
  { name: "Rosa", tone: "rose" },
];

const activity = [
  { name: "Bia", action: "moveu", target: "Prototipar o quadro", tone: "clay" },
  { name: "Caio", action: "comentou em", target: "Nova home", tone: "lagoon" },
  { name: "Lia", action: "concluiu", target: "Escolher as cores", tone: "moss" },
] as const;

function BentoFeatures() {
  const reduce = useReducedMotion();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Reveal className="lg:col-span-7 lg:row-span-2">
        <article className="relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-[2rem] bg-ink p-7 text-cream sm:p-9">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 size-72 rounded-full bg-clay/25 blur-3xl"
          />
          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cream/80">
              <Radio className="size-3 text-ochre" />
              Tempo real
            </span>
            <span className="flex items-center gap-1.5 text-[10px] font-semibold text-cream/60">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-moss opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-moss" />
              </span>
              ao vivo
            </span>
          </div>

          <h3 className="relative mt-7 max-w-md font-display text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-balance sm:text-4xl">
            O quadro respira com o time.
          </h3>
          <p className="relative mt-4 max-w-md text-sm leading-relaxed text-cream/65">
            Movimentos, edições e novos cartões aparecem na hora. Sem atualizar
            a página, sem perguntar “já salvou?”.
          </p>

          <div className="relative mt-auto space-y-2.5 pt-8">
            {activity.map((item, index) => (
              <motion.div
                key={item.name}
                initial={reduce ? false : { opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.55,
                  delay: 0.15 + index * 0.12,
                  ease: EASE,
                }}
                className="flex items-center gap-3 rounded-2xl border border-cream/10 bg-cream/5 px-3.5 py-3"
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full font-display text-[10px] font-bold text-cream",
                    toneMap[item.tone].dot,
                  )}
                >
                  {item.name[0]}
                </span>
                <p className="min-w-0 text-xs leading-snug text-cream/75">
                  <span className="font-semibold text-cream">{item.name}</span>{" "}
                  {item.action}{" "}
                  <span className="font-medium text-ochre">{item.target}</span>
                </p>
                <Zap className="ml-auto size-3.5 shrink-0 text-cream/30" />
              </motion.div>
            ))}
          </div>
        </article>
      </Reveal>

      <Reveal className="lg:col-span-5" delay={0.08}>
        <article className="group relative h-full min-h-[200px] overflow-hidden rounded-[2rem] border border-line/80 bg-paper p-7 sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -right-10 -bottom-14 size-44 rounded-[42%_58%_63%_37%/45%_42%_58%_55%] bg-sage/30 transition-transform duration-700 group-hover:rotate-12"
          />
          <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-moss/15 text-moss">
            <Users className="size-5" />
          </span>
          <h3 className="relative mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">
            Gente junto, de verdade.
          </h3>
          <p className="relative mt-2.5 max-w-sm text-sm leading-relaxed text-muted">
            Cursores com nome, presença viva e convites por link. Colaborar
            parece sentar na mesma mesa.
          </p>
          <div className="relative mt-5 flex items-center">
            <div className="flex -space-x-2">
              {[
                { initials: "BI", bg: "bg-clay" },
                { initials: "CA", bg: "bg-lagoon" },
                { initials: "LI", bg: "bg-ochre" },
                { initials: "VO", bg: "bg-plum" },
              ].map((person) => (
                <span
                  key={person.initials}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 border-paper font-display text-[9px] font-bold text-cream",
                    person.bg,
                  )}
                >
                  {person.initials}
                </span>
              ))}
            </div>
            <span className="ml-3 rounded-full bg-cream px-2.5 py-1 text-[10px] font-semibold text-muted card-shadow">
              + seu time
            </span>
          </div>
        </article>
      </Reveal>

      <Reveal className="lg:col-span-5" delay={0.14}>
        <article className="group relative h-full min-h-[200px] overflow-hidden rounded-[2rem] bg-clay p-7 text-cream sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -top-16 -right-16 size-48 rounded-full border border-cream/20"
          />
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-10 size-32 rounded-full border border-cream/20"
          />
          <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-cream/15 text-cream">
            <GripVertical className="size-5" />
          </span>
          <h3 className="relative mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">
            Arraste. Solte. Respire.
          </h3>
          <p className="relative mt-2.5 max-w-sm text-sm leading-relaxed text-cream/75">
            Cartões leves, colunas flexíveis e aquela sensação boa de tirar uma
            ideia do lugar.
          </p>
          <div className="relative mt-5 flex items-center gap-3">
            <motion.div
              animate={reduce ? undefined : { x: [0, 16, 0], rotate: [0, 3, 0] }}
              transition={
                reduce
                  ? undefined
                  : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
              }
              className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2.5 text-ink card-shadow"
            >
              <GripVertical className="size-3.5 text-muted" />
              <span className="font-display text-[11px] font-semibold">
                Mover para “Feito”
              </span>
            </motion.div>
            <ArrowRight className="size-4 text-cream/60" />
            <span className="flex size-8 items-center justify-center rounded-full border border-dashed border-cream/50">
              <Check className="size-3.5 text-cream/70" />
            </span>
          </div>
        </article>
      </Reveal>

      <Reveal className="lg:col-span-12" delay={0.18}>
        <article className="relative overflow-hidden rounded-[2rem] border border-line/80 bg-paper-deep/60 p-7 sm:p-9">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-md">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-ochre/20 text-coffee">
                <Palette className="size-5" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                Um arco-íris contido.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Oito cores terrosas para dar significado aos cartões sem gritar.
                Nada de neon, nada de carnaval.
              </p>
            </div>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8 lg:gap-4">
              {swatches.map((swatch, index) => (
                <motion.div
                  key={swatch.tone}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.05,
                    ease: EASE,
                  }}
                  whileHover={reduce ? undefined : { y: -6, rotate: -4 }}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className={cn(
                      "size-11 rounded-[42%_58%_55%_45%/48%_42%_58%_52%] card-shadow sm:size-12",
                      toneMap[swatch.tone].dot,
                    )}
                  />
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                    {swatch.name}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </article>
      </Reveal>
    </div>
  );
}

const steps = [
  {
    number: "01",
    icon: Plus,
    title: "Crie seu quadro",
    description:
      "Dê um nome à ideia. As colunas iniciais já nascem prontas para o primeiro movimento.",
  },
  {
    number: "02",
    icon: UserPlus,
    title: "Chame quem cria com você",
    description:
      "Compartilhe um link, veja quem chegou e construa o plano na mesma tela.",
  },
  {
    number: "03",
    icon: MousePointer2,
    title: "Mova até virar realidade",
    description:
      "Arraste cartões, mude cores, ajuste a rota. O progresso fica visível para todo mundo.",
  },
];

export default function Landing({ loggedIn }: { loggedIn: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  const primaryHref = loggedIn ? "/board" : "/cadastro";
  const primaryLabel = loggedIn ? "Abrir meu quadro" : "Criar meu quadro";

  const closeMenu = () => setMenuOpen(false);

  const handleNavClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    closeMenu();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navLinks = [
    { id: "manifesto", label: "Manifesto" },
    { id: "recursos", label: "Recursos" },
    { id: "como-funciona", label: "Como funciona" },
  ];

  return (
    <div className="relative flex w-full flex-1 flex-col overflow-x-clip">
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[120] h-[3px] origin-left bg-clay"
        style={{ scaleX: reduce ? 0 : progress }}
      />

      <header className="sticky top-0 z-50 border-b border-line/60 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Brand />

          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-8 md:flex"
          >
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(event) => handleNavClick(event, link.id)}
                className="rounded-md text-[13px] font-semibold text-ink-soft transition-colors hover:text-clay focus-ring"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {loggedIn ? (
              <Link
                href="/board"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-cream transition-colors hover:bg-clay-deep focus-ring"
              >
                Abrir meu quadro
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-[13px] font-semibold text-ink-soft transition-colors hover:text-clay focus-ring"
                >
                  Entrar
                </Link>
                <Link
                  href="/cadastro"
                  className="group inline-flex items-center gap-2 rounded-full bg-clay px-5 py-2.5 text-[13px] font-semibold text-cream transition-colors hover:bg-clay-deep focus-ring"
                >
                  Começar agora
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-paper focus-ring md:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="overflow-hidden border-t border-line/60 md:hidden"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(event) => handleNavClick(event, link.id)}
                    className="rounded-xl px-3 py-3 font-display text-lg font-semibold text-ink transition-colors hover:bg-paper focus-ring"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
                  {loggedIn ? (
                    <Link
                      href="/board"
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream focus-ring"
                    >
                      Abrir meu quadro
                      <ArrowUpRight className="size-4" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink focus-ring"
                      >
                        Entrar
                      </Link>
                      <Link
                        href="/cadastro"
                        onClick={closeMenu}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-clay px-5 py-3 text-sm font-semibold text-cream focus-ring"
                      >
                        Criar meu quadro
                        <ArrowRight className="size-4" />
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-[-12%] -z-10 size-[38rem] rounded-[42%_58%_63%_37%/45%_42%_58%_55%] bg-clay/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[42%] left-[-14%] -z-10 size-[32rem] rounded-[58%_42%_38%_62%/42%_58%_42%_58%] bg-moss/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 right-[8%] hidden text-ochre/50 lg:block"
          >
            <Asterisk className="size-16 animate-[spin_24s_linear_infinite]" strokeWidth={1} />
          </div>

          <div className="mx-auto w-full max-w-[1400px] px-5 pt-14 pb-20 sm:px-8 sm:pt-20 lg:px-12 lg:pt-24 lg:pb-28">
            <Reveal>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-paper/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-ink-soft">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-moss opacity-50" />
                  <span className="relative inline-flex size-2 rounded-full bg-moss" />
                </span>
                Kora · kanban para ideias inquietas
              </div>
            </Reveal>

            <h1
              aria-label="Ideias merecem movimento."
              className="mt-8 font-display font-semibold leading-[0.86] tracking-[-0.065em] text-[clamp(3.6rem,10.5vw,9.5rem)]"
            >
              <span aria-hidden="true" className="block">
                Ideias
              </span>
              <span
                aria-hidden="true"
                className="block pl-[6vw] sm:pl-[10vw] lg:pl-[12%]"
              >
                merecem
              </span>
              <span aria-hidden="true" className="block">
                <span className="font-serif font-normal italic tracking-[-0.04em] text-clay">
                  movimento
                </span>
                <span className="text-ochre">.</span>
              </span>
            </h1>

            <div className="mt-12 grid items-center gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-8">
              <Reveal className="lg:col-span-4" delay={0.1}>
                <div className="max-w-md">
                  <p className="text-base leading-relaxed text-ink-soft sm:text-lg">
                    Um quadro colaborativo para tirar planos do papel, dar ritmo
                    ao time e ver cada ideia encontrar o seu lugar.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                      href={primaryHref}
                      className="group inline-flex items-center justify-center gap-2 rounded-full bg-clay px-6 py-3.5 text-sm font-semibold text-cream transition-all hover:bg-clay-deep hover:shadow-[0_18px_40px_-18px_rgba(75,57,42,0.55)] focus-ring"
                    >
                      {primaryLabel}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    {loggedIn ? (
                      <a
                        href="#recursos"
                        onClick={(event) => handleNavClick(event, "recursos")}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-paper/50 px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-clay/50 hover:text-clay focus-ring"
                      >
                        Explorar recursos
                      </a>
                    ) : (
                      <Link
                        href="/login"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-paper/50 px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-clay/50 hover:text-clay focus-ring"
                      >
                        Já tenho uma conta
                      </Link>
                    )}
                  </div>

                  <div className="mt-9 flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {[
                        { initials: "B", bg: "bg-clay" },
                        { initials: "C", bg: "bg-lagoon" },
                        { initials: "L", bg: "bg-moss" },
                      ].map((person) => (
                        <span
                          key={person.initials}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-full border-2 border-canvas font-display text-[10px] font-bold text-cream",
                            person.bg,
                          )}
                        >
                          {person.initials}
                        </span>
                      ))}
                    </div>
                    <p className="max-w-[190px] text-[11px] leading-snug text-muted">
                      Feito para times que preferem{" "}
                      <span className="font-serif text-sm italic text-clay">
                        fazer
                      </span>
                      .
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal className="lg:col-span-8" delay={0.18} y={40}>
                <BoardPreview loggedIn={loggedIn} />
              </Reveal>
            </div>
          </div>
        </section>

        <Marquee />

        <section
          id="manifesto"
          className="scroll-mt-24 border-b border-line/60"
        >
          <div className="mx-auto w-full max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <Reveal className="lg:col-span-3">
                <SectionTag index="01" label="Manifesto" />
              </Reveal>
              <div className="lg:col-span-9">
                <Reveal delay={0.08}>
                  <h2 className="max-w-4xl font-display text-[clamp(2.2rem,4.8vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-balance">
                    Listas guardam tarefas. A Kora devolve às ideias o seu{" "}
                    <span className="font-serif font-normal italic text-clay">
                      movimento
                    </span>
                    .
                  </h2>
                </Reveal>
                <Reveal delay={0.16}>
                  <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                    A gente acredita que organização não precisa parecer
                    repartição pública. O Kora é um kanban quente, tátil e vivo
                    — feito para o pensamento mudar de coluna, ganhar cor e
                    encontrar outras pessoas.
                  </p>
                </Reveal>

                <div className="mt-14 grid gap-8 sm:grid-cols-3">
                  {[
                    {
                      title: "Menos cerimônia",
                      text: "Nada de configurar o mundo antes de começar.",
                    },
                    {
                      title: "Mais presença",
                      text: "Quem está no quadro aparece de verdade, em tempo real.",
                    },
                    {
                      title: "Cara de gente",
                      text: "Cores, textos e espaço para o seu time pensar junto.",
                    },
                  ].map((principle, index) => (
                    <Reveal key={principle.title} delay={0.1 + index * 0.08}>
                      <div className="h-full border-t border-line pt-5">
                        <span className="font-serif text-sm italic text-ochre">
                          0{index + 1}
                        </span>
                        <h3 className="mt-3 font-display text-lg font-semibold tracking-[-0.02em]">
                          {principle.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {principle.text}
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="recursos" className="scroll-mt-24">
          <div className="mx-auto w-full max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <Reveal>
                  <SectionTag index="02" label="Recursos" />
                </Reveal>
                <Reveal delay={0.08}>
                  <h2 className="mt-6 max-w-2xl font-display text-[clamp(2.2rem,4.8vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-balance">
                    O essencial, com outra{" "}
                    <span className="font-serif font-normal italic text-moss">
                      energia
                    </span>
                    .
                  </h2>
                </Reveal>
              </div>
              <Reveal delay={0.14}>
                <p className="max-w-sm text-sm leading-relaxed text-muted lg:pb-2">
                  Recursos que saem da frente para a ideia andar. Nada de painel
                  infinito, métrica vazia ou botão que ninguém entende.
                </p>
              </Reveal>
            </div>

            <div className="mt-14">
              <BentoFeatures />
            </div>
          </div>
        </section>

        <section
          id="como-funciona"
          className="scroll-mt-24 border-y border-line/60 bg-paper/50"
        >
          <div className="mx-auto w-full max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
            <Reveal>
              <SectionTag index="03" label="Como funciona" />
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-6 max-w-3xl font-display text-[clamp(2.2rem,4.8vw,4.4rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-balance">
                Três passos. Nenhum{" "}
                <span className="font-serif font-normal italic text-clay">
                  manual
                </span>
                .
              </h2>
            </Reveal>

            <div className="relative mt-16 grid gap-10 lg:grid-cols-3 lg:gap-8">
              <div
                aria-hidden="true"
                className="absolute top-7 right-[16%] left-[16%] hidden h-px bg-line lg:block"
              />
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={0.1 + index * 0.1}>
                    <div className="relative">
                      <div className="relative z-10 flex items-center gap-4">
                        <span className="flex size-14 items-center justify-center rounded-2xl border border-line bg-canvas text-clay card-shadow">
                          <Icon className="size-5" />
                        </span>
                        <span className="font-serif text-5xl italic leading-none text-line">
                          {step.number}
                        </span>
                        {index < steps.length - 1 && (
                          <ArrowRight className="ml-auto hidden size-5 text-muted/50 lg:block" />
                        )}
                      </div>
                      <h3 className="mt-6 font-display text-2xl font-semibold tracking-[-0.03em]">
                        {step.title}
                      </h3>
                      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <Reveal className="mx-auto w-full max-w-[1400px]" y={36}>
            <div className="relative overflow-hidden rounded-[2.4rem] bg-clay px-6 py-16 text-cream sm:px-12 sm:py-20 lg:px-16">
              <div
                aria-hidden="true"
                className="absolute -top-24 -left-24 size-80 rounded-full bg-ochre/30 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="absolute -right-16 -bottom-24 size-96 rounded-[42%_58%_63%_37%/45%_42%_58%_55%] bg-clay-deep/50 blur-3xl"
              />
              <BrandMark className="pointer-events-none absolute -right-8 -bottom-12 size-72 rotate-12 text-cream/10 sm:size-96" />

              <div className="relative max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-cream/85">
                  <Sparkles className="size-3" />
                  Seu próximo quadro
                </span>
                <h2 className="mt-7 font-display text-[clamp(2.4rem,5.6vw,5.2rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-balance">
                  O próximo cartão pode ser o{" "}
                  <span className="font-serif font-normal italic text-cream">
                    começo de tudo
                  </span>
                  .
                </h2>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/75">
                  Crie seu quadro em menos de um minuto. É de graça para
                  começar — e continua leve quando o time inteiro chegar.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={primaryHref}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-4 text-sm font-bold text-clay-deep transition-transform hover:-translate-y-0.5 focus-ring"
                  >
                    {loggedIn ? "Abrir meu quadro" : "Começar agora"}
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  {!loggedIn && (
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/35 px-7 py-4 text-sm font-semibold text-cream transition-colors hover:bg-cream/10 focus-ring"
                    >
                      Já tenho uma conta
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-line/60">
        <div className="mx-auto w-full max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <Brand />
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted">
                Ideias em movimento. Um kanban quente para times que gostam de
                ver as coisas acontecerem.
              </p>
            </div>

            <nav
              aria-label="Navegação do rodapé"
              className="flex flex-wrap items-center gap-x-7 gap-y-3"
            >
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(event) => handleNavClick(event, link.id)}
                  className="rounded-md text-xs font-semibold text-muted transition-colors hover:text-clay focus-ring"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href={loggedIn ? "/board" : "/login"}
                className="rounded-md text-xs font-semibold text-muted transition-colors hover:text-clay focus-ring"
              >
                {loggedIn ? "Meu quadro" : "Entrar"}
              </Link>
            </nav>
          </div>

          <div className="mt-9 flex flex-col gap-3 border-t border-line/60 pt-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© Kora. Todos os direitos reservados.</p>
            <p className="flex items-center gap-1.5">
              Feito com calma e
              <Coffee className="size-3.5 text-coffee" />
              <span className="font-serif text-sm italic text-clay">
                cafeína
              </span>
              .
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}