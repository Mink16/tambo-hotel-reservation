"use client";

import { useTamboThreadInput } from "@tambo-ai/react";
import { Send } from "lucide-react";
import { useRef, useEffect } from "react";

export function MessageInput() {
  const { value, setValue, submit, isDisabled, isPending } = useTamboThreadInput();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (!value.trim() || isDisabled) return;
    submit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 border rounded-lg p-2 bg-white">
      <textarea
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="メッセージを入力..."
        disabled={isDisabled}
        rows={1}
        className="flex-1 resize-none border-0 outline-none text-sm p-2 bg-transparent disabled:opacity-50"
        style={{ minHeight: "40px", maxHeight: "120px" }}
      />
      <button
        onClick={handleSubmit}
        disabled={!value.trim() || isDisabled || isPending}
        className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Send className="w-4 h-4" />
      </button>
    </div>
  );
}
