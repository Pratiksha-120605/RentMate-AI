import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { interestService } from "@/app/services/interestService";
import { listingService } from "@/app/services/listingService";
import { useAuth } from "@/app/context/AuthContext";
import type { Interest, InterestStatus, Listing } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";
import { EmptyState } from "@/app/components/common/EmptyState";

export function InterestsPage() {
  const { user } = useAuth();
  const [interests, setInterests] = useState<Interest[]>([]);
  const [listings, setListings] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([interestService.listForTenant(user.id), listingService.list()]).then(
      ([ints, all]) => {
        setInterests(ints);
        setListings(Object.fromEntries(all.map((l) => [l.id, l])));
        setLoading(false);
      },
    );
  }, [user]);

  if (loading) return <LoadingState />;

  const grouped: Record<InterestStatus, Interest[]> = {
    pending: interests.filter((i) => i.status === "pending"),
    accepted: interests.filter((i) => i.status === "accepted"),
    rejected: interests.filter((i) => i.status === "rejected"),
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My interests</h1>
        <p className="text-sm text-muted-foreground">Track the rooms you've reached out to.</p>
      </div>
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({grouped.pending.length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({grouped.accepted.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({grouped.rejected.length})</TabsTrigger>
        </TabsList>
        {(["pending", "accepted", "rejected"] as const).map((s) => (
          <TabsContent key={s} value={s} className="space-y-3">
            {grouped[s].length === 0 ? (
              <EmptyState
                title={`No ${s} interests`}
                description={s === "pending" ? "Browse rooms and tap Send Interest." : undefined}
                action={
                  s === "pending" && (
                    <Button asChild>
                      <Link to="/tenant/browse">Browse rooms</Link>
                    </Button>
                  )
                }
              />
            ) : (
              grouped[s].map((i) => {
                const l = listings[i.listingId];
                if (!l) return null;
                return (
                  <Card key={i.id}>
                    <CardContent className="flex flex-wrap items-center gap-4">
                      <img src={l.imageUrl} alt={l.title} className="h-16 w-24 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{l.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {l.location} · ₹{l.rent.toLocaleString()} / mo · Sent{" "}
                          {new Date(i.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={s === "accepted" ? "default" : s === "rejected" ? "destructive" : "secondary"}
                        className="capitalize"
                      >
                        {s}
                      </Badge>
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/tenant/rooms/${l.id}`}>View</Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
