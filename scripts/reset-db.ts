export {};

for (const suffix of ["", "-wal", "-shm"]) {
  const file = Bun.file(`data/kora.sqlite${suffix}`);
  if (await file.exists()) await file.delete();
}

console.log("Banco local reiniciado. Ele será recriado no próximo acesso.");
