import type { Metadata } from "next";
import { fontVars } from "../fonts";
import "../globals.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | RK ARVIN MOVERS", robots: { index: false, follow: false }, icons: { icon: "/brand/icon.svg" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
