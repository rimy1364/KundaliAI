"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble, type ChatMessage } from "./MessageBubble";
import { SuggestedQuestions } from "./SuggestedQuestions";

interface ChatInterfaceProps {
  kundaliId: string;
  initialMessages?: ChatMessage[];
}

export function ChatInterface({ kundaliId, initialMessages = [] }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = scrollRef.current?.querySelector("[data-radix-scroll-area-viewport]");
    viewport?.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage(question: string) {
    const trimmed = question.trim();
    if (!trimmed || isStreaming) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kundaliId, question: trimmed, history }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to get a response");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessage.id ? { ...m, content: m.content + chunk } : m
          )
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessage.id
            ? { ...m, content: "Something went wrong. Please try again." }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <ScrollArea ref={scrollRef} className="flex-1 px-1">
        <div className="space-y-4 py-4">
          {messages.length === 0 ? (
            <div className="space-y-4 py-8 text-center">
              <p className="font-display text-lg text-kundali-text">
                Ask anything about your birth chart
              </p>
              <p className="mx-auto max-w-md text-sm text-kundali-muted">
                Your AI astrologer has read your full Kundali — planetary positions, dashas, yogas
                and doshas — and is ready to answer.
              </p>
              <div className="mx-auto max-w-2xl">
                <SuggestedQuestions onSelect={(q) => void sendMessage(q)} disabled={isStreaming} />
              </div>
            </div>
          ) : (
            messages.map((message, i) => (
              <MessageBubble
                key={message.id}
                message={message}
                isStreaming={isStreaming && i === messages.length - 1 && message.role === "assistant"}
              />
            ))
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-kundali-border pt-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your career, relationships, dasha periods..."
          rows={1}
          className="min-h-10 resize-none border-kundali-border bg-kundali-card text-kundali-text placeholder:text-kundali-muted"
          disabled={isStreaming}
        />
        <Button type="submit" size="icon" disabled={isStreaming || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
