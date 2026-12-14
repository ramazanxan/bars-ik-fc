// Local PostgreSQL without Docker (dev only).
// Data lives in ~/.bars-pgdata, or PGDATA_DIR.
// Usage: npm run db:local   (keep it running; Ctrl+C to stop)
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const dataDir = process.env.PGDATA_DIR ?? path.join(os.homedir(), ".bars-pgdata");
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "bars",
  password: process.env.POSTGRES_PASSWORD ?? "bars_local_dev",
  port: 5433,
  persistent: true,
});

const fresh = !existsSync(path.join(dataDir, "PG_VERSION"));
if (fresh) await pg.initialise();
await pg.start();
if (fresh) {
  // The cluster inherits the Windows codepage; the app database itself must be UTF-8.
  const client = pg.getPgClient();
  await client.connect();
  await client.query(
    "CREATE DATABASE bars ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C' TEMPLATE template0",
  );
  await client.end();
}
console.log("PostgreSQL ready on 127.0.0.1:5433 (db: bars)");

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
