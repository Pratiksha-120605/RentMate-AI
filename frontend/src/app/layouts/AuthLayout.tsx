import { Link, Outlet } from "react-router-dom";
import { Sparkles } from "lucide-react";

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/15 backdrop-blur">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold">RentMate AI</span>
        </Link>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight">
            Find your next place with an AI that actually understands you.
          </h1>
          <p className="max-w-md text-white/80">
            RentMate matches tenants and owners with an AI compatibility score built from
            budget, location, and lifestyle fit.
          </p>
          <div className="grid max-w-md grid-cols-3 gap-3 pt-4">
            {[
              ["92%", "Avg. match"],
              ["12k+", "Rooms listed"],
              ["4.9★", "User rating"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 p-3 backdrop-blur">
                <div className="text-2xl font-bold">{v}</div>
                <div className="text-xs text-white/70">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/60">
          "Moved into the perfect flat in under a week." — Priya, Pune
        </p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
