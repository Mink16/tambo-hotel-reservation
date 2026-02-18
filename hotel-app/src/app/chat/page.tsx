"use client";

import { useState, useEffect, useRef } from "react";
import { TamboProvider, useTambo, useTamboThreadInput } from "@tambo-ai/react";
import { tamboComponents, tamboTools } from "@/lib/tambo";
import { MessageThread } from "@/components/tambo/message-thread";
import { MessageInput } from "@/components/tambo/message-input";
import { ThreadSidebar } from "@/components/tambo/thread-sidebar";
import {
  Hotel,
  CalendarCheck,
  BedDouble,
  BarChart3,
  PanelLeft,
} from "lucide-react";

const TAMBO_API_KEY = process.env.NEXT_PUBLIC_TAMBO_API_KEY ?? "";
const TAMBO_API_URL = process.env.NEXT_PUBLIC_TAMBO_API_URL;
const STORAGE_KEY = "hotel-admin-current-thread-id";

const suggestions = [
  { icon: CalendarCheck, text: "今日のチェックイン一覧を表示して" },
  { icon: BedDouble, text: "3月1日〜3日の空室を確認して" },
  { icon: BarChart3, text: "予約統計を表示して" },
];

function SuggestionButton({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  const { setValue, submit } = useTamboThreadInput();

  const handleClick = () => {
    setValue(text);
    setTimeout(() => submit(), 0);
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-colors"
    >
      <Icon className="w-4 h-4" />
      {text}
    </button>
  );
}

function ThreadRestorer() {
  const { switchThread, currentThreadId } = useTambo();
  const restoredRef = useRef(false);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;

    const savedId = localStorage.getItem(STORAGE_KEY);
    if (savedId && savedId !== currentThreadId) {
      switchThread(savedId);
    }
  }, [switchThread, currentThreadId]);

  return null;
}

function ChatContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { messages } = useTambo();

  return (
    <div className="flex h-screen bg-gray-50">
      <ThreadRestorer />

      {/* Sidebar */}
      <ThreadSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white border-b px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
            title="チャット履歴を開く"
          >
            <PanelLeft className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Hotel className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-800">ホテル予約管理</h1>
            <p className="text-xs text-gray-500">
              AIアシスタントに予約の検索・管理を依頼できます
            </p>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          <MessageThread />

          {/* Suggestions (shown only when no messages) */}
          {messages.length === 0 && (
            <div className="mt-8 flex flex-col items-center gap-4">
              <p className="text-sm text-gray-400">
                以下のような質問ができます
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestions.map((s, i) => (
                  <SuggestionButton key={i} icon={s.icon} text={s.text} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t">
          <div className="max-w-3xl mx-auto">
            <MessageInput />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <TamboProvider
      apiKey={TAMBO_API_KEY}
      tamboUrl={TAMBO_API_URL}
      userKey="hotel-admin"
      components={tamboComponents}
      tools={tamboTools}
    >
      <ChatContent />
    </TamboProvider>
  );
}
