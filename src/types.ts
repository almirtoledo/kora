export type User = {
  id: string;
  name: string;
  email: string;
  color: string;
};

export type BoardSummary = {
  id: string;
  title: string;
  role: "owner" | "member";
  ownerName: string;
};

export type Member = User & {
  role: "owner" | "member";
  joinedAt: number;
};

export type Card = {
  id: string;
  columnId: string;
  title: string;
  description: string;
  color: string;
  assigneeId: string | null;
  position: number;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
};

export type Column = {
  id: string;
  title: string;
  color: string;
  position: number;
  cards: Card[];
};

export type Board = {
  id: string;
  title: string;
  description: string;
  shareToken: string;
  ownerId: string;
  role: "owner" | "member";
  columns: Column[];
  members: Member[];
  createdAt: number;
};

export type PresenceUser = Pick<User, "id" | "name" | "color">;

export const CARD_COLORS = [
  "clay",
  "moss",
  "ochre",
  "sage",
  "plum",
  "lagoon",
  "coffee",
  "rose",
] as const;

export type CardColor = (typeof CARD_COLORS)[number];