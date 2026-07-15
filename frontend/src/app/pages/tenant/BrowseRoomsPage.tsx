import { useEffect, useMemo, useState } from "react";
import { RoomFilters } from "@/app/components/rooms/RoomFilters";
import { RoomCard } from "@/app/components/rooms/RoomCard";
import { listingService, type ListingFilters } from "@/app/services/listingService";
import { userService } from "@/app/services/userService";
import type { Listing, TenantProfile } from "@/app/types";
import { useAuth } from "@/app/context/AuthContext";
import { LoadingState } from "@/app/components/common/LoadingState";
import { EmptyState } from "@/app/components/common/EmptyState";
import { computeMatch } from "@/app/lib/aiMatch";

export function BrowseRoomsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<ListingFilters>({});
  const [listings, setListings] = useState<Listing[]>([]);
  const [profile, setProfile] = useState<TenantProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) userService.getTenantProfile(user.id).then(setProfile);
  }, [user]);

  useEffect(() => {
    setLoading(true);
    listingService.list(filters).then((l) => {
      setListings(l);
      setLoading(false);
    });
  }, [filters]);

  const sorted = useMemo(
    () =>
      [...listings].sort((a, b) => computeMatch(profile, b).score - computeMatch(profile, a).score),
    [listings, profile],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Browse rooms</h1>
        <p className="text-sm text-muted-foreground">
          Sorted by AI compatibility with your profile.
        </p>
      </div>
      <RoomFilters value={filters} onChange={setFilters} onReset={() => setFilters({})} />
      {loading ? (
        <LoadingState />
      ) : sorted.length === 0 ? (
        <EmptyState title="No rooms match" description="Try widening your filters or clearing them." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((l) => (
            <RoomCard key={l.id} listing={l} profile={profile} />
          ))}
        </div>
      )}
    </div>
  );
}
