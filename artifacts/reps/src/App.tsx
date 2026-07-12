import type { ReactNode } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";

import LandingPage from "./pages/landing";
import SignInPage from "./pages/sign-in";
import SignUpPage from "./pages/sign-up";
import PendingPage from "./pages/pending";
import PortalPage from "./pages/portal";
import AdminPage from "./pages/admin";
import NotFound from "./pages/not-found";
import { useCurrentUser } from "./hooks/use-current-user";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function AuthGate({ children }: { children: ReactNode }) {
  const { isLoading, isSignedOut } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-mono text-sm text-primary uppercase tracking-widest">
        <span className="animate-pulse">Authenticating Identity...</span>
      </div>
    );
  }

  if (isSignedOut) {
    return <Redirect to="/sign-in" />;
  }

  return <>{children}</>;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/sign-in" component={SignInPage} />
      <Route path="/sign-up" component={SignUpPage} />
      <Route path="/pending" component={PendingPage} />
      <Route path="/portal">
        <AuthGate>
          <PortalPage />
        </AuthGate>
      </Route>
      <Route path="/admin">
        <AuthGate>
          <AdminPage />
        </AuthGate>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <WouterRouter base={basePath}>
          <AppRoutes />
        </WouterRouter>
      </QueryClientProvider>
      <Toaster />
    </>
  );
}

export default App;
