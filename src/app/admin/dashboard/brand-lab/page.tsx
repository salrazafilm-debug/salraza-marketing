import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";
import { BrandLabAdmin } from "@/components/brand-lab/BrandLabAdmin";

export const metadata = { title: { absolute: "Brand Lab Studio | SALRAZA" }, robots: { index: false, follow: false } };

export default async function BrandLabAdminPage() {
  const cookieStore = await cookies();
  if (!verifyAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value)) redirect("/admin");
  return <BrandLabAdmin />;
}
