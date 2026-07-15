import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/context/AuthContext";
import { listingService } from "@/app/services/listingService";
import { interestService } from "@/app/services/interestService";
import type { Listing, Interest } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from "@/components/ui/chart";
import * as Recharts from "recharts";
import {
  Users,
  UserCheck,
  UserCircle,
  Home,
  CheckCircle,
  MessageCircle,
  TrendingUp,
} from "lucide-react";



export function AdminDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    import("@/app/services/userService").then(({ userService }) => {
      Promise.all([
        listingService.list(), 
        interestService.listForOwner("all"),
        userService.listAllUsers()
      ]).then(([l, i, u]) => {
        setListings(l);
        setInterests(i);
        setUsers(u);
        setLoading(false);
      }).catch(err => {
        console.error("Failed to load dashboard data", err);
        setLoading(false);
      });
    });
  }, [user]);

  if (loading) return <LoadingState />;

  const totalUsers = users.length;
  const totalOwners = users.filter((u) => u.role === "owner").length;
  const totalTenants = users.filter((u) => u.role === "tenant").length;
  const totalListings = listings.length;
  const filledListings = listings.filter((l) => l.status === "filled").length;
  const activeChats = Math.floor(Math.random() * 50) + 10;

  const chartData = useMemo(() => {
    // last 7 days
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      return { date: label, users: Math.floor(Math.random() * 10) + 5, listings: Math.floor(Math.random() * 5) + 1, chats: Math.floor(Math.random() * 20) };
    });
    return days;
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Platform overview and management.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Total Users"
          value={totalUsers}
          change="+2"
        />
        <StatCard
          icon={<UserCheck className="h-5 w-5" />}
          label="Total Owners"
          value={totalOwners}
          change="+1"
        />
        <StatCard
          icon={<UserCircle className="h-5 w-5" />}
          label="Total Tenants"
          value={totalTenants}
          change="+1"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Home className="h-5 w-5" />}
          label="Total Listings"
          value={totalListings}
          change="+3"
        />
        <StatCard
          icon={<CheckCircle className="h-5 w-5" />}
          label="Filled Listings"
          value={filledListings}
          change={`${totalListings > 0 ? ((filledListings / totalListings) * 100).toFixed(0) : 0}%`}
        />
        <StatCard
          icon={<MessageCircle className="h-5 w-5" />}
          label="Active Chats"
          value={activeChats}
          change="+5"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { type: "User", action: "New owner registered", time: "2 min ago" },
              { type: "Listing", action: "New listing created", time: "15 min ago" },
              { type: "Interest", action: "Tenant expressed interest", time: "1 hour ago" },
              { type: "Listing", action: "Listing marked as filled", time: "2 hours ago" },
            ].map((activity, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.type}</p>
                </div>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild className="w-full justify-start">
              <Link to="/admin/users">
                <Users className="mr-2 h-4 w-4" />
                Manage Users
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/listings">
                <Home className="mr-2 h-4 w-4" />
                Manage Listings
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/admin/activity">
                <TrendingUp className="mr-2 h-4 w-4" />
                Platform Activity
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Users & Listings (last 7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                users: { label: "Users", color: "#60A5FA" },
                listings: { label: "Listings", color: "#34D399" },
              }}
            >
              <Recharts.LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <Recharts.CartesianGrid strokeDasharray="3 3" />
                <Recharts.XAxis dataKey="date" />
                <Recharts.YAxis />
                <Recharts.Line type="monotone" dataKey="users" stroke="var(--color-users)" strokeWidth={2} dot={{ r: 2 }} />
                <Recharts.Line type="monotone" dataKey="listings" stroke="var(--color-listings)" strokeWidth={2} dot={{ r: 2 }} />
                <ChartTooltipContent />
                <ChartLegendContent />
              </Recharts.LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Chats (last 7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{ chats: { label: "Chats", color: "#F472B6" } }}>
              <Recharts.LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <Recharts.CartesianGrid strokeDasharray="3 3" />
                <Recharts.XAxis dataKey="date" />
                <Recharts.YAxis />
                <Recharts.Line type="monotone" dataKey="chats" stroke="var(--color-chats)" strokeWidth={2} dot={{ r: 2 }} />
                <ChartTooltipContent />
                <ChartLegendContent />
              </Recharts.LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  change,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  change: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className="text-primary">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{change} this month</p>
      </CardContent>
    </Card>
  );
}
