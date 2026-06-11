import { Sparkles, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}>
      <Avatar className="h-8 w-8 shrink-0 border border-kundali-border">
        <AvatarFallback
          className={cn(
            "bg-kundali-card",
            isUser ? "text-kundali-amethyst" : "text-kundali-gold"
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          "max-w-[80%] rounded-2xl border px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
          isUser
            ? "border-kundali-amethyst/30 bg-kundali-amethyst/15 text-kundali-text"
            : "border-kundali-border bg-kundali-card text-kundali-text"
        )}
      >
        {message.content}
        {isStreaming && (
          <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-kundali-gold align-middle" />
        )}
      </div>
    </div>
  );
}
