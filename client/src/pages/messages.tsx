import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import type { Message, User } from "@shared/schema";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type MessageWithUser = Message & { sender: User; receiver: User };
type Conversation = {
  user: User;
  lastMessage: MessageWithUser;
  unreadCount: number;
};

export default function Messages() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1]);
  const selectedUserId = searchParams.get("user");

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      <ConversationsList selectedUserId={selectedUserId} />
      {selectedUserId ? (
        <ChatView userId={selectedUserId} />
      ) : (
        <div className="flex-1 flex items-center justify-center bg-muted/20">
          <div className="text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Select a conversation</h3>
            <p className="text-muted-foreground">Choose a musician to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationsList({ selectedUserId }: { selectedUserId: string | null }) {
  const { data: conversations, isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/messages/conversations"],
  });

  if (isLoading) {
    return (
      <div className="w-80 border-r border-border p-4">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground mx-auto" />
      </div>
    );
  }

  return (
    <div className="w-80 border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-lg">Messages</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        {!conversations || conversations.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No conversations yet
          </div>
        ) : (
          conversations.map((conv) => (
            <Link key={conv.user.id} href={`/messages?user=${conv.user.id}`}>
              <div
                className={`p-4 border-b border-border cursor-pointer hover-elevate transition-colors ${
                  selectedUserId === conv.user.id ? "bg-muted" : ""
                }`}
                data-testid={`conversation-${conv.user.id}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={conv.user.avatarUrl || undefined} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {conv.user.displayName[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold truncate">{conv.user.displayName}</p>
                      {conv.unreadCount > 0 && (
                        <span className="flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {conv.lastMessage.content}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

function ChatView({ userId }: { userId: string }) {
  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/auth/me"] });
  const { data: otherUser } = useQuery<User>({ queryKey: ["/api/users", userId] });
  const { data: messages } = useQuery<MessageWithUser[]>({
    queryKey: ["/api/messages", userId],
  });

  const [newMessage, setNewMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMutation = useMutation({
    mutationFn: (content: string) =>
      apiRequest("POST", "/api/messages", {
        receiverId: userId,
        content,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
      setNewMessage("");
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!otherUser) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Link href={`/musicians/${otherUser.id}`}>
            <Avatar className="h-10 w-10 cursor-pointer">
              <AvatarImage src={otherUser.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {otherUser.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div>
            <Link href={`/musicians/${otherUser.id}`}>
              <p className="font-semibold hover:underline cursor-pointer">{otherUser.displayName}</p>
            </Link>
            <p className="text-sm text-muted-foreground">@{otherUser.username}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!messages || messages.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message) => {
            const isCurrentUser = message.senderId === currentUser?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                data-testid={`message-${message.id}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                    isCurrentUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (newMessage.trim()) {
              sendMutation.mutate(newMessage);
            }
          }}
          className="flex gap-2"
        >
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={sendMutation.isPending}
            data-testid="input-message"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!newMessage.trim() || sendMutation.isPending}
            data-testid="button-send"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
