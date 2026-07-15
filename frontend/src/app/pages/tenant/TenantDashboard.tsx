import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/context/AuthContext";
import { userService } from "@/app/services/userService";
import { listingService } from "@/app/services/listingService";
import { interestService } from "@/app/services/interestService";
import type { Interest, Listing, TenantProfile } from "@/app/types";
import { RoomCard } from "@/app/components/rooms/RoomCard";
import { LoadingState } from "@/app/components/common/LoadingState";
import { computeMatch } from "@/app/lib/aiMatch";
import { ArrowRight, Compass, Inbox, UserCircle } from "lucide-react";

export function TenantDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<TenantProfile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      userService.getTenantProfile(user.id),
      listingService.list(),
      interestService.listForTenant(user.id),
    ]).then(([p, l, i]) => {
      setProfile(p);
      setListings(l);
      setInterests(i);
      setLoading(false);
    });
  }, [user]);

  if (loading) return <LoadingState />;

  const topMatches = [...listings]
    .map((l) => ({ l, m: computeMatch(profile, l) }))
    .sort((a, b) => b.m.score - a.m.score)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name.split(" ")[0]}</h1>
        <p className="text-sm text-muted-foreground">Your personalized rental dashboard.</p>
      </div>

      {!profile && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Complete your tenant profile</p>
              <p className="text-sm text-muted-foreground">
                We use it to compute your AI compatibility score for every listing.
              </p>
            </div>
            <Button asChild>
              <Link to="/tenant/profile">Complete profile <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Compass className="h-5 w-5" />} label="Available rooms" value={listings.length} />
        <StatCard icon={<Inbox className="h-5 w-5" />} label="Interests sent" value={interests.length} />
        <StatCard
          icon={<UserCircle className="h-5 w-5" />}
          label="Profile"
          value={profile ? "Complete" : "Incomplete"}
        />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your top matches</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/tenant/browse">Browse all <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {topMatches.map(({ l }) => (
            <RoomCard key={l.id} listing={l} profile={profile} />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className="text-primary">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
