import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { can, sessionFromToken, SESSION_COOKIE, type Permission } from "@/lib/auth";

export async function currentUser() {
  return sessionFromToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Server-side guard used by every admin page. */
export async function requireUser(permission?: Permission) {
  const user = await currentUser();
  if (!user) redirect("/admin/login/");
  if (permission && !can(user.role, permission)) redirect("/admin/");
  return user;
}
