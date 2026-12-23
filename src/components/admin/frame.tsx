import { can, type Permission } from "@/lib/auth";
import { leadsEnabled } from "@/lib/leads";
import { requireUser } from "./server";
import { Shell } from "./Shell";

const NAV: { href: string; label: string; needs: Permission }[] = [
  { href: "/admin/leads/", label: "Leads", needs: "leads" },
  { href: "/admin/content/", label: "Home sections", needs: "content" },
  { href: "/admin/pages/", label: "Pages", needs: "content" },
  { href: "/admin/media/", label: "Media", needs: "content" },
  { href: "/admin/settings/", label: "Settings", needs: "content" },
  { href: "/admin/history/", label: "History", needs: "content" },
  { href: "/admin/users/", label: "Users & backups", needs: "users" },
];

export async function Frame({ need, children }: { need?: Permission; children: React.ReactNode }) {
  const user = await requireUser(need);
  const showLeads = leadsEnabled() && can(user.role, "leads");
  const nav = [
    ...(showLeads ? [{ href: "/admin/", label: "Dashboard" }] : []),
    ...NAV.filter((n) => (n.needs !== "leads" || leadsEnabled()) && can(user.role, n.needs)),
  ];
  return <Shell user={{ name: user.name, role: user.role }} nav={nav}>{children}</Shell>;
}
