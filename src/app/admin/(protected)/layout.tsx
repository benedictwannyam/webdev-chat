import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/adminGuard";
import AdminTopBar from "../ui/AdminTopBar";
import AdminSidebar from "../ui/AdminSidebar";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  if (!admin.ok) redirect(admin.redirectTo);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AdminTopBar />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 md:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
