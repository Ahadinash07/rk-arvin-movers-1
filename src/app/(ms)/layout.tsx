import type { Viewport } from "next";
import { Document } from "@/components/site/Document";
import "../globals.css";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#0d1f3c" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document lang="ms">{children}</Document>;
}
