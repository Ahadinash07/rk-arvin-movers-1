import { access, constants } from "node:fs/promises";
import { NextResponse } from "next/server";
import { dataDir } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  let writable = false;
  try {
    await access(dataDir(), constants.W_OK);
    writable = true;
  } catch {
    writable = false;
  }
  return NextResponse.json({ ok: true, storage: writable ? "writable" : "unseeded-or-readonly" }, { headers: { "cache-control": "no-store" } });
}
