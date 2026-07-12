import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useLogin, getGetMeQueryKey, ApiError } from "@workspace/api-client-react";
import { Terminal, ChevronRight, ShieldAlert } from "lucide-react";

export default function SignInPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const login = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    login.mutate(
      { data: { email, password } },
      {
        onSuccess: (user) => {
          queryClient.setQueryData(getGetMeQueryKey(), user);
          setLocation("/portal");
        },
        onError: (err) => {
          if (err instanceof ApiError && err.status === 403) {
            const status = (err.data as { status?: string } | null)?.status;
            if (status === "pending") {
              setLocation("/pending");
              return;
            }
            if (status === "rejected") {
              setError("Your access request was rejected by the Owner.");
              return;
            }
          }
          if (err instanceof ApiError && err.status === 401) {
            setError("Invalid email or password.");
            return;
          }
          setError("Something went wrong. Please try again.");
        },
      },
    );
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 relative overflow-hidden font-sans">
      <div className="absolute inset-0 scanlines opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="z-10 w-full max-w-[440px] bg-card border border-border shadow-2xl">
        <div className="p-8 flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary flex items-center justify-center">
              <Terminal className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">Sign In</h1>
              <p className="text-sm text-muted-foreground">Access your REPs account</p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/40 text-destructive-foreground text-sm p-3">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={login.isPending}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold uppercase tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-50 mt-2"
            >
              {login.isPending ? "Authenticating..." : "Sign In"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-muted-foreground text-center">
            Need access?{" "}
            <Link href="/sign-up" className="text-primary hover:text-primary/80 font-medium">
              Request an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
