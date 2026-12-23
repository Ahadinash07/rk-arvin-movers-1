import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/Admin";
import { currentUser } from "@/components/admin/server";

export default async function Page() {
  if (await currentUser()) redirect("/admin/");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-deep p-4">
      <LoginForm />
    </main>
  );
}
