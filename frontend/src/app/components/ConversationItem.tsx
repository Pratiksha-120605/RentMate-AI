import React from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ConversationSummary = {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  lastAt?: string;
  unread?: number;
  online?: boolean;
};

export function ConversationItem({
  convo,
  selected,
  onSelect,
}: {
  convo: ConversationSummary;
  selected?: boolean;
  onSelect?: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onSelect?.(convo.id)}
      className={cn(
        "w-full px-3 py-2 flex items-center gap-3 text-left rounded-lg hover:bg-muted",
        selected ? "bg-muted/60" : "",
      )}
    >
      <div className="relative">
        <Avatar className="h-10 w-10">{convo.avatar ?? convo.name?.[0]}</Avatar>
        {convo.online && (
          <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-background bg-green-400" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="font-medium truncate">{convo.name}</div>
            {convo.unread ? (
              <Badge variant="secondary" className="text-[10px]">
                {convo.unread}
              </Badge>
            ) : null}
          </div>
          <div className="text-xs text-muted-foreground">{convo.lastAt}</div>
        </div>
        <div className="text-sm text-muted-foreground truncate">{convo.lastMessage}</div>
      </div>
    </button>
  );
}
