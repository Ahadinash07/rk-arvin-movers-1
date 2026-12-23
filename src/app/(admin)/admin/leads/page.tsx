import { Frame } from "@/components/admin/frame";
import { LeadTable } from "@/components/admin/Leads";
import { requireLeadsFeature } from "@/components/admin/server";

export default async function Page() {
  const active = await requireLeadsFeature();
  return (
    <Frame need="leads">
      {active ? <LeadTable /> : <p className="font-semibold">Lead capture is turned off because this website has no enquiry form.</p>}
    </Frame>
  );
}
