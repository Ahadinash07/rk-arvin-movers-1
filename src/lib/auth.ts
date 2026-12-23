import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { User, type Role } from "./schema";
import { readStore, updateStore } from "./store";

export const SESSION_COOKIE = "rk_session";
export const CSRF_COOKIE = "rk_csrf";
export const SESSION_HOURS = 8;

type Session = { token: string; userId: string; csrf: string; expires: number };
export type SessionUser = { id: string; email: string; name: string; role: Role; csrf: string };

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

// Algorithm 2 = Argon2id (the library's const enum cannot be imported under isolatedModules).
export const hashPassword = (pw: string) => hash(pw, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });

const ENV_ADMIN_ID = "env-admin";

/** The main admin account comes from ADMIN_EMAIL and ADMIN_PASSWORD in .env and is never written to disk. */
function envAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 12) return null;
  return {
    id: ENV_ADMIN_ID,
    email,
    password,
    name: process.env.ADMIN_NAME?.trim() || "Admin",
    role: "admin" as Role,
    // Stored with each session, so changing the email or password in .env signs old sessions out.
    key: `${ENV_ADMIN_ID}:${sha(`${email}\n${password}`).slice(0, 24)}`,
  };
}

export async function createUser(input: { email: string; name: string; role: Role; password: string }) {
  if (input.password.length < 12) throw new Error("Use a password of at least 12 characters.");
  const user = User.parse({
    id: `u-${randomBytes(6).toString("hex")}`,
    email: input.email.trim().toLowerCase(),
    name: input.name.trim(),
    role: input.role,
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
  });
  if (user.email === envAdmin()?.email) throw new Error("This email is the main admin set in .env.");
  await updateStore<User[]>("users", [], (list) => {
    if (list.some((u) => u.email === user.email)) throw new Error("A user with this email already exists.");
    return [...list, user];
  });
  return user;
}

export const getUsers = () => readStore<User[]>("users", []);

let dummy: Promise<string> | undefined;

export async function login(email: string, password: string) {
  const address = email.trim().toLowerCase();
  const main = envAdmin();
  let user: { id: string; role: Role; key: string } | null = null;
  if (main && address === main.email) {
    if (safeEqual(sha(password), sha(main.password))) user = main;
  } else {
    const stored = (await getUsers()).find((u) => u.email === address);
    // Verify against a dummy hash for unknown emails so timing does not reveal which exist.
    const ok = await verify(stored?.passwordHash ?? (await (dummy ??= hashPassword(randomBytes(16).toString("hex")))), password);
    if (stored && ok) user = { id: stored.id, role: stored.role, key: stored.id };
  }
  if (!user) return null;
  const token = randomBytes(32).toString("base64url");
  const csrf = randomBytes(24).toString("base64url");
  const userId = user.key;
  await updateStore<Session[]>("sessions", [], (list) => [
    ...list.filter((s) => s.expires > Date.now()),
    { token: sha(token), userId, csrf, expires: Date.now() + SESSION_HOURS * 3600_000 },
  ]);
  return { token, csrf, user };
}

export async function sessionFromToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const hashed = sha(token);
  const s = (await readStore<Session[]>("sessions", [])).find((x) => x.token === hashed);
  if (!s || s.expires < Date.now()) return null;
  const main = envAdmin();
  const u = main && s.userId === main.key ? main : (await getUsers()).find((x) => x.id === s.userId && x.email !== main?.email);
  return u ? { id: u.id, email: u.email, name: u.name, role: u.role, csrf: s.csrf } : null;
}

export async function endSession(token: string) {
  const hashed = sha(token);
  await updateStore<Session[]>("sessions", [], (list) => list.filter((s) => s.token !== hashed));
}

export async function endUserSessions(userId: string) {
  await updateStore<Session[]>("sessions", [], (list) => list.filter((s) => s.userId !== userId));
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const PERMISSIONS = {
  content: ["admin", "editor"],
  leads: ["admin", "sales"],
  users: ["admin"],
} as const satisfies Record<string, readonly Role[]>;
export type Permission = keyof typeof PERMISSIONS;
export const can = (role: Role, p: Permission) => (PERMISSIONS[p] as readonly Role[]).includes(role);
