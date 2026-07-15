import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog";
import { Eye, Trash2 } from "lucide-react";
import { listingService } from "@/app/services/listingService";
import type { Listing } from "@/app/types";
import { toast } from "sonner";

export function ManageListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await listingService.list();
        setListings(data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load listings");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleRemove(id: string) {
    try {
      await listingService.remove(id);
      setListings((l) => l.filter((x) => x.id !== id));
      toast.success("Listing removed");
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove listing");
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Manage Listings</h1>
        <p className="text-sm text-muted-foreground">View and manage property listings on the platform.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Rent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading listings...
                    </TableCell>
                  </TableRow>
                ) : listings.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium">{l.title}</TableCell>
                    <TableCell>{l.ownerName}</TableCell>
                    <TableCell className="text-muted-foreground">{l.location}</TableCell>
                    <TableCell className="font-mono">₹{l.rent.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className="capitalize" variant={l.status === "active" ? "default" : "secondary"}>
                        {l.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(l.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" asChild>
                          <a href="#"><Eye className="h-4 w-4" /></a>
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="ghost" className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogTitle>Remove Listing</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove the listing "{l.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                            <div className="flex gap-3">
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleRemove(l.id)} className="bg-red-600 hover:bg-red-700">Remove</AlertDialogAction>
                            </div>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {!loading && listings.length === 0 && <div className="text-center py-8 text-muted-foreground">No listings available.</div>}
        </CardContent>
      </Card>
    </div>
  );
}
