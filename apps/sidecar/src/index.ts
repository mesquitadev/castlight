import { Database } from "bun:sqlite";
import { join, dirname } from "path";
import { homedir } from "os";
import { mkdirSync, existsSync } from "fs";
import { SIDECAR_PORT } from "@castlight/shared";
import { runMigrations } from "./db/migrate";
import { createApp } from "./server";
import { publishService } from "./mdns/discovery";

const dataDir = join(homedir(), ".castlight");
mkdirSync(dataDir, { recursive: true });

const db = new Database(join(dataDir, "castlight.db"));
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
runMigrations(db);

// Resolve paths - works both in dev and compiled binary
const isDev = import.meta.dir.includes("src");

let biblesDir: string;
let publicDir: string;
let mediaDir = join(dataDir, "media");

if (isDev) {
  biblesDir = join(import.meta.dir, "../../../assets/bibles");
  publicDir = join(import.meta.dir, "../public");
} else if (process.env.CASTLIGHT_BIBLES_DIR && process.env.CASTLIGHT_PUBLIC_DIR) {
  biblesDir = process.env.CASTLIGHT_BIBLES_DIR;
  publicDir = process.env.CASTLIGHT_PUBLIC_DIR;
} else {
  // Fallback: try common locations relative to executable
  const executableDir = dirname(process.execPath);
  const possibleBiblePaths = [
    join(executableDir, "../Resources/_up_/_up_/_up_/assets/bibles"),
    join(executableDir, "../../assets/bibles"),
    join(executableDir, "assets/bibles"),
  ];
  const possiblePublicPaths = [
    join(executableDir, "../Resources/_up_/_up_/_up_/apps/sidecar/public"),
    join(executableDir, "../public"),
    join(executableDir, "public"),
  ];

  biblesDir = possibleBiblePaths.find(p => existsSync(p)) || possibleBiblePaths[0];
  publicDir = possiblePublicPaths.find(p => existsSync(p)) || possiblePublicPaths[0];
}

console.log(`[sidecar] bibles: ${biblesDir}`);
console.log(`[sidecar] public: ${publicDir}`);
console.log(`[sidecar] media: ${mediaDir}`);

const { app, httpServer } = createApp({ db, biblesDir, mediaDir, publicDir });

// Mount Hono on the Node http server (same port for HTTP + WS)
httpServer.on("request", async (req, res) => {
  const url = `http://localhost:${SIDECAR_PORT}${req.url}`;
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    if (value) headers[key] = Array.isArray(value) ? value[0] : value;
  }

  const response = await app.fetch(new Request(url, {
    method: req.method,
    headers,
    body: req.method !== "GET" && req.method !== "HEAD" ? req as any : undefined,
  }));

  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body) {
    const reader = response.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
  }
  res.end();
});

httpServer.listen(SIDECAR_PORT, () => {
  console.log(`[castlight] sidecar running on http://localhost:${SIDECAR_PORT}`);
  publishService(SIDECAR_PORT);
});

process.on("SIGINT", () => {
  db.close();
  httpServer.close();
  process.exit(0);
});
