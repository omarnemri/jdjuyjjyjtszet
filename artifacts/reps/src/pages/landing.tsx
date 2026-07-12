import React from "react";
import { Link } from "wouter";
import { ShieldAlert, Terminal, Lock, ChevronRight, Activity } from "lucide-react";
import { useHealthCheck } from "@workspace/api-client-react";

export default function LandingPage() {
  const { data: health } = useHealthCheck();

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col relative overflow-hidden font-sans">
      {/* Background Effects */}
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      
      {/* Header */}
      <header className="flex items-center justify-between p-6 md:px-12 z-10 border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary flex items-center justify-center">
            <Terminal className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">REPs</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Sign In
          </Link>
          <Link href="/sign-up" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors uppercase tracking-wider flex items-center gap-1">
            Request Access <ChevronRight className="w-4 h-4" />
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary border border-border mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Restricted Environment</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 max-w-4xl tracking-tighter leading-tight">
          Recon &amp; Exploitation Platform
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
          A controlled, monitored training environment for authorized security education. 
          Advanced offensive tactics require discipline, oversight, and a platform that respects the stakes.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/sign-up" className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-semibold uppercase tracking-widest hover:bg-primary/90 transition-colors">
            Initiate Protocol
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl text-left w-full">
          <div className="p-6 border border-border bg-card/50 backdrop-blur-sm relative group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Terminal className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Live Emulation</h3>
            <p className="text-sm text-muted-foreground">Direct terminal access to segmented exploitation targets. Zero latency. Pure CLI.</p>
          </div>
          <div className="p-6 border border-border bg-card/50 backdrop-blur-sm relative group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <ShieldAlert className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Full Auditing</h3>
            <p className="text-sm text-muted-foreground">Every keystroke is logged. Forensic-level monitoring to ensure strict compliance.</p>
          </div>
          <div className="p-6 border border-border bg-card/50 backdrop-blur-sm relative group">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Lock className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Invite Gated</h3>
            <p className="text-sm text-muted-foreground">Access is restricted to vetted personnel only. All pending accounts undergo review.</p>
          </div>
        </div>
      </main>

      <footer className="flex items-center justify-between p-6 text-xs text-muted-foreground font-mono border-t border-border/50 bg-background z-10">
        <div>
          &copy; {new Date().getFullYear()} REPs. Authorized use only. Activity is monitored and logged.
        </div>
        <div className="flex items-center gap-2">
          {health?.status === "ok" ? (
            <><Activity className="w-3 h-3 text-green-500" /> SYSTEMS ONLINE</>
          ) : (
            <><Activity className="w-3 h-3 text-primary animate-pulse" /> CONNECTING...</>
          )}
        </div>
      </footer>
    </div>
  );
}
