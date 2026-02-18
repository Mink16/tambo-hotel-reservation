"use client";

import { useTambo, useTamboThreadList } from "@tambo-ai/react";
import { MessageCircle, Plus, PanelLeftClose } from "lucide-react";

const STORAGE_KEY = "hotel-admin-current-thread-id";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  if (diffDays === 1) return "昨日";
  if (diffDays < 7) return `${diffDays}日前`;
  return date.toLocaleDateString("ja-JP", {
    month: "short",
    day: "numeric",
  });
}

interface ThreadSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThreadSidebar({ isOpen, onClose }: ThreadSidebarProps) {
  const { currentThreadId, switchThread, startNewThread } = useTambo();
  const { data, isLoading } = useTamboThreadList({ limit: 50 });

  const handleNewThread = () => {
    const newId = startNewThread();
    localStorage.setItem(STORAGE_KEY, newId);
  };

  const handleSwitchThread = (threadId: string) => {
    switchThread(threadId);
    localStorage.setItem(STORAGE_KEY, threadId);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static z-30 top-0 left-0 h-full
          w-72 bg-white border-r flex flex-col
          transition-transform duration-200 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:hidden"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b">
          <h2 className="font-semibold text-sm text-gray-700">チャット履歴</h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100 text-gray-500"
            title="サイドバーを閉じる"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* New chat button */}
        <div className="p-3">
          <button
            onClick={handleNewThread}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新しいチャット
          </button>
        </div>

        {/* Thread list */}
        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="p-4 text-center text-sm text-gray-400">
              読み込み中...
            </div>
          )}
          {data?.threads && data.threads.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-400">
              チャット履歴はありません
            </div>
          )}
          {data?.threads?.map((thread) => {
            const isActive = thread.id === currentThreadId;
            return (
              <button
                key={thread.id}
                onClick={() => handleSwitchThread(thread.id)}
                className={`
                  w-full text-left px-3 py-3 flex items-start gap-3
                  transition-colors border-l-2
                  ${
                    isActive
                      ? "bg-blue-50 border-l-blue-600"
                      : "border-l-transparent hover:bg-gray-50"
                  }
                `}
              >
                <MessageCircle
                  className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                    isActive ? "text-blue-600" : "text-gray-400"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm truncate ${
                      isActive
                        ? "font-medium text-blue-900"
                        : "text-gray-700"
                    }`}
                  >
                    {thread.name || "新しいチャット"}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDate(thread.updatedAt)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
