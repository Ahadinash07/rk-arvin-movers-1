import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { can, sessionFromToken, SESSION_COOKIE, type Permission } from "@/lib/auth";
import { leadsEnabled } from "@/lib/leads";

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

/** Keeps direct hits to /admin/ or /admin/leads/ out of dead UI when no lead form is active. */
export async function requireLeadsFeature() {
  const user = await requireUser("leads");
  if (!leadsEnabled()) {
    if (can(user.role, "content")) redirect("/admin/content/");
    return false;
  }
  return true;
}
