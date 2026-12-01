import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ShieldCheck, LogOut, RefreshCw, ScanLine, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminDashboard } from "@/components/collective/admin-dashboard";
import { EmployeeScanner } from "@/components/collective/employee-scanner";
import { useMember } from "@/components/collective/member-context";
import { getStaffAccess } from "@/lib/membership.functions";
import { pageHead } from "@/lib/restaurants";

const accessOptions = queryOptions({
  queryKey: ["staff", "access"],
  queryFn: () => getStaffAccess(),
  staleTime: 0,
});
export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({
    ...pageHead(
      "Employee member scanner",
      "Verify JSM Collective membership at your assigned restaurant outlet.",
    ),
    meta: [
      ...pageHead(
        "Employee member scanner",
        "Verify JSM Collective membership at your assigned restaurant outlet.",
      ).meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(accessOptions),
  pendingComponent: () => (
    <main className="page-content">
      <p className="text-muted-foreground">Checking outlet access…</p>
    </main>
  ),
  component: StaffPage,
});

function StaffPage() {
  const { data, refetch, isFetching } = useSuspenseQuery(accessOptions);
  const { signOut } = useMember();
  const [view, setView] = useState<"dashboard" | "scanner">("dashboard");
  const canScan = data.isEmployee && data.outlets.length > 0;
  if (data.isSuperAdmin && canScan) {
    return (
      <>
        <div className="staff-view-toggle">
          <Button
            variant={view === "dashboard" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("dashboard")}
          >
            <Users /> Platform users
          </Button>
          <Button
            variant={view === "scanner" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("scanner")}
          >
            <ScanLine /> Member scanner
          </Button>
        </div>
        {view === "dashboard" ? (
          <AdminDashboard employeeName={data.employeeName} />
        ) : (
          <EmployeeScanner outlets={data.outlets} employeeName={data.employeeName} />
        )}
      </>
    );
  }
  if (data.isSuperAdmin) return <AdminDashboard employeeName={data.employeeName} />;
  if (canScan) return <EmployeeScanner outlets={data.outlets} employeeName={data.employeeName} />;
  return (
    <main className="page-content employee-login">
      <div className="eyebrow">JSM Collective · Outlet team</div>
      <h1 className="page-title">Outlet access pending</h1>
      <div className="empty-state">
        <ShieldCheck size={45} />
        <h3>No scanning access assigned</h3>
        <p>
          Your employee account must be assigned to an outlet by JSM before you can verify members.
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            <RefreshCw /> Check access again
          </Button>
          <Button variant="outline" onClick={signOut}>
            <LogOut /> Sign out
          </Button>
        </div>
      </div>
    </main>
  );
}
