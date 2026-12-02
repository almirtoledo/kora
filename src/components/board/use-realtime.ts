"use client";

import { useEffect, useRef, useState } from "react";
import type { PresenceUser } from "@/types";

type RealtimeOptions = {
  boardId: string;
  userId: string;
  onBoardUpdate: (kind: string, actorId: string) => void;
};

export function useRealtime({
  boardId,
  userId,
  onBoardUpdate,
}: RealtimeOptions) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);
  const [status, setStatus] = useState<
    "connecting" | "online" | "offline"
  >("connecting");
  const updateRef = useRef(onBoardUpdate);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    updateRef.current = onBoardUpdate;
  }, [onBoardUpdate]);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let closed = false;
    let attempts = 0;

    function connect() {
      if (closed) return;

      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      const port = process.env.NEXT_PUBLIC_REALTIME_PORT ?? "3101";
      socket = new WebSocket(
        `${protocol}://${window.location.hostname}:${port}/ws?boardId=${boardId}`,
      );
      setStatus("connecting");

      socket.addEventListener("open", () => {
        attempts = 0;
        setStatus("online");
      });

      socket.addEventListener("message", (event) => {
        try {
          const data = JSON.parse(String(event.data));

          if (data.type === "presence") {
            setOnlineUsers(data.users);
          }

          if (data.type === "board:update") {
            updateRef.current(data.kind, data.actorId);
          }
        } catch {
          // Ignore malformed realtime messages.
        }
      });

      socket.addEventListener("close", () => {
        if (closed) return;
        setStatus("offline");
        const delay = Math.min(1000 * 2 ** attempts, 10000);
        attempts += 1;
        reconnectRef.current = setTimeout(connect, delay);
      });

      socket.addEventListener("error", () => socket?.close());
    }

    connect();

    return () => {
      closed = true;
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      socket?.close();
    };
  }, [boardId, userId]);

  return { onlineUsers, status };
}
