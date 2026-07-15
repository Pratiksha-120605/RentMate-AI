import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/app/context/AuthContext";
import { interestService } from "@/app/services/interestService";
import { userService } from "@/app/services/userService";
import { listingService } from "@/app/services/listingService";
import type { Interest, TenantProfile, Listing } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";
import { User, MapPin, IndianRupee, Zap, Check, X } from "lucide-react";

interface EnrichedRequest {
  interest: Interest;
  listing: Listing | null;
  profile: TenantProfile | null;
  compatibilityScore: number;
}

export function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<EnrichedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    loadRequests();
  }, [user]);

  async function loadRequests() {
    try {
      const interests = await interestService.listForOwner(user!.id);
      
      const enriched = await Promise.all(
        interests.map(async (interest) => {
          const [listing, profile] = await Promise.all([
            listingService.get(interest.listingId),
            userService.getTenantProfile(interest.tenantId),
          ]);
          
          return {
            interest,
            listing,
            profile,
            compatibilityScore: interest.aiScore || 0,
          };
        })
      );

      setRequests(
        enriched.sort((a, b) => 
          new Date(b.interest.createdAt).getTime() - new Date(a.interest.createdAt).getTime()
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(interestId: string) {
    setUpdating(interestId);
    try {
      await interestService.updateStatus(interestId, "accepted");
      toast.success("Request accepted");
      setRequests(
        requests.map((r) =>
          r.interest.id === interestId
            ? { ...r, interest: { ...r.interest, status: "accepted" } }
            : r
        )
      );
    } catch (err) {
      toast.error("Failed to accept request");
    } finally {
      setUpdating(null);
    }
  }

  async function handleReject(interestId: string) {
    setUpdating(interestId);
    try {
      await interestService.updateStatus(interestId, "rejected");
      toast.success("Request rejected");
      setRequests(
        requests.map((r) =>
          r.interest.id === interestId
            ? { ...r, interest: { ...r.interest, status: "rejected" } }
            : r
        )
      );
    } catch (err) {
      toast.error("Failed to reject request");
    } finally {
      setUpdating(null);
    }
  }

  if (loading) return <LoadingState />;

  const pendingRequests = requests.filter((r) => r.interest.status === "pending");
  const processedRequests = requests.filter((r) => r.interest.status !== "pending");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tenant requests</h1>
        <p className="text-sm text-muted-foreground">
          Manage interested tenants for your listings
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-96 flex-col items-center justify-center">
            <User className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-4 text-center text-muted-foreground">
              No tenant requests yet. Share your listings to attract interested tenants.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {pendingRequests.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Pending requests ({pendingRequests.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {pendingRequests.map(({ interest, profile, listing, compatibilityScore }) => (
                  <RequestCard
                    key={interest.id}
                    interest={interest}
                    profile={profile}
                    listing={listing}
                    compatibilityScore={compatibilityScore}
                    onAccept={() => handleAccept(interest.id)}
                    onReject={() => handleReject(interest.id)}
                    isUpdating={updating === interest.id}
                  />
                ))}
              </div>
            </section>
          )}

          {processedRequests.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Processed requests ({processedRequests.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {processedRequests.map(({ interest, profile, listing, compatibilityScore }) => (
                  <RequestCard
                    key={interest.id}
                    interest={interest}
                    profile={profile}
                    listing={listing}
                    compatibilityScore={compatibilityScore}
                    onAccept={() => {}}
                    onReject={() => {}}
                    isUpdating={false}
                    disabled
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function RequestCard({
  interest,
  profile,
  listing,
  compatibilityScore,
  onAccept,
  onReject,
  isUpdating,
  disabled,
}: {
  interest: Interest;
  profile: TenantProfile | null;
  listing: Listing | null;
  compatibilityScore: number;
  onAccept: () => void;
  onReject: () => void;
  isUpdating: boolean;
  disabled?: boolean;
}) {
  const compatibilityColor = 
    compatibilityScore >= 80 ? "bg-green-100 text-green-800" :
    compatibilityScore >= 60 ? "bg-blue-100 text-blue-800" :
    "bg-yellow-100 text-yellow-800";

  return (
    <Card className={disabled ? "opacity-60" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold">{profile?.fullName || "Unknown tenant"}</h3>
            {listing && <p className="text-sm text-muted-foreground">{listing.title}</p>}
          </div>
          <Badge
            className={compatibilityColor}
            variant="secondary"
          >
            <Zap className="mr-1 h-3 w-3" />
            {compatibilityScore}% match
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{profile?.preferredLocation || "Location not specified"}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <IndianRupee className="h-4 w-4" />
            <span>
              ₹{profile?.minBudget.toLocaleString() || 0} - ₹{profile?.maxBudget.toLocaleString() || 0}
            </span>
          </div>
        </div>

        {interest.message && (
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-medium text-muted-foreground mb-1">Message:</p>
            <p className="text-foreground">{interest.message}</p>
          </div>
        )}

        <div className="border-t pt-3">
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            {interest.status === "pending" ? "Pending response" : `Status: ${interest.status}`}
          </p>
          {!disabled && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={onReject}
                disabled={isUpdating}
              >
                <X className="mr-1.5 h-3.5 w-3.5" />
                Reject
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={onAccept}
                disabled={isUpdating}
              >
                <Check className="mr-1.5 h-3.5 w-3.5" />
                Accept
              </Button>
            </div>
          )}
          {disabled && (
            <div className="rounded-lg bg-muted px-3 py-2 text-center text-xs font-medium text-muted-foreground capitalize">
              {interest.status}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
