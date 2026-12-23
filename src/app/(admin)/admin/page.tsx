import { redirect } from "next/navigation";
import { Dashboard } from "@/components/admin/Dashboard";
import { Frame } from "@/components/admin/frame";
import { requireUser } from "@/components/admin/server";

export default async function Page() {
  const user = await requireUser();
  if (user.role === "editor") redirect("/admin/content/");
  return <Frame need="leads"><Dashboard /></Frame>;
}
