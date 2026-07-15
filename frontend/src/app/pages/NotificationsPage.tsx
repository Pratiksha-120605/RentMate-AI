import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/app/components/common/EmptyState";
import { LoadingState } from "@/app/components/common/LoadingState";
import { format } from "date-fns";
import { CheckCircle, Heart, MessageSquare, Star, Clock } from "lucide-react";
import { notificationService } from "@/app/services/notificationService";
import { useAuth } from "@/app/context/AuthContext";
import { getSocket } from "@/app/lib/socket";
import type { Notification } from "@/app/types";
import { Badge } from "@/components/ui/badge";

function iconForType(t: string) {
  if (t.includes("new") || t.includes("chat")) return <MessageSquare className="h-5 w-5 text-primary" />;
  if (t.includes("accepted")) return <CheckCircle className="h-5 w-5 text-green-500" />;
  if (t.includes("rejected")) return <Star className="h-5 w-5 text-rose-500" />;
  if (t.includes("match")) return <Heart className="h-5 w-5 text-pink-500" />;
  if (t.includes("filled")) return <Clock className="h-5 w-5 text-muted-foreground" />;
  return <MessageSquare className="h-5 w-5 text-primary" />;
}

function groupByDate(items: Notification[]) {
  const groups: Record<string, Notification[]> = {};
  items.forEach((it) => {
    const key = format(new Date(it.createdAt), "yyyy-MM-dd");
    if (!groups[key]) groups[key] = [];
    groups[key].push(it);
  });
  // sort keys desc
  const sortedKeys = Object.keys(groups).sort((a, b) => (a < b ? 1 : -1));
  return sortedKeys.map((k) => ({ date: k, items: groups[k] }));
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const data = await notificationService.list(user.id);
        setItems(data);
      } catch (err) {
        console.error("Failed to load notifications", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    
    function onNotification(data: any) {
      setItems((prev) => [
        {
          id: data._id || data.id,
          userId: data.userId,
          title: data.title,
          message: data.message,
          type: data.type,
          read: data.isRead,
          createdAt: data.createdAt,
          link: data.link,
        },
        ...prev,
      ]);
    }
    
    socket.on("notification:new", onNotification);
    
    return () => {
      socket.off("notification:new", onNotification);
    };
  }, []);

  const grouped = useMemo(() => groupByDate(items), [items]);

  async function markAllRead() {
    if (!user) return;
    try {
      await notificationService.markAllRead(user.id);
      setItems((s) => s.map((it) => ({ ...it, read: true })));
    } catch (err) {
      console.error("Failed to mark read", err);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">All notifications across the platform.</p>
      </div>

      <div className="flex items-center justify-end">
        <Button onClick={markAllRead} variant="outline">Mark all read</Button>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No notifications" description="You're all caught up." />
      ) : (
        grouped.map((group) => (
          <Card key={group.date}>
            <CardHeader>
              <CardTitle>{format(new Date(group.date), "PPPP")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col divide-y">
                {group.items.map((n) => (
                  <div key={n.id} className={`py-3 flex items-start justify-between gap-4 ${n.read ? "opacity-80" : ""}`}>
                    <div className="flex items-start gap-3">
                      <div className="pt-1">{iconForType(n.type)}</div>
                      <div className="min-w-0">
                        <div className={`font-medium ${n.read ? "text-muted-foreground" : ""}`}>{n.title}</div>
                        {n.message && <div className="text-sm text-muted-foreground">{n.message}</div>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      {!n.read && <Badge variant="outline">Unread</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
