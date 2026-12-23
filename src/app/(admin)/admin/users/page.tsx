import { Frame } from "@/components/admin/frame";
import { Users } from "@/components/admin/Admin";

export default function Page() {
  return (
    <Frame need="users">
      <Users />
    </Frame>
  );
}
