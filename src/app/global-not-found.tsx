import type { Metadata } from "next";
import { headers } from "next/headers";
import { Document } from "@/components/site/Document";
import { NotFoundBody } from "@/components/site/NotFoundBody";
import "./globals.css";

export const metadata: Metadata = { title: "404 | RK ARVIN MOVERS", robots: { index: false } };

export default async function GlobalNotFound() {
  const lang = (await headers()).get("x-pathname")?.startsWith("/ms") ? "ms" : "en";
  return (
    <Document lang={lang}>
      <NotFoundBody lang={lang} />
    </Document>
  );
}
