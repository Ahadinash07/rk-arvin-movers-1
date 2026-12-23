import { Frame } from "@/components/admin/frame";
import { LeadDetail } from "@/components/admin/Leads";
import { requireLeadsFeature } from "@/components/admin/server";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const active = await requireLeadsFeature();
  return (
    <Frame need="leads">
      {active ? <LeadDetail id={(await params).id} /> : <p className="font-semibold">Lead capture is turned off because this website has no enquiry form.</p>}
    </Frame>
  );
}
