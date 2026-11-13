import DashboardShell from "@/components/Dashboard-admin/DashboardSidebar";
import ManagerAuthGuard from "@/components/Dashboard-admin/ManagerAuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ManagerAuthGuard>
      <DashboardShell role="manager">{children}</DashboardShell>
    </ManagerAuthGuard>
  );
}
