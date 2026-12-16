import React from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Info,
  Pin,
  Search,
  X,
} from "lucide-react";
import type { Bot } from "../types";
import { Avatar } from "./Avatar";

interface ChatHeaderProps {
  bot: Bot;
  isTyping: boolean;
  isPinned: boolean;
  isProfileOpen: boolean;
  chatSearchOpen: boolean;
  chatSearchQuery: string;
  onBack: () => void;
  onTogglePin: () => void;
  onToggleProfile: () => void;
  onToggleChatSearch: () => void;
  onChatSearchChange: (q: string) => void;
}

export function ChatHeader({
  bot,
  isTyping,
  isPinned,
  isProfileOpen,
  chatSearchOpen,
  chatSearchQuery,
  onBack,
  onTogglePin,
  onToggleProfile,
  onToggleChatSearch,
  onChatSearchChange,
}: ChatHeaderProps) {
  return (
    <header className="shrink-0 bg-white dark:bg-[#17212B] border-b border-slate-200 dark:border-[#0E1621]">
      <div className="flex items-center justify-between gap-3 px-3 sm:px-4 h-14">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="md:hidden w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#232E3C] transition-colors cursor-pointer shrink-0"
            aria-label="Назад к списку ботов"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onToggleProfile}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
          >
            <Avatar
              name={bot.name}
              avatarUrl={bot.avatarUrl}
              color={bot.avatarColor}
              size="sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white truncate group-hover:text-[#3390EC] dark:group-hover:text-[#6AB3F3] transition-colors">
                  {bot.name}
                </h2>
                {bot.verified && (
                  <BadgeCheck className="w-4 h-4 text-[#3390EC] dark:text-[#6AB3F3] shrink-0" />
                )}
              </div>
              <p
                className={`text-[12.5px] truncate ${
                  isTyping
                    ? "text-[#3390EC] dark:text-[#6AB3F3] font-medium"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {isTyping ? (
                  "печатает ответ..."
                ) : (
                  <>
                    <span>бот</span>
                    <span aria-hidden="true"> · </span>
                    <span>@{bot.username}</span>
                  </>
                )}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleChatSearch}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              chatSearchOpen
                ? "bg-[#3390EC]/12 text-[#3390EC] dark:bg-[#5288C1]/20 dark:text-[#6AB3F3]"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#232E3C]"
            }`}
            aria-label="Поиск в диалоге"
            title="Поиск в диалоге"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onTogglePin}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isPinned
                ? "bg-[#3390EC]/12 text-[#3390EC] dark:bg-[#5288C1]/20 dark:text-[#6AB3F3]"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#232E3C]"
            }`}
            aria-label={isPinned ? "Открепить чат" : "Закрепить чат"}
            title={isPinned ? "Открепить чат" : "Закрепить чат"}
          >
            <Pin className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleProfile}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isProfileOpen
                ? "bg-[#3390EC]/12 text-[#3390EC] dark:bg-[#5288C1]/20 dark:text-[#6AB3F3]"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#232E3C]"
            }`}
            aria-label="Профиль бота"
            title="Профиль бота"
          >
            <Info className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {chatSearchOpen && (
        <div className="px-4 py-2 border-t border-slate-100 dark:border-[#0E1621] flex items-center gap-2 bg-slate-50/70 dark:bg-[#141D26]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={chatSearchQuery}
            onChange={(e) => onChatSearchChange(e.target.value)}
            placeholder="Найти сообщение в этом чате..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              onChatSearchChange("");
              onToggleChatSearch();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Закрыть поиск"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  );
}
