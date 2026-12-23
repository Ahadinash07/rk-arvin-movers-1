/** The only module that touches the JSON files. Swap this out to move to a database. */
import { randomBytes } from "node:crypto";
import { copyFile, mkdir, open, readdir, readFile, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";

export const dataDir = () => path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "data");
export const uploadsDir = () => path.join(dataDir(), "uploads");
const backupsDir = (name: string) => path.join(dataDir(), "backups", name);

export const STORES = ["settings", "sections", "pages", "versions", "media", "leads", "users", "sessions", "audit"] as const;
export type StoreName = (typeof STORES)[number];
const KEEP_BACKUPS = 30;

const g = globalThis as unknown as { __locks?: Map<string, Promise<unknown>> };
const locks = (g.__locks ??= new Map());

/** Serialises every read-modify-write for a key within this (single) process. */
export function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  locks.set(key, next.catch(() => {}));
  return next;
}

const fileFor = (name: StoreName) => path.join(dataDir(), `${name}.json`);

export async function readStore<T>(name: StoreName, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(fileFor(name), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw new Error(`Data file ${name}.json is unreadable. Restore it from a backup.`);
  }
}

export async function writeStore(name: StoreName, value: unknown, backup = true): Promise<void> {
  await mkdir(dataDir(), { recursive: true });
  const file = fileFor(name);
  if (backup && name !== "sessions") await backupStore(name);
  const tmp = `${file}.${randomBytes(6).toString("hex")}.tmp`;
  const fh = await open(tmp, "w", 0o600);
  try {
    await fh.writeFile(JSON.stringify(value, null, 1));
    await fh.sync();
  } finally {
    await fh.close();
  }
  await rename(tmp, file);
}

export function updateStore<T>(name: StoreName, fallback: T, fn: (current: T) => T | Promise<T>): Promise<T> {
  return withLock(name, async () => {
    const next = await fn(await readStore(name, fallback));
    await writeStore(name, next);
    return next;
  });
}

async function backupStore(name: StoreName) {
  const file = fileFor(name);
  try {
    await stat(file);
  } catch {
    return;
  }
  const dir = backupsDir(name);
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await copyFile(file, path.join(dir, `${stamp}-${randomBytes(2).toString("hex")}.json`));
  const all = (await readdir(dir)).sort();
  await Promise.all(all.slice(0, Math.max(0, all.length - KEEP_BACKUPS)).map((f) => unlink(path.join(dir, f))));
}

export async function listBackups(name: StoreName): Promise<string[]> {
  try {
    return (await readdir(backupsDir(name))).filter((f) => f.endsWith(".json")).sort().reverse();
  } catch {
    return [];
  }
}

export function restoreBackup(name: StoreName, file: string): Promise<void> {
  return withLock(name, async () => {
    if (!(await listBackups(name)).includes(file)) throw new Error("Backup not found.");
    const data = JSON.parse(await readFile(path.join(backupsDir(name), file), "utf8"));
    await writeStore(name, data);
  });
}

/** Lead deletion must also reach the backups, otherwise "delete my data" is not true. */
export async function purgeBackups(name: StoreName) {
  const dir = backupsDir(name);
  await Promise.all((await listBackups(name)).map((f) => unlink(path.join(dir, f))));
}
