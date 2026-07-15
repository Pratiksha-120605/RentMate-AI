import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/app/components/common/LoadingState";
import { userService } from "@/app/services/userService";
import { listingService } from "@/app/services/listingService";
import { interestService } from "@/app/services/interestService";
import type { Listing, Interest } from "@/app/types";

export function PlatformActivityPage() {
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [recentInterests, setRecentInterests] = useState<Interest[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [users, listings, interestStats] = await Promise.all([
          userService.listAllUsers({ limit: 5 }),
          listingService.list({}),
          interestService.getStats(),
        ]);
        setRecentUsers(users.slice(0, 5));
        setRecentListings(listings.slice(0, 5));
        setStats(interestStats);
      } catch (err) {
        console.error("Failed to load platform activity", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingState />;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform Activity</h1>
        <p className="text-sm text-muted-foreground">Recent registrations, listings, interests and chat metrics.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell><Badge className="capitalize">{u.role}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(u.joinedDate || u.createdAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {recentUsers.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No users yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Listings</CardTitle>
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentListings.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium">{l.title}</TableCell>
                      <TableCell>{l.ownerName}</TableCell>
                      <TableCell className="text-muted-foreground">{l.location}</TableCell>
                      <TableCell className="font-mono">₹{l.rent.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {recentListings.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No listings yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Interest Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <div className="text-sm text-muted-foreground">Total interests</div>
                <div className="font-medium">{stats.total}</div>
              </div>
              <div className="flex justify-between">
                <div className="text-sm text-muted-foreground">Pending</div>
                <div className="font-medium">{stats.pending}</div>
              </div>
              <div className="flex justify-between">
                <div className="text-sm text-muted-foreground">Accepted</div>
                <div className="font-medium">{stats.accepted}</div>
              </div>
              <div className="flex justify-between">
                <div className="text-sm text-muted-foreground">Rejected</div>
                <div className="font-medium">{stats.rejected}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
