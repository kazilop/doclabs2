import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { workspaceSignOut } from "@/app/(workspace)/actions";
import { ArrowLeft, Shield } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  if (session.user.role !== "SUPER_ADMIN") {
    redirect("/forbidden");
  }

  return (
    <div className="soft-grid-bg min-h-screen bg-slate-100">
      <header className="border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-xl">
        <div className="page-shell flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="inline-flex items-center gap-2 font-semibold text-violet-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <Shield className="h-4 w-4" />
              </span>
              Администрирование
            </Link>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard">В приложение</Link>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-3.5 w-3.5" />
                Кабинет
              </Link>
            </Button>
            <form action={workspaceSignOut}>
              <Button type="submit" variant="secondary" size="sm">
                Выйти
              </Button>
            </form>
          </div>
        </div>
      </header>
      <div className="page-shell p-4 md:p-6 xl:p-8">{children}</div>
    </div>
  );
}
