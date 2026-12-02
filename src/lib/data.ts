import { db } from "./db";
import type { Board, BoardSummary, Card, Column, Member } from "@/types";

type BoardRow = {
  id: string;
  title: string;
  description: string;
  share_token: string;
  owner_id: string;
  created_at: number;
  role: "owner" | "member";
};

type ColumnRow = {
  id: string;
  title: string;
  color: string;
  position: number;
};

type CardRow = {
  id: string;
  column_id: string;
  title: string;
  description: string;
  color: string;
  assignee_id: string | null;
  position: number;
  created_by: string;
  created_at: number;
  updated_at: number;
};

export function listBoardsForUser(userId: string): BoardSummary[] {
  return db
    .query(
      `SELECT b.id, b.title, bm.role, u.name AS ownerName
       FROM board_members bm
       JOIN boards b ON b.id = bm.board_id
       JOIN users u ON u.id = b.owner_id
       WHERE bm.user_id = ?
       ORDER BY CASE bm.role WHEN 'owner' THEN 0 ELSE 1 END, b.created_at`,
    )
    .all(userId) as BoardSummary[];
}

export function getBoardForUser(
  boardId: string,
  userId: string,
): Board | null {
  const board = db
    .query(
      `SELECT b.id, b.title, b.description, b.share_token, b.owner_id,
              b.created_at, bm.role
       FROM boards b
       JOIN board_members bm ON bm.board_id = b.id
       WHERE b.id = ? AND bm.user_id = ?`,
    )
    .get(boardId, userId) as BoardRow | null;

  if (!board) return null;

  const columns = db
    .query(
      `SELECT id, title, color, position
       FROM columns WHERE board_id = ? ORDER BY position, created_at`,
    )
    .all(boardId) as ColumnRow[];

  const cards = db
    .query(
      `SELECT id, column_id, title, description, color, assignee_id,
              position, created_by, created_at, updated_at
       FROM cards WHERE board_id = ? ORDER BY position, created_at`,
    )
    .all(boardId) as CardRow[];

  const members = db
    .query(
      `SELECT u.id, u.name, u.email, u.color, bm.role, bm.joined_at AS joinedAt
       FROM board_members bm
       JOIN users u ON u.id = bm.user_id
       WHERE bm.board_id = ?
       ORDER BY CASE bm.role WHEN 'owner' THEN 0 ELSE 1 END, bm.joined_at`,
    )
    .all(boardId) as Member[];

  const cardsByColumn = new Map<string, Card[]>();

  for (const card of cards) {
    const mapped: Card = {
      id: card.id,
      columnId: card.column_id,
      title: card.title,
      description: card.description,
      color: card.color,
      assigneeId: card.assignee_id,
      position: card.position,
      createdBy: card.created_by,
      createdAt: card.created_at,
      updatedAt: card.updated_at,
    };

    const list = cardsByColumn.get(card.column_id) ?? [];
    list.push(mapped);
    cardsByColumn.set(card.column_id, list);
  }

  const mappedColumns: Column[] = columns.map((column) => ({
    id: column.id,
    title: column.title,
    color: column.color,
    position: column.position,
    cards: cardsByColumn.get(column.id) ?? [],
  }));

  return {
    id: board.id,
    title: board.title,
    description: board.description,
    shareToken: board.share_token,
    ownerId: board.owner_id,
    role: board.role,
    columns: mappedColumns,
    members,
    createdAt: board.created_at,
  };
}

export function getBoardIdByShareToken(token: string) {
  const row = db
    .query("SELECT id FROM boards WHERE share_token = ?")
    .get(token) as { id: string } | null;

  return row?.id ?? null;
}

export function getMembership(boardId: string, userId: string) {
  return db
    .query(
      "SELECT role FROM board_members WHERE board_id = ? AND user_id = ?",
    )
    .get(boardId, userId) as { role: "owner" | "member" } | null;
}

export function getColumnBoardId(columnId: string) {
  const row = db
    .query("SELECT board_id FROM columns WHERE id = ?")
    .get(columnId) as { board_id: string } | null;

  return row?.board_id ?? null;
}

export function getCardBoardId(cardId: string) {
  const row = db
    .query("SELECT board_id FROM cards WHERE id = ?")
    .get(cardId) as { board_id: string } | null;

  return row?.board_id ?? null;
}