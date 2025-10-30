import { Switch, Route, Redirect } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import ConfigBanner from "@/components/ConfigBanner";
import { printConfig } from "@/lib/config";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

// Pages
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
import Onboarding from "@/pages/Onboarding";
import Home from "@/pages/Home";
import LogSymptom from "@/pages/LogSymptom";
import History from "@/pages/History";
import Alerts from "@/pages/Alerts";
import Map from "@/pages/Map";
import Settings from "@/pages/Settings";
import Learn from "@/pages/Learn";
import NotFound from "@/pages/not-found";

// Auth gate component
function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/signin" />;
  }

  return <Component />;
}

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/signin">
        {user ? <Redirect to="/" /> : <SignIn />}
      </Route>
      <Route path="/signup">
        {user ? <Redirect to="/" /> : <SignUp />}
      </Route>

      {/* Protected routes */}
      <Route path="/onboarding">
        <ProtectedRoute component={Onboarding} />
      </Route>
      <Route path="/">
        <ProtectedRoute component={Home} />
      </Route>
      <Route path="/log">
        <ProtectedRoute component={LogSymptom} />
      </Route>
      <Route path="/history">
        <ProtectedRoute component={History} />
      </Route>
      <Route path="/alerts">
        <ProtectedRoute component={Alerts} />
      </Route>
      <Route path="/map">
        <ProtectedRoute component={Map} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route path="/learn">
        <ProtectedRoute component={Learn} />
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const { toast } = useToast();

  // Print configuration and register service worker update listener
  useEffect(() => {
    printConfig();

    // Listen for service worker updates
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SW_UPDATED') {
          toast({
            title: "Update available",
            description: "A new version is available. Reload to update.",
            action: (
              <button
                onClick={() => window.location.reload()}
                className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover-elevate"
                data-testid="button-reload-update"
              >
                Reload
              </button>
            ),
            duration: 10000,
          });
        }
      });
    }
  }, [toast]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <ConfigBanner />
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
