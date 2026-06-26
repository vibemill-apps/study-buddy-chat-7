"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { systemPrompt, starterMessages, suggestedPrompts } from "@/lib/data";
import ChatBubble from "@/lib/components/ChatBubble";
import InputBar from "@/lib/components/InputBar";
import TypingIndicator from "@/lib/components/TypingIndicator";

type Message = {
  role: "user" | "assistant";
  content: string;
  id: string;
};

let messageIdCounter = 0;

function nextId(): string {
  return `msg-${++messageIdCounter}`;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    ...starterMessages.map((m) => ({ ...m, id: nextId() })),
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastUserMessageRef = useRef<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Build conversation history for the AI
  const buildMessagesForAI = (userMsg: string) => {
    const history = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    return [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: userMsg },
    ];
  };

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return;
      setError(null);
      const userMsg: Message = { role: "user", content: text.trim(), id: nextId() };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      lastUserMessageRef.current = text.trim();
      setLoading(true);

      try {
        const response = await fetch("https://api.llm7.io/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: buildMessagesForAI(text.trim()),
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const replyContent =
          data.choices?.[0]?.message?.content ||
          "Sorry, I couldn't generate a response. Please try again.";

        const assistantMsg: Message = {
          role: "assistant",
          content: replyContent,
          id: nextId(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        console.error("AI fetch error:", err);
        setError("Something went wrong. Please try again.");
        // Optionally add an error message to the chat
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "😅 Oops, I hit a glitch. Could you rephrase that?",
            id: nextId(),
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [messages, loading]
  );

  const handleSend = () => {
    if (input.trim()) sendMessage(input);
  };

  const handleSuggested = (prompt: string) => {
    sendMessage(prompt);
  };

  const handleRegenerate = () => {
    if (messages.length < 2 || loading) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role !== "assistant") return;
    // Remove last assistant message
    setMessages((prev) => prev.slice(0, -1));
    // Resend last user message
    const lastUser = lastUserMessageRef.current;
    if (lastUser) {
      sendMessage(lastUser);
    }
  };

  const handleNewChat = () => {
    setMessages([
      ...starterMessages.map((m) => ({ ...m, id: nextId() })),
    ]);
    setError(null);
    setLoading(false);
    lastUserMessageRef.current = "";
  };

  const lastMessageIsAssistant =
    messages.length > 0 && messages[messages.length - 1].role === "assistant";

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b bg-white shadow-sm">
        <span className="text-2xl" role="img" aria-label="study buddy">
          📚
        </span>
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-900">Study Buddy</h1>
          <p className="text-sm text-gray-500">
            Your peer tutor for tough concepts
          </p>
        </div>
        <button
          onClick={handleNewChat}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
        >
          New Chat
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, idx) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isLast={idx === messages.length - 1}
            onRegenerate={
              idx === messages.length - 1 && lastMessageIsAssistant
                ? handleRegenerate
                : undefined
            }
          />
        ))}
        {loading && <TypingIndicator />}
        {error && !loading && (
          <div className="text-center text-sm text-red-500 py-2">{error}</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t bg-white px-4 py-3">
        <InputBar
          value={input}
          onChange={setInput}
          onSend={handleSend}
          onSuggested={handleSuggested}
          disabled={loading}
          suggestedPrompts={suggestedPrompts}
        />
      </div>
    </div>
  );
}
// not sure why
// not sure why
// trying
// adjust
