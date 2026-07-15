import React from "react";
import { cn } from "@/lib/utils";

export type ChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export function MessageBubble({ message, isOwn }: { message: ChatMessage; isOwn?: boolean }) {
  return (
    <div className={cn("flex w-full", isOwn ? "justify-end" : "justify-start")}>
      <div className={cn(
        "max-w-[80%] px-3 py-2 rounded-lg shadow-sm",
        isOwn ? "bg-primary text-primary-foreground rounded-br-none" : "bg-muted text-foreground rounded-bl-none",
      )}>
        <div className="whitespace-pre-wrap break-words">{message.message}</div>
        <div className="text-[10px] text-muted-foreground mt-1 text-right">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      </div>
    </div>
  );
}
