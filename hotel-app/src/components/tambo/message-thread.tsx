"use client";

import { useTambo } from "@tambo-ai/react";
import { Bot, User } from "lucide-react";

export function MessageThread() {
  const { messages, isStreaming } = useTambo();

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => {
        const isUser = message.role === "user";
        return (
          <div key={message.id} className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
            {!isUser && (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-blue-600" />
              </div>
            )}
            <div className={`max-w-[80%] space-y-2 ${isUser ? "order-first" : ""}`}>
              {message.content.map((content, idx) => {
                if (content.type === "text") {
                  return (
                    <div
                      key={idx}
                      className={`rounded-lg px-4 py-2 ${
                        isUser
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      <p className="whitespace-pre-wrap text-sm">{content.text}</p>
                    </div>
                  );
                }
                if (content.type === "component" && "renderedComponent" in content && content.renderedComponent) {
                  return (
                    <div key={idx} className="my-2">
                      {content.renderedComponent}
                    </div>
                  );
                }
                if (content.type === "tool_use") {
                  return (
                    <div key={idx} className="text-xs text-gray-400 italic">
                      {content.statusMessage ?? `${content.name} を実行中...`}
                    </div>
                  );
                }
                return null;
              })}
            </div>
            {isUser && (
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            )}
          </div>
        );
      })}
      {isStreaming && (
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-blue-600" />
          </div>
          <div className="bg-gray-100 rounded-lg px-4 py-2">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
