/** Copies the whole data folder (JSON + uploads) to backups-full/<timestamp>. */
import "./env";
import { cp } from "node:fs/promises";
import path from "node:path";
import { dataDir } from "../src/lib/store";

const out = path.resolve(process.argv[2] || "backups-full", new Date().toISOString().replace(/[:.]/g, "-"));
await cp(dataDir(), out, { recursive: true, filter: (s) => !s.endsWith(".tmp") && !s.endsWith("sessions.json") });
console.log(`Backup written to ${out}`);
