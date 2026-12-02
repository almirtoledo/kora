import { db } from "../src/lib/db";

type SocketData = {
  boardId: string;
  userId: string;
  name: string;
  color: string;
};

type PresenceEntry = {
  id: string;
  name: string;
  color: string;
  connections: number;
};

const port = Number(process.env.REALTIME_PORT ?? 3101);
const secret =
  process.env.KORA_REALTIME_SECRET ?? "kora-local-realtime-secret";
const presence = new Map<string, Map<string, PresenceEntry>>();

function parseCookies(header: string | null) {
  const cookies = new Map<string, string>();
  if (!header) return cookies;

  for (const part of header.split(";")) {
    const [rawName, ...rawValue] = part.trim().split("=");
    if (!rawName) continue;
    cookies.set(rawName, decodeURIComponent(rawValue.join("=")));
  }

  return cookies;
}

function usersOnline(boardId: string) {
  return Array.from(presence.get(boardId)?.values() ?? []).map(
    ({ id, name, color }) => ({ id, name, color }),
  );
}

function publishPresence(boardId: string) {
  server.publish(
    `board:${boardId}`,
    JSON.stringify({ type: "presence", users: usersOnline(boardId) }),
  );
}

function addPresence(data: SocketData) {
  const room = presence.get(data.boardId) ?? new Map<string, PresenceEntry>();
  const current = room.get(data.userId);

  if (current) {
    current.connections += 1;
  } else {
    room.set(data.userId, {
      id: data.userId,
      name: data.name,
      color: data.color,
      connections: 1,
    });
  }

  presence.set(data.boardId, room);
}

function removePresence(data: SocketData) {
  const room = presence.get(data.boardId);
  if (!room) return;

  const current = room.get(data.userId);
  if (!current) return;

  current.connections -= 1;
  if (current.connections <= 0) room.delete(data.userId);
  if (room.size === 0) presence.delete(data.boardId);
}

const server = Bun.serve<SocketData>({
  port,
  hostname: "0.0.0.0",
  async fetch(request, server) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({ ok: true, service: "kora-realtime" });
    }

    if (url.pathname === "/publish" && request.method === "POST") {
      if (request.headers.get("x-kora-secret") !== secret) {
        return new Response("Não autorizado", { status: 401 });
      }

      const body = (await request.json()) as {
        boardId?: string;
        actorId?: string;
        kind?: string;
      };

      if (!body.boardId || !body.actorId || !body.kind) {
        return new Response("Evento inválido", { status: 400 });
      }

      server.publish(
        `board:${body.boardId}`,
        JSON.stringify({
          type: "board:update",
          boardId: body.boardId,
          actorId: body.actorId,
          kind: body.kind,
          at: Date.now(),
        }),
      );

      return Response.json({ ok: true });
    }

    if (url.pathname !== "/ws") {
      return new Response("Kora realtime", { status: 200 });
    }

    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).hostname !== url.hostname) {
          return new Response("Origem não permitida", { status: 403 });
        }
      } catch {
        return new Response("Origem inválida", { status: 403 });
      }
    }

    const boardId = url.searchParams.get("boardId");
    const token = parseCookies(request.headers.get("cookie")).get(
      "kora_session",
    );

    if (!boardId || !token) {
      return new Response("Não autorizado", { status: 401 });
    }

    const user = db
      .query(
        `SELECT u.id, u.name, u.color
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ? AND s.expires_at > ?`,
      )
      .get(token, Date.now()) as { id: string; name: string; color: string } | null;

    if (!user) return new Response("Sessão inválida", { status: 401 });

    const membership = db
      .query(
        "SELECT 1 FROM board_members WHERE board_id = ? AND user_id = ?",
      )
      .get(boardId, user.id);

    if (!membership) {
      return new Response("Quadro não disponível", { status: 403 });
    }

    const upgraded = server.upgrade(request, {
      data: {
        boardId,
        userId: user.id,
        name: user.name,
        color: user.color,
      },
    });

    if (upgraded) return undefined;
    return new Response("Não foi possível abrir o WebSocket", { status: 400 });
  },
  websocket: {
    open(socket) {
      const { boardId } = socket.data;
      socket.subscribe(`board:${boardId}`);
      addPresence(socket.data);
      publishPresence(boardId);
    },
    message(socket, message) {
      if (message === "ping") socket.send("pong");
    },
    close(socket) {
      const { boardId } = socket.data;
      removePresence(socket.data);
      socket.unsubscribe(`board:${boardId}`);
      publishPresence(boardId);
    },
  },
});

console.log(
  `Kora realtime em ws://localhost:${server.port} · presença e quadros ao vivo`,
);
