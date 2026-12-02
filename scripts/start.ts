export {};

const children = [
  Bun.spawn(["bun", "--bun", "next", "start", "-p", "3100"], {
    cwd: process.cwd(),
    stdout: "inherit",
    stderr: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  }),
  Bun.spawn(["bun", "server/realtime.ts"], {
    cwd: process.cwd(),
    stdout: "inherit",
    stderr: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  }),
];

function stop() {
  for (const child of children) child.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await Promise.race(children.map((child) => child.exited));
stop();
