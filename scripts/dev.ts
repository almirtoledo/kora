export {};

const children = [
  Bun.spawn(["bun", "--bun", "next", "dev", "-p", "3100"], {
    cwd: process.cwd(),
    stdout: "inherit",
    stderr: "inherit",
    env: { ...process.env, NODE_ENV: "development" },
  }),
  Bun.spawn(["bun", "--watch", "server/realtime.ts"], {
    cwd: process.cwd(),
    stdout: "inherit",
    stderr: "inherit",
    env: { ...process.env, NODE_ENV: "development" },
  }),
];

function stop() {
  for (const child of children) child.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await Promise.race(children.map((child) => child.exited));
stop();
