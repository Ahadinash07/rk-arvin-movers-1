import { Frame } from "@/components/admin/frame";
import { LeadDetail } from "@/components/admin/Leads";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Frame need="leads">
      <LeadDetail id={(await params).id} />
    </Frame>
  );
}
