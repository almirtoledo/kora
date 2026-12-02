const REALTIME_PORT = process.env.REALTIME_PORT ?? "3101";
const REALTIME_SECRET =
  process.env.KORA_REALTIME_SECRET ?? "kora-local-realtime-secret";

export async function broadcastBoardUpdate(
  boardId: string,
  actorId: string,
  kind: string,
) {
  try {
    await fetch(`http://127.0.0.1:${REALTIME_PORT}/publish`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-kora-secret": REALTIME_SECRET,
      },
      body: JSON.stringify({ boardId, actorId, kind }),
      signal: AbortSignal.timeout(1200),
    });
  } catch {
    // The board remains usable if the realtime companion is restarting.
  }
}