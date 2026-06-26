"use client";

type Message = {
  role: "user" | "assistant";
  content: string;
  id: string;
};

type Props = {
  message: Message;
  isLast: boolean;
  onRegenerate?: () => void;
};

export default function ChatBubble({ message, isLast, onRegenerate }: Props) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-2`}>
      {!isUser && (
        <div className="flex-shrink-0 mr-2 mt-1">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-lg">
            📚
          </span>
        </div>
      )}

      <div
        className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-gray-100 text-gray-800 rounded-bl-sm"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>

      {isUser && (
        <div className="flex-shrink-0 ml-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 text-white text-sm">
            U
          </span>
        </div>
      )}

      {isLast && !isUser && onRegenerate && (
        <button
          onClick={onRegenerate}
          className="ml-2 text-xs text-gray-400 hover:text-blue-500 transition self-end"
          title="Regenerate response"
        >
          ↻
        </button>
      )}
    </div>
  );
}
