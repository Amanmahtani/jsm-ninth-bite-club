import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMember } from "./member-context";
import { getPlatformUsers } from "@/lib/membership.functions";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminDashboard({ employeeName }: { employeeName: string | null }) {
  const { signOut } = useMember();
  const getUsers = useServerFn(getPlatformUsers);
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["admin", "platform-users"],
    queryFn: () => getUsers(),
  });
  return (
    <main className="page-content admin-page">
      <div className="title-row">
        <div>
          <div className="eyebrow">JSM Collective · Super admin</div>
          <h1 className="page-title">Platform users</h1>
        </div>
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut /> Sign out
        </Button>
      </div>
      {employeeName && (
        <p className="text-sm text-muted-foreground mb-5">Signed in as {employeeName}</p>
      )}
      <div className="flex items-center gap-3 mb-5">
        <ShieldCheck size={18} />
        <p className="text-sm text-muted-foreground">
          Every registered member and outlet account on the platform.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          <RefreshCw className={isFetching ? "animate-spin" : ""} /> Refresh
        </Button>
      </div>
      {error && (
        <p role="alert" className="auth-status mb-4">
          {error instanceof Error ? error.message : "Platform users could not load."}
        </p>
      )}
      {isLoading ? (
        <p className="text-muted-foreground">Loading platform users…</p>
      ) : data && data.length ? (
        <div className="admin-user-table">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Display name</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Last active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="break-all">{user.email ?? "—"}</TableCell>
                  <TableCell>{user.displayName ?? "—"}</TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                  <TableCell>{formatDate(user.lastSignInAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="empty-state">
          <Users size={45} />
          <h3>No platform users yet</h3>
        </div>
      )}
    </main>
  );
}
