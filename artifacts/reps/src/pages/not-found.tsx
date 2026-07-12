import React from "react";
import { Link } from "wouter";
import { Terminal } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center relative overflow-hidden font-mono p-6 text-center">
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="w-24 h-24 mb-8 flex items-center justify-center border-2 border-primary bg-primary/10">
        <Terminal className="w-12 h-12 text-primary" />
      </div>
      <h1 className="text-6xl font-bold text-foreground mb-4 tracking-tighter">404</h1>
      <div className="text-xl text-primary bg-primary/10 px-4 py-2 border-l-4 border-primary mb-8 uppercase tracking-widest">
        Endpoint Not Found
      </div>
      <p className="text-muted-foreground mb-12 max-w-md">
        The requested resource is off-grid or has been scrubbed. Return to a known safe zone.
      </p>
      <Link href="/" className="px-8 py-3 bg-secondary text-foreground hover:bg-secondary/80 border border-border uppercase tracking-widest font-semibold transition-colors">
        Abort
      </Link>
    </div>
  );
}
