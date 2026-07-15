import React from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Info } from "lucide-react";

export function ChatHeader({
  name,
  avatar,
  online,
  onBack,
}: {
  name: string;
  avatar?: string;
  online?: boolean;
  onBack?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
      {onBack && (
        <Button variant="ghost" size="sm" className="md:hidden" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      )}

      <Avatar className="h-10 w-10">{avatar ?? name?.[0]}</Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className="font-medium truncate">{name}</div>
          {online ? <span className="text-xs text-green-500">• online</span> : <span className="text-xs text-muted-foreground">• offline</span>}
        </div>
      </div>

      <div className="hidden sm:flex gap-2">
        <Button variant="ghost" size="sm">
          <Info className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
