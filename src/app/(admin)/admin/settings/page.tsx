import { leadsEnabled } from "@/lib/leads";
import { Frame } from "@/components/admin/frame";
import { ContentStudio } from "@/components/admin/ContentStudio";

export default function Page() {
  return (
    <Frame need="content">
      <ContentStudio mode="settings" leadsEnabled={leadsEnabled()} />
    </Frame>
  );
}
