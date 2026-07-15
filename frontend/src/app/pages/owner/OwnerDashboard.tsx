import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/context/AuthContext";
import { listingService } from "@/app/services/listingService";
import { interestService } from "@/app/services/interestService";
import type { Listing, Interest } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";
import { ArrowRight, Home, CheckCircle, AlertCircle, Clock } from "lucide-react";

export function OwnerDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([listingService.listByOwner(user.id), interestService.listForOwner(user.id)]).then(
      ([l, i]) => {
        setListings(l);
        setInterests(i);
        setLoading(false);
      }
    );
  }, [user]);

  if (loading) return <LoadingState />;

  const activeListings = listings.filter((l) => l.status === "active").length;
  const filledListings = listings.filter((l) => l.status === "filled").length;
  const pendingRequests = interests.filter((i) => i.status === "pending").length;

  const recentListings = [...listings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name.split(" ")[0]}</h1>
        <p className="text-sm text-muted-foreground">Manage your listings and tenant requests.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard
          icon={<Home className="h-5 w-5" />}
          label="Total Listings"
          value={listings.length}
        />
        <StatCard
          icon={<CheckCircle className="h-5 w-5" />}
          label="Active Listings"
          value={activeListings}
        />
        <StatCard
          icon={<AlertCircle className="h-5 w-5" />}
          label="Filled Listings"
          value={filledListings}
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          label="Pending Requests"
          value={pendingRequests}
        />
      </div>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent listings</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/owner/listings">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentListings.slice(0, 3).map((listing) => (
              <div key={listing.id} className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">{listing.title}</p>
                  <p className="text-sm text-muted-foreground">{listing.location}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">₹{listing.rent.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground capitalize">{listing.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold">Quick actions</h2>
          <div className="space-y-2">
            <Button asChild className="w-full">
              <Link to="/owner/create-listing">Create listing</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to="/owner/listings">My listings</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to="/owner/requests">Tenant requests</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to="/owner/messages">Messages</Link>
            </Button>
          </div>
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
