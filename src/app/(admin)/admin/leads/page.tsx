import { Frame } from "@/components/admin/frame";
import { LeadTable } from "@/components/admin/Leads";

export default function Page() {
  return (
    <Frame need="leads">
      <LeadTable />
    </Frame>
  );
}
