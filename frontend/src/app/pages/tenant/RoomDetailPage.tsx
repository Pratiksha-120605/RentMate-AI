import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Calendar, Home, IndianRupee, MapPin, Send, User } from "lucide-react";
import { listingService } from "@/app/services/listingService";
import { userService } from "@/app/services/userService";
import { interestService } from "@/app/services/interestService";
import { useAuth } from "@/app/context/AuthContext";
import type { Listing, TenantProfile } from "@/app/types";
import { computeMatch } from "@/app/lib/aiMatch";
import { AIMatchScore } from "@/app/components/ai/AIMatchScore";
import { LoadingState } from "@/app/components/common/LoadingState";

export function RoomDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [profile, setProfile] = useState<TenantProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([listingService.get(id), userService.getTenantProfile(user.id)]).then(
      ([l, p]) => {
        setListing(l);
        setProfile(p);
        setLoading(false);
      },
    );
  }, [id, user]);

  if (loading) return <LoadingState />;
  if (!listing)
    return (
      <div className="mx-auto max-w-2xl">
        <p>Listing not found.</p>
        <Button variant="link" asChild>
          <Link to="/tenant/browse">Back to browse</Link>
        </Button>
      </div>
    );

  const match = computeMatch(profile, listing);

  async function sendInterest() {
    if (!user || !listing) return;
    setSending(true);
    try {
      await interestService.create({
        listingId: listing.id,
        ownerId: listing.ownerId,
      });
      toast.success("Interest sent to owner");
      navigate("/tenant/interests");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/tenant/browse"><ArrowLeft className="mr-1 h-4 w-4" /> Back to browse</Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border bg-muted">
            <img src={listing.imageUrl} alt={listing.title} className="aspect-[16/9] w-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{listing.title}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> {listing.location}
            </p>
            <p className="mt-4 leading-relaxed text-muted-foreground">{listing.description}</p>
          </div>
          <Card>
            <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <Fact icon={<IndianRupee className="h-4 w-4" />} label="Monthly rent" value={`₹${listing.rent.toLocaleString()}`} />
              <Fact icon={<Home className="h-4 w-4" />} label="Room type" value={listing.roomType.toUpperCase()} />
              <Fact icon={<Calendar className="h-4 w-4" />} label="Available from" value={new Date(listing.availableFrom).toLocaleDateString()} />
              <Fact
                icon={<Badge variant="secondary" className="capitalize">{listing.furnishing.replace("-", " ")}</Badge>}
                label="Furnishing"
                value=""
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <AIMatchScore size="lg" score={match.score} reasons={match.reasons} summary={match.summary} />
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{listing.ownerName}</p>
                  <p className="text-xs text-muted-foreground">Owner · {listing.ownerPhone}</p>
                </div>
              </div>
              <Button className="w-full" onClick={sendInterest} disabled={sending || listing.status === "filled"}>
                <Send className="mr-2 h-4 w-4" />
                {listing.status === "filled" ? "Filled" : sending ? "Sending..." : "Send interest"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {icon} {label}
      </div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}
