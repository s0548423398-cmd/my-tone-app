import { Switch, Route, useLocation, Link } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import Home from "@/pages/home";
import Greetings from "@/pages/greetings";
import Expert from "@/pages/expert";
import Reminders from "@/pages/reminders";
import Archive from "@/pages/archive";
import Vault from "@/pages/vault";
import NotFound from "@/pages/not-found";
import { PenTool, Gift, Briefcase, CalendarHeart, Archive as ArchiveIcon, Shield } from "lucide-react";
import logoImg from "@assets/צילום_מסך_2026-02-17_174533_1771343146797.png";

function NavLink({ href, label, icon: Icon, isActive }: { href: string; label: string; icon: typeof PenTool; isActive: boolean }) {
  return (
    <Link href={href}>
      <span
        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-md transition-all cursor-pointer ${
          isActive
            ? "bg-white/20 text-white"
            : "text-white/70"
        }`}
        data-testid={`nav-link-${href.replace("/", "") || "home"}`}
      >
        <Icon className="h-4 w-4" />
        {label}
      </span>
    </Link>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900" dir="rtl">
      <header
        className="sticky top-0 z-50 shadow-lg relative"
        style={{
          backgroundImage: `url(${logoImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#1e293b]/75" />
        <div className="relative mx-auto max-w-5xl px-5">
          <div className="flex items-center justify-center gap-4 py-4">
            <Link href="/">
              <h1
                className="text-2xl font-extrabold text-white drop-shadow-lg cursor-pointer"
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}
                data-testid="text-app-title"
              >
                במילים אחרות
              </h1>
            </Link>
            <div className="absolute left-5 [&_button]:text-white [&_button]:hover:bg-white/10">
              <ThemeToggle />
            </div>
          </div>
          <nav className="flex items-center justify-center gap-2 pb-3 flex-wrap" data-testid="nav-main">
            <NavLink href="/" label="שכתוב" icon={PenTool} isActive={location === "/"} />
            <NavLink href="/greetings" label="ברכות" icon={Gift} isActive={location === "/greetings"} />
            <NavLink href="/expert" label="מומחה" icon={Briefcase} isActive={location === "/expert"} />
            <NavLink href="/reminders" label="תזכורות" icon={CalendarHeart} isActive={location === "/reminders"} />
            <NavLink href="/vault" label="התיבה שלי" icon={Shield} isActive={location === "/vault"} />
            <NavLink href="/archive" label="ארכיון" icon={ArchiveIcon} isActive={location === "/archive"} />
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/greetings" component={Greetings} />
      <Route path="/expert" component={Expert} />
      <Route path="/reminders" component={Reminders} />
      <Route path="/vault" component={Vault} />
      <Route path="/archive" component={Archive} />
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
