import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import Home from "@/pages/home";
import Reminders from "@/pages/reminders";
import NotFound from "@/pages/not-found";
import logoImg from "@assets/צילום_מסך_2026-02-17_174533_1771343146797.png";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 overflow-hidden" dir="rtl">
      <header
        className="shrink-0 shadow-lg relative z-50"
        style={{
          backgroundImage: `url(${logoImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#1e293b]/75" />
        <div className="relative mx-auto max-w-5xl px-5">
          <div className="flex items-center justify-center py-3">
            <h1
              className="text-xl font-extrabold text-white drop-shadow-lg"
              style={{ textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
              data-testid="text-app-title"
            >
              במילים אחרות
            </h1>
            <div className="absolute left-5 [&_button]:text-white [&_button]:hover:bg-white/10">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/reminders" component={Reminders} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Layout>
            <Router />
          </Layout>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
