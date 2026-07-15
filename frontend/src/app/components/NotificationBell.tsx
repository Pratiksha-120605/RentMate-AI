"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCircle, Heart, MessageSquare, Star, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/app/context/AuthContext";
import { notificationService } from "@/app/services/notificationService";
import { getSocket } from "@/app/lib/socket";
import type { Notification } from "@/app/types";

function iconForType(t: string) {
  if (t === "HIGH_MATCH_INTEREST") return <Heart className="h-4 w-4 text-pink-500" />;
  if (t === "INTEREST_ACCEPTED") return <CheckCircle className="h-4 w-4 text-green-500" />;
  if (t === "INTEREST_DECLINED") return <Star className="h-4 w-4 text-rose-500" />;
  return <MessageSquare className="h-4 w-4 text-primary" />;
}

export function NotificationBell() {
  const { user } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const navigate = useNavigate();

  const unreadCount = useMemo(() => items.filter((i) => !i.read).length, [items]);

  useEffect(() => {
    if (!user) return;
    notificationService.list(user.id).then(setItems).catch(() => {});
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
          message: data.message || "",
          type: data.type,
          read: data.isRead,
          createdAt: data.createdAt,
          link: data.relatedId,
        },
        ...prev,
      ]);
    }

    socket.on("notification:new", onNotification);
    return () => { socket.off("notification:new", onNotification); };
  }, []);

  function markRead(id: string) {
    notificationService.markAsRead(id).catch(() => {});
    setItems((s) => s.map((it) => (it.id === id ? { ...it, read: true } : it)));
  }

  function markAllRead() {
    if (!user) return;
    notificationService.markAllRead(user.id).catch(() => {});
    setItems((s) => s.map((it) => ({ ...it, read: true })));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -right-1 -top-1 rounded-full">{unreadCount}</Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <div className="p-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Notifications</div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={markAllRead} disabled={unreadCount === 0}>
                Mark all read
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/notifications')}>
                View all
              </Button>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        <div className="max-h-64 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">No notifications</div>
          ) : (
            items.slice(0, 6).map((n) => (
              <div key={n.id} className={cn("flex items-start gap-3 px-3 py-2 hover:bg-accent rounded-md", n.read ? "opacity-80" : "bg-background")}>
                <div className="pt-1">{iconForType(n.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm truncate">{n.title}</div>
                    <div className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</div>
                  </div>
                  <div className="text-sm text-muted-foreground truncate">{n.message}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {!n.read && (
                    <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>
                      Mark
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </DropdownMenuContent>
    </DropdownMenu>
  );
}
