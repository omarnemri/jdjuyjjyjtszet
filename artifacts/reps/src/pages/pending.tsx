import React from "react";
import { Link } from "wouter";
import { Clock, ArrowLeft } from "lucide-react";

export default function PendingPage() {
  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center relative overflow-hidden font-sans p-6 text-center">
      <div className="absolute inset-0 scanlines opacity-10 pointer-events-none" />
      <div className="w-16 h-16 bg-secondary flex items-center justify-center border border-border mb-6">
        <Clock className="w-8 h-8 text-muted-foreground animate-pulse" />
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-4 tracking-tight">
        Your account is pending Owner approval.
      </h1>
      <p className="text-muted-foreground max-w-md mb-8">
        No further action is needed. Once the Owner approves your account from the admin
        dashboard, you can log in with the credentials you just created.
      </p>
      <Link
        href="/sign-in"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Sign In
      </Link>
    </div>
  );
}
