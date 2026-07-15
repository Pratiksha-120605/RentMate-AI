import { Link } from "react-router-dom";
import { MapPin, IndianRupee, Calendar, Home } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AIMatchScore } from "@/app/components/ai/AIMatchScore";
import type { Listing, TenantProfile } from "@/app/types";
import { computeMatch } from "@/app/lib/aiMatch";

export function RoomCard({
  listing,
  profile,
}: {
  listing: Listing;
  profile: TenantProfile | null;
}) {
  const match = computeMatch(profile, listing);

  return (
    <Card className="group overflow-hidden pt-0 transition-shadow hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={listing.imageUrl}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <AIMatchScore score={match.score} />
        </div>
        {listing.status === "filled" && (
          <div className="absolute right-3 top-3">
            <Badge variant="destructive">Filled</Badge>
          </div>
        )}
      </div>
      <CardContent className="space-y-3">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold">{listing.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {listing.location}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <IndianRupee className="h-3.5 w-3.5" />
            {listing.rent.toLocaleString()} / mo
          </span>
          <span className="inline-flex items-center gap-1">
            <Home className="h-3.5 w-3.5" />
            {listing.roomType.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(listing.availableFrom).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
          <Badge variant="secondary" className="w-fit capitalize">
            {listing.furnishing.replace("-", " ")}
          </Badge>
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">Listed by</p>
            <p className="truncate text-sm font-medium">{listing.ownerName}</p>
          </div>
          <Button asChild size="sm">
            <Link to={`/tenant/rooms/${listing.id}`}>View details</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
