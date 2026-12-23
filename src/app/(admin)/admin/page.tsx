import { redirect } from "next/navigation";
import { can } from "@/lib/auth";
import { leadsEnabled } from "@/lib/leads";
import { Dashboard } from "@/components/admin/Dashboard";
import { Frame } from "@/components/admin/frame";
import { requireUser } from "@/components/admin/server";

export default async function Page() {
  const user = await requireUser();
  if (user.role === "editor" || (!leadsEnabled() && can(user.role, "content"))) redirect("/admin/content/");
  if (!leadsEnabled()) {
    return (
      <Frame>
        <p className="font-semibold">Lead capture is turned off because this website has no enquiry form.</p>
      </Frame>
    );
  }
  return <Frame need="leads"><Dashboard /></Frame>;
}
