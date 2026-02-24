import { notFound } from "next/navigation";
import { requireAdminUser } from "@/lib/request-auth";
import { authService } from "@/services/auth.service";
import { SettingsView } from "@/components/admin/settings-view";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  let user: Awaited<ReturnType<typeof authService.getUserById>>;

  try {
    const authUser = await requireAdminUser();
    user = await authService.getUserById(authUser.sub);
  } catch {
    notFound();
  }

  return (
    <SettingsView
      initialUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
    />
  );
}
