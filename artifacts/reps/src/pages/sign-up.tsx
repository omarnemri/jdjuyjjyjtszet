import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegister, ApiError } from "@workspace/api-client-react";
import { Terminal, ChevronRight, ShieldAlert } from "lucide-react";

export default function SignUpPage() {
  const [, setLocation] = useLocation();
  const register = useRegister();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    register.mutate(
      { data: { username, email, password } },
      {
        onSuccess: (user) => {
          if (user.status === "approved") {
            setLocation("/sign-in");
            return;
          }
          setLocation("/pending");
        },
        onError: (err) => {
          if (err instanceof ApiError && (err.status === 409 || err.status === 400)) {
            setError(err.message.split(": ").slice(1).join(": ") || err.message);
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
              <h1 className="text-xl font-bold text-foreground tracking-tight">Request Access</h1>
              <p className="text-sm text-muted-foreground">Your account requires Owner approval</p>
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
              <label htmlFor="username" className="text-sm font-medium text-foreground">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                minLength={3}
                maxLength={32}
                pattern="[a-zA-Z0-9_.-]+"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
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
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border border-border text-foreground px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
              <span className="text-xs text-muted-foreground">Minimum 8 characters.</span>
            </div>
            <button
              type="submit"
              disabled={register.isPending}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold uppercase tracking-widest hover:bg-primary/90 transition-colors disabled:opacity-50 mt-2"
            >
              {register.isPending ? "Submitting..." : "Initiate Protocol"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-primary hover:text-primary/80 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
