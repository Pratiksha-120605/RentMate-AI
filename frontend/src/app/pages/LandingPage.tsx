import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Search,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useAuth, homePathForRole } from "@/app/context/AuthContext";

export function LandingPage() {
  const { user } = useAuth();
  const dashboardHref = user ? homePathForRole(user.role) : "/register";

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight">RentMate AI</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#roles" className="hover:text-foreground">For owners</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Button asChild>
                <Link to={dashboardHref}>Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/register">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50 via-white to-white" />
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <Badge variant="secondary" className="mb-4 gap-1">
            <Sparkles className="h-3 w-3 text-primary" /> AI-powered matching
          </Badge>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Rent smarter with a{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              flatmate finder that gets you
            </span>
            .
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            RentMate AI scores every listing against your budget, location and lifestyle so
            you spend minutes — not weekends — finding the right place.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link to={dashboardHref}>
                {user ? "Open dashboard" : "Find a room"} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/register">List your room</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Demo: sign in with tenant@demo.com or owner@demo.com
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: "AI compatibility score",
              body: "Every listing gets a 0–100 score based on your budget, location and room preferences with a plain-English explanation.",
            },
            {
              icon: Search,
              title: "Serious filters",
              body: "Filter by rent range, furnishing, room type, and move-in date — no clutter, no dark patterns.",
            },
            {
              icon: MessageCircle,
              title: "Chat that just works",
              body: "Owners and tenants message directly in-app. No number sharing, no spam.",
            },
            {
              icon: ShieldCheck,
              title: "Verified owners",
              body: "Admin-reviewed listings so you're always talking to real landlords.",
            },
            {
              icon: Search,
              title: "Save your search",
              body: "Get pinged when a listing matches your profile with 80%+ compatibility.",
            },
            {
              icon: Sparkles,
              title: "Built for cities",
              body: "Tuned for Pune, Mumbai and Bengaluru — with more coming soon.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="how" className="border-t bg-muted/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              ["1", "Tell us about you", "Set your budget, city and move-in date. Takes a minute."],
              ["2", "Get matched", "Browse rooms ranked by AI compatibility, not by who paid more."],
              ["3", "Chat and move in", "Send interest, chat with the owner, and confirm the deal."],
            ].map(([n, t, b]) => (
              <div key={n} className="rounded-2xl border bg-card p-6">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white">
                  {n}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="roles" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-10 text-white shadow-xl">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold">Ready to move in?</h2>
              <p className="mt-2 max-w-lg text-white/80">
                Create a free account as a tenant or owner and see your first matches in
                under a minute.
              </p>
            </div>
            <div className="flex gap-3">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/register">Create account</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white" asChild>
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} RentMate AI
      </footer>
    </div>
  );
}
