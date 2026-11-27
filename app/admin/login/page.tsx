import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/AdminLoginForm";
import {
  ADMIN_COOKIE_NAME,
  getConfiguredAdminKeys,
  verifyAdminSessionToken,
} from "@/lib/chatStatsAuth";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const configuredAdminKeys = getConfiguredAdminKeys();
  const sessionToken = cookies().get(ADMIN_COOKIE_NAME)?.value || "";
  const isAuthorized =
    configuredAdminKeys.length > 0 && verifyAdminSessionToken(sessionToken);

  if (isAuthorized) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_10%_10%,#dbeafe_0%,transparent_30%),radial-gradient(circle_at_85%_90%,#bfdbfe_0%,transparent_35%),linear-gradient(180deg,#f8fbff_0%,#eef5ff_100%)] px-4">
      <AdminLoginForm />
    </div>
  );
}
