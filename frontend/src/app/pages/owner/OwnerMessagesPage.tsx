import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Search } from "lucide-react";
import { useAuth } from "@/app/context/AuthContext";
import { chatService, Conversation, ChatMessage } from "@/app/services/chatService";
import { getSocket } from "@/app/lib/socket";

export function OwnerMessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    chatService.listConversations().then(setConversations).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!selectedId) return;
    chatService.listMessages(selectedId).then(setMessages).catch(() => {});
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit("join_chat", selectedId, () => {});
    }
  }, [selectedId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    function onMessage(msg: any) {
      if (selectedId === msg.chatId) {
        setMessages((prev) => [...prev, {
          id: msg._id || msg.id,
          chatId: msg.chatId,
          senderId: msg.senderId?._id || msg.senderId?.id || msg.senderId,
          message: msg.message,
          isRead: msg.isRead || false,
          createdAt: msg.createdAt,
        }]);
      }
      setConversations(prev => prev.map(c =>
        c.id === msg.chatId
          ? { ...c, lastMessage: msg.message, updatedAt: msg.createdAt }
          : c
      ));
    }

    function onTyping(data: { chatId: string; userId: string }) {
      if (data.chatId === selectedId && data.userId !== user?.id) setIsTyping(true);
    }

    function onStopTyping(data: { chatId: string; userId: string }) {
      if (data.chatId === selectedId && data.userId !== user?.id) setIsTyping(false);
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

  async function handleSendMessage() {
    if (!messageInput.trim() || !selectedId) return;

    const text = messageInput;
    setMessageInput("");

    try {
      const msg = await chatService.sendMessage({ chatId: selectedId, message: text });
      setMessages((prev) => [...prev, msg]);
      setConversations(prev => prev.map(c =>
        c.id === selectedId
          ? { ...c, lastMessage: msg.message, updatedAt: msg.createdAt }
          : c
      ));
    } catch (err) {
      console.error("Failed to send message", err);
    }
  }

  const selectedConversation = conversations.find(c => c.id === selectedId);

  const filteredConversations = conversations.filter((c) => {
    const other = c.participants.find(p => (p._id || p.id) !== user?.id);
    const name = other?.name || "Unknown";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Messages</h1>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Conversations sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="space-y-1 p-4">
                {filteredConversations.map((conversation) => {
                  const other = conversation.participants.find(p => (p._id || p.id) !== user?.id);
                  const name = other?.name || "Unknown";
                  return (
                    <button
                      key={conversation.id}
                      onClick={() => setSelectedId(conversation.id)}
                      className={`w-full rounded-lg p-3 text-left transition-colors ${
                        selectedId === conversation.id
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-lg">
                            {name[0]?.toUpperCase() || "?"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">{name}</p>
                            <p className={`text-xs truncate ${
                              selectedId === conversation.id ? "opacity-80" : "text-muted-foreground"
                            }`}>
                              {conversation.lastMessage || "No messages yet"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat area */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedConversation ? (
            <>
              <CardHeader className="border-b py-3">
                <div className="flex items-center gap-3">
                  {(() => {
                    const other = selectedConversation.participants.find(p => (p._id || p.id) !== user?.id);
                    const name = other?.name || "Unknown";
                    return (
                      <>
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-lg">
                          {name[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-medium">{name}</p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </CardHeader>

              <ScrollArea ref={scrollRef} className="flex-1 overflow-hidden">
                <div className="space-y-4 p-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === user?.id ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs rounded-lg px-4 py-2 ${
                          message.senderId === user?.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm">{message.message}</p>
                        <p className={`mt-1 text-xs ${
                          message.senderId === user?.id ? "opacity-70" : "text-muted-foreground"
                        }`}>
                          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="rounded-lg bg-muted px-4 py-2">
                        <div className="flex gap-1">
                          <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce" />
                          <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce delay-100" />
                          <div className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce delay-200" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <CardContent className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSendMessage();
                    }}
                  />
                  <Button onClick={handleSendMessage} disabled={!messageInput.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex min-h-96 items-center justify-center">
              <p className="text-muted-foreground">Select a conversation to start chatting</p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
