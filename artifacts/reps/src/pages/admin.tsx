import React, { useState, useEffect } from "react";
import { 
  useGetAdminStats, 
  useListUsers, 
  useListAllLogs, 
  useApproveUser, 
  useRejectUser,
  useLogout,
  getListUsersQueryKey,
  getListAllLogsQueryKey
} from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  ShieldCheck, Users, Activity, Terminal, Shield, 
  Search, CheckCircle, XCircle, SearchIcon, LogOut
} from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function AdminPage() {
  const { user, isLoading: userLoading } = useCurrentUser();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"users" | "logs">("users");
  const queryClientForAuth = useQueryClient();
  const logout = useLogout();

  const handleSignOut = () => {
    logout.mutate(undefined, {
      onSettled: () => {
        queryClientForAuth.clear();
        setLocation("/sign-in");
      },
    });
  };

  useEffect(() => {
    if (!userLoading && user && user.role !== "admin") {
      setLocation("/portal");
    }
  }, [user, userLoading, setLocation]);

  if (userLoading || !user || user.role !== "admin") {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-mono text-sm text-primary uppercase tracking-widest">
        <span className="animate-pulse">Verifying clearance...</span>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col font-sans">
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur flex items-center px-6 sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg tracking-tight text-foreground uppercase">Overwatch Admin</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
            Op: <span className="text-foreground">{user.username}</span>
          </span>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="flex items-center gap-2 px-3 py-1.5 bg-secondary text-xs font-mono uppercase tracking-widest text-muted-foreground border border-border hover:text-destructive hover:border-destructive/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-8">
        <AdminStatsStrip />

        <div className="flex gap-4 border-b border-border">
          <button 
            onClick={() => setActiveTab("users")}
            className={`px-4 py-3 font-semibold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === "users" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            User Operations
          </button>
          <button 
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-3 font-semibold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === "logs" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            Forensic Telemetry
          </button>
        </div>

        {activeTab === "users" ? <UserManagement /> : <ForensicLogs />}
      </main>
    </div>
  );
}

function AdminStatsStrip() {
  const { data: stats } = useGetAdminStats();

  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="p-4 border border-border bg-card relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Users className="w-16 h-16 text-foreground" />
        </div>
        <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider font-mono">Total Operatives</div>
        <div className="text-3xl font-bold text-foreground">{stats.totalUsers}</div>
      </div>
      <div className="p-4 border border-primary/30 bg-primary/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Shield className="w-16 h-16 text-primary" />
        </div>
        <div className="text-sm font-medium text-primary mb-1 uppercase tracking-wider font-mono">Pending Clearance</div>
        <div className="text-3xl font-bold text-primary">{stats.pendingUsers}</div>
      </div>
      <div className="p-4 border border-border bg-card relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Activity className="w-16 h-16 text-foreground" />
        </div>
        <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider font-mono">Total Execution</div>
        <div className="text-3xl font-bold text-foreground">{stats.totalCommands}</div>
      </div>
      <div className="p-4 border border-border bg-card relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Terminal className="w-16 h-16 text-foreground" />
        </div>
        <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider font-mono">Executions Today</div>
        <div className="text-3xl font-bold text-foreground">{stats.commandsToday}</div>
      </div>
    </div>
  );
}

function UserManagement() {
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  
  const { data: users, isLoading } = useListUsers(
    statusFilter === "all" ? {} : { status: statusFilter }
  );

  const queryClient = useQueryClient();
  const approveUser = useApproveUser();
  const rejectUser = useRejectUser();

  const handleApprove = (id: number) => {
    approveUser.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      }
    });
  };

  const handleReject = (id: number) => {
    rejectUser.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4 border border-border bg-card p-2">
        <span className="text-sm font-mono text-muted-foreground uppercase tracking-widest pl-2">Filter Status:</span>
        <select 
          className="bg-input text-foreground border border-border px-3 py-1.5 text-sm uppercase tracking-wider font-mono"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="border border-border bg-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              <th className="p-4 font-medium">Operative</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Agreement</th>
              <th className="p-4 font-medium">Registered</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground font-mono">Fetching databanks...</td></tr>
            ) : users && users.length > 0 ? (
              users.map(u => (
                <tr key={u.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="p-4 font-medium text-foreground">{u.username} <span className="text-xs text-muted-foreground ml-2">[{u.role}]</span></td>
                  <td className="p-4 text-muted-foreground">{u.email}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono uppercase tracking-wider border
                      ${u.status === 'pending' ? 'bg-primary/10 text-primary border-primary/30' : ''}
                      ${u.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/30' : ''}
                      ${u.status === 'rejected' ? 'bg-destructive/10 text-destructive border-destructive/30' : ''}
                    `}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground font-mono text-xs">
                    {u.contractAccepted ? 'Accepted' : 'Pending'}
                  </td>
                  <td className="p-4 text-muted-foreground font-mono text-xs">
                    {format(new Date(u.createdAt), "yyyy-MM-dd HH:mm")}
                  </td>
                  <td className="p-4 text-right">
                    {u.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleApprove(u.id)}
                          disabled={approveUser.isPending}
                          className="p-1.5 bg-secondary text-green-500 hover:bg-green-500/10 border border-transparent hover:border-green-500/30 transition-all"
                          title="Approve Clearance"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleReject(u.id)}
                          disabled={rejectUser.isPending}
                          className="p-1.5 bg-secondary text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/30 transition-all"
                          title="Reject Clearance"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground font-mono">No records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ForensicLogs() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(t);
  }, [search]);

  const { data: logs, isLoading } = useListAllLogs(
    debouncedSearch ? { search: debouncedSearch } : {}
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4 border border-border bg-card p-2">
        <SearchIcon className="w-5 h-5 text-muted-foreground ml-2" />
        <input 
          type="text" 
          placeholder="Search commands, output, usernames..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none outline-none flex-1 text-sm font-mono text-foreground placeholder:text-muted-foreground h-8"
        />
      </div>

      <div className="border border-border bg-card overflow-hidden flex flex-col h-[600px]">
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="sticky top-0 bg-card border-b border-border z-10 shadow-sm">
              <tr className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                <th className="p-4 font-medium w-48">Timestamp</th>
                <th className="p-4 font-medium w-40">Operative</th>
                <th className="p-4 font-medium w-40">IP Address</th>
                <th className="p-4 font-medium max-w-md">Command</th>
                <th className="p-4 font-medium max-w-sm truncate">Output Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground font-mono">Retrieving telemetry...</td></tr>
              ) : logs && logs.length > 0 ? (
                logs.map(log => (
                  <tr key={log.id} className="hover:bg-secondary/30 transition-colors group">
                    <td className="p-4 text-muted-foreground font-mono text-xs">
                      {format(new Date(log.createdAt), "yyyy-MM-dd HH:mm:ss.SSS")}
                    </td>
                    <td className="p-4 font-medium text-foreground">{log.username}</td>
                    <td className="p-4 text-muted-foreground font-mono text-xs">{log.ipAddress}</td>
                    <td className="p-4">
                      <div className="font-mono text-primary bg-primary/5 px-2 py-1 border-l-2 border-primary inline-block">
                        $ {log.command}
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground font-mono text-xs max-w-sm truncate">
                      {log.output.replace(/\n/g, '\\n')}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground font-mono">No telemetry records match parameters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
