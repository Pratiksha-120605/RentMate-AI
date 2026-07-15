import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/app/context/AuthContext";
import { listingService } from "@/app/services/listingService";
import type { Listing } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";
import { MapPin, IndianRupee, Calendar, Home, Trash2, Edit, Check, Plus } from "lucide-react";

export function MyListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    loadListings();
  }, [user]);

  async function loadListings() {
    try {
      const data = await listingService.listByOwner(user!.id);
      setListings(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    setDeleting(id);
    try {
      await listingService.remove(id);
      toast.success("Listing deleted");
      setListings(listings.filter((l) => l.id !== id));
    } catch (err) {
      toast.error("Failed to delete listing");
    } finally {
      setDeleting(null);
    }
  }

  async function handleMarkFilled(id: string) {
    try {
      const updated = await listingService.update(id, { status: "filled" });
      if (updated) {
        setListings(listings.map((l) => (l.id === id ? updated : l)));
        toast.success("Listing marked as filled");
      }
    } catch (err) {
      toast.error("Failed to update listing");
    }
  }

  if (loading) return <LoadingState />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My listings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your {listings.length} listing{listings.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button asChild>
          <Link to="/owner/create-listing">
            <Plus className="mr-2 h-4 w-4" />
            Create listing
          </Link>
        </Button>
      </div>

      {listings.length === 0 ? (
        <Card>
          <CardContent className="flex min-h-96 flex-col items-center justify-center">
            <Home className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-4 text-center text-muted-foreground">
              You haven't created any listings yet.
            </p>
            <Button asChild>
              <Link to="/owner/create-listing">Create your first listing</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <Card key={listing.id} className="group overflow-hidden pt-0 transition-shadow hover:shadow-lg">
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute right-3 top-3">
                  <Badge
                    variant={listing.status === "active" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {listing.status}
                  </Badge>
                </div>
              </div>
              <CardContent className="space-y-3 pt-4">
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

                <div className="space-y-2 border-t pt-3">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      asChild
                    >
                      <Link to={`/owner/listings/${listing.id}/edit`}>
                        <Edit className="mr-1.5 h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleDelete(listing.id)}
                      disabled={deleting === listing.id}
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                  {listing.status === "active" && (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => handleMarkFilled(listing.id)}
                    >
                      <Check className="mr-1.5 h-3.5 w-3.5" />
                      Mark as filled
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
