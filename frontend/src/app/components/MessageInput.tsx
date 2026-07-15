import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Smile, Send } from "lucide-react";

export function MessageInput({
  placeholder = "Write a message...",
  disabled = false,
  onSend,
  isTyping,
}: {
  placeholder?: string;
  disabled?: boolean;
  onSend?: (text: string) => void;
  isTyping?: boolean;
}) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend?.(trimmed);
    setText("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="border-t border-border px-4 py-3">
      <div className="flex items-end gap-2">
        <button className="p-2 rounded-md hover:bg-muted" title="Emoji (placeholder)">
          <Smile className="h-5 w-5" />
        </button>
        <button className="p-2 rounded-md hover:bg-muted" title="Attach (placeholder)">
          <Paperclip className="h-5 w-5" />
        </button>

        <div className="flex-1">
          <Textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="resize-none"
          />
          {isTyping && <div className="text-xs text-muted-foreground mt-1">Typing...</div>}
        </div>

        <Button onClick={handleSend} disabled={disabled || text.trim() === ""}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
