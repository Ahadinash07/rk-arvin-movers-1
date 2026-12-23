"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "./client";

export function Shell({ user, nav, children }: { user: { name: string; role: string }; nav: { href: string; label: string }[]; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const signOut = async () => {
    await api("/api/auth/logout/", { method: "POST" }).catch(() => {});
    router.push("/admin/login/");
    router.refresh();
  };
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-deep text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center gap-3 p-3">
          <img src="/brand/icon.svg" alt="" width={40} height={40} />
          <p className="mr-auto font-display text-sm font-bold leading-tight">RK ARVIN<br /><span className="font-normal text-white/70">Admin</span></p>
          <button type="button" onClick={signOut} className="min-h-11 px-2 text-sm underline lg:hidden">Sign out</button>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto">
          <ul className="flex lg:block">
            {nav.map((n) => {
              const active = n.href === "/admin/" ? path === n.href : path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center whitespace-nowrap border-b-4 px-4 lg:border-b-0 lg:border-l-4 ${active ? "border-orange bg-white/10 font-bold" : "border-transparent hover:bg-white/5"}`}>{n.label}</Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto hidden p-4 text-sm lg:block">
          <p>{user.name} · {user.role}</p>
          <a href="/" target="_blank" className="flex min-h-11 items-center underline">View website</a>
          <button type="button" onClick={signOut} className="min-h-11 underline">Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
