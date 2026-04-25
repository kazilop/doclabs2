import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { WorkspaceShell } from "@/components/app/workspace-shell";
import { userRoleLabel } from "@/lib/labels";
import { isSuperAdminWithoutCompany } from "@/lib/access";
import { resolveCabinetVariant } from "@/lib/cabinet-theme";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }
  const u = session.user;
  const isPlatformSuper = isSuperAdminWithoutCompany(u);
  const cabinetVariant = resolveCabinetVariant(u.role, isPlatformSuper);

  return (
    <WorkspaceShell
      userName={u.name ?? u.email ?? "Пользователь"}
      userEmail={u.email ?? ""}
      roleLabel={userRoleLabel[u.role]}
      showAdmin={u.role === "SUPER_ADMIN"}
      role={u.role}
      cabinetVariant={cabinetVariant}
    >
      {children}
    </WorkspaceShell>
  );
}
