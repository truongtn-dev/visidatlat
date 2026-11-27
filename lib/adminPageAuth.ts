import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  getConfiguredAdminKeys,
  verifyAdminSessionToken,
} from "@/lib/chatStatsAuth";

export function ensureAdminSessionOrRedirect() {
  const configuredAdminKeys = getConfiguredAdminKeys();
  const sessionToken = cookies().get(ADMIN_COOKIE_NAME)?.value || "";
  const isAuthorized =
    configuredAdminKeys.length > 0 && verifyAdminSessionToken(sessionToken);

  if (!isAuthorized) {
    redirect("/admin/login");
  }

  return true;
}
