import React, { useRef } from "react";
import { useLocation } from "wouter";
import { useAcceptContract, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, UserX, Clock, ChevronRight, Scale, LogOut } from "lucide-react";
import TerminalWorkspace from "@/components/terminal-workspace";
import { useCurrentUser } from "@/hooks/use-current-user";

function useSignOut() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const logout = useLogout();

  return () => {
    logout.mutate(undefined, {
      onSettled: () => {
        queryClient.clear();
        setLocation("/sign-in");
      },
    });
  };
}

function PendingScreen() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center relative overflow-hidden font-sans p-6 text-center">
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="w-16 h-16 bg-secondary flex items-center justify-center border border-border mb-6">
        <Clock className="w-8 h-8 text-muted-foreground animate-pulse" />
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-4 tracking-tight">Access Under Review</h1>
      <p className="text-muted-foreground max-w-md">
        Your request to access the platform is pending administrative approval. 
        You will be notified once a decision has been made.
      </p>
    </div>
  );
}

function RejectedScreen() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center relative overflow-hidden font-sans p-6 text-center">
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="w-16 h-16 bg-destructive/10 flex items-center justify-center border border-destructive mb-6">
        <UserX className="w-8 h-8 text-destructive" />
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-4 tracking-tight">Access Denied</h1>
      <p className="text-muted-foreground max-w-md">
        Your access request has been rejected by the administrator. 
        You are not authorized to view or interact with this environment.
      </p>
    </div>
  );
}

function ContractModal({ user }: { user: any }) {
  const queryClient = useQueryClient();
  const acceptContract = useAcceptContract();
  const isAcceptingRef = useRef(false);

  const handleAccept = () => {
    if (isAcceptingRef.current) return;
    isAcceptingRef.current = true;
    acceptContract.mutate(undefined, {
      onSuccess: (updatedUser) => {
        queryClient.setQueryData(getGetMeQueryKey(), updatedUser);
      },
      onSettled: () => {
        isAcceptingRef.current = false;
      }
    });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center relative overflow-hidden font-sans p-4 md:p-12">
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-3xl w-full bg-card border border-primary/30 shadow-2xl z-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
        
        <div className="p-8 md:p-12 text-center md:text-left flex flex-col items-center md:items-start">
          <div className="flex items-center justify-center md:justify-start gap-4 mb-8 text-primary">
            <Scale className="w-12 h-12" />
            <h1 className="text-3xl font-bold tracking-tight uppercase">Legal Agreement</h1>
          </div>
          
          <div className="bg-secondary/50 border border-border p-6 md:p-8 text-lg text-foreground leading-relaxed mb-10 font-mono">
            This platform is strictly for educational purposes. Any unauthorized scanning or attacking of external networks/devices is strictly prohibited. The user bears full civil and criminal liability, and the Owner reserves the right to take legal action and provide activity logs to law enforcement in case of misuse.
          </div>
          
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 border-t border-border pt-8 mt-auto">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              By proceeding, you agree to these terms.
            </div>
            <button
              onClick={handleAccept}
              disabled={acceptContract.isPending}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold uppercase tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {acceptContract.isPending ? "Recording..." : "I Agree and Accept Legal Liability"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PortalPage() {
  const { user, isLoading } = useCurrentUser();
  const signOut = useSignOut();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-mono text-sm text-primary uppercase tracking-widest">
        <span className="animate-pulse">Authenticating Identity...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-mono text-sm text-destructive uppercase tracking-widest">
        Verification Failed
      </div>
    );
  }

  if (user.status === "pending") {
    return <PendingScreen />;
  }

  if (user.status === "rejected") {
    return <RejectedScreen />;
  }

  if (user.status === "approved" && !user.contractAccepted) {
    return <ContractModal user={user} />;
  }

  return <TerminalWorkspace username={user.username} onSignOut={signOut} />;
}
