import React, { useEffect, useRef, useState, useMemo } from "react";
import { ConversationItem, ConversationSummary } from "@/app/components/ConversationItem";
import { ChatHeader } from "@/app/components/ChatHeader";
import { MessageBubble, ChatMessage } from "@/app/components/MessageBubble";
import { MessageInput } from "@/app/components/MessageInput";
import { Search } from "lucide-react";
import { chatService, Conversation } from "@/app/services/chatService";
import { getSocket } from "@/app/lib/socket";
import { useAuth } from "@/app/context/AuthContext";

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    async function loadConvos() {
      if (!user) return;
      try {
        const data = await chatService.listConversations();
        setConversations(data);
        if (data.length > 0 && !selectedId) {
          setSelectedId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load conversations:", err);
      }
    }
    loadConvos();
  }, [user]);

  useEffect(() => {
    if (!selectedId) return;
    async function loadMessages() {
      try {
        const msgs = await chatService.listMessages(selectedId as string);
        setMessages(msgs);
        // Join the socket room for this chat
        const socket = getSocket();
        if (socket?.connected) {
          socket.emit("join_chat", selectedId, () => {});
        }
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    }
    loadMessages();
  }, [selectedId]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    function onMessage(msg: any) {
      const msgChatId = msg.chatId;
      if (selectedId === msgChatId) {
        setMessages((prev) => [...prev, {
          id: msg._id || msg.id,
          chatId: msgChatId,
          senderId: msg.senderId?._id || msg.senderId?.id || msg.senderId,
          message: msg.message,
          isRead: msg.isRead || false,
          createdAt: msg.createdAt,
        }]);
      }
      // Update conversation list (last message)
      setConversations(prev => prev.map(c =>
        c.id === msgChatId
          ? { ...c, lastMessage: msg.message, updatedAt: msg.createdAt }
          : c
      ));
    }

    function onTyping(data: { chatId: string; userId: string }) {
      if (data.chatId === selectedId && data.userId !== user?.id) {
        setIsTyping(true);
      }
    }

    function onStopTyping(data: { chatId: string; userId: string }) {
      if (data.chatId === selectedId && data.userId !== user?.id) {
        setIsTyping(false);
      }
    }

    socket.on("receive_message", onMessage);
    socket.on("typing", onTyping);
    socket.on("stop_typing", onStopTyping);

    return () => {
      socket.off("receive_message", onMessage);
      socket.off("typing", onTyping);
      socket.off("stop_typing", onStopTyping);
    };
  }, [selectedId, user]);

  async function handleSend(text: string) {
    if (!selectedId || !user) return;

    try {
      const msg = await chatService.sendMessage({ chatId: selectedId, message: text });
      setMessages((m) => [...m, msg]);

      // Update local lastMessage
      setConversations(prev => prev.map(c =>
        c.id === selectedId
          ? { ...c, lastMessage: msg.message, updatedAt: msg.createdAt }
          : c
      ));
    } catch (err) {
      console.error("Failed to send message", err);
    }
  }

  const summaries = useMemo<ConversationSummary[]>(() => {
    return conversations.map(c => {
      const other = c.participants.find(p => (p._id || p.id) !== user?.id) || {};
      return {
        id: c.id,
        name: other.name || "Unknown User",
        avatar: (other.name || "U")[0].toUpperCase(),
        lastMessage: typeof c.lastMessage === "string" ? c.lastMessage : "",
        lastAt: c.updatedAt,
        unread: 0,
        online: false,
      };
    });
  }, [conversations, user]);

  const filtered = summaries.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const currentConvo = summaries.find(c => c.id === selectedId);

  return (
    <div className="mx-auto max-w-7xl h-[calc(100vh-4rem)] px-4 py-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-full">
        {/* Left sidebar */}
        <aside className="md:col-span-1 bg-background rounded-lg border border-border p-2 flex flex-col">
          <div className="px-2 py-2 flex items-center gap-2">
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"><Search className="h-4 w-4" /></div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users"
                className="w-full pl-10 pr-3 py-2 rounded-md border border-border bg-transparent"
              />
            </div>
          </div>

          <div className="mt-2 overflow-y-auto space-y-2">
            {filtered.map((c) => (
              <ConversationItem key={c.id} convo={c} selected={c.id === selectedId} onSelect={(id) => setSelectedId(id)} />
            ))}
          </div>
        </aside>

        {/* Right area */}
        <main className="md:col-span-3 bg-background rounded-lg border border-border flex flex-col overflow-hidden">
          {currentConvo ? (
            <>
              <ChatHeader name={currentConvo.name}
                          avatar={currentConvo.avatar}
                          online={currentConvo.online}
                          onBack={() => { /* mobile back placeholder */ }} />

              <div ref={messagesRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground mt-8">No messages yet. Start the conversation!</div>
                ) : (
                  messages.map((m) => (
                    <MessageBubble key={m.id} message={m} isOwn={m.senderId === user?.id} />
                  ))
                )}

                {isTyping && (
                  <div className="text-sm text-muted-foreground">Typing...</div>
                )}
              </div>

              <MessageInput onSend={handleSend} isTyping={isTyping} />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              Select a conversation to start chatting.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
