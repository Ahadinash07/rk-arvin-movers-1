import { withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { dayKey, filterLeads, getLeads, purgeExpired, toCsv } from "@/lib/leads";

export const GET = withAuth("leads", async (req, user) => {
  const list = filterLeads(await purgeExpired(await getLeads()), Object.fromEntries(new URL(req.url).searchParams));
  await audit(user.id, "leads.export", `${list.length} record(s)`);
  return new Response(toCsv(list), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="leads-${dayKey(Date.now())}.csv"`,
      "cache-control": "no-store",
    },
  });
});
