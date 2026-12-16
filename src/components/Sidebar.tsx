import React, { useState } from "react";
import {
  BadgeCheck,
  Menu,
  Moon,
  Pin,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import type { Bot, BotChatState, BotFolder } from "../types";
import { Avatar } from "./Avatar";
import { extractInlineButtons } from "../utils/markdown";

interface SidebarProps {
  bots: Bot[];
  chatStates: Record<string, BotChatState>;
  activeBotId: string | null;
  typingBotIds: Record<string, boolean>;
  searchQuery: string;
  activeFolder: BotFolder;
  theme: "light" | "dark";
  onSelectBot: (botId: string) => void;
  onSearchChange: (q: string) => void;
  onFolderChange: (folder: BotFolder) => void;
  onToggleTheme: () => void;
  onOpenCreateBot: () => void;
}

const FOLDERS: { id: BotFolder; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "work", label: "Работа" },
  { id: "study", label: "Жизнь" },
  { id: "games", label: "Игры" },
  { id: "custom", label: "Мои" },
];

function formatChatTime(ts?: number): string {
  if (!ts) return "";
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function Sidebar({
  bots,
  chatStates,
  activeBotId,
  typingBotIds,
  searchQuery,
  activeFolder,
  theme,
  onSelectBot,
  onSearchChange,
  onFolderChange,
  onToggleTheme,
  onOpenCreateBot,
}: SidebarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBots = bots
    .filter((bot) => {
      if (activeFolder === "custom" && !bot.isCustom) return false;
      if (
        activeFolder !== "all" &&
        activeFolder !== "custom" &&
        bot.folder !== activeFolder
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const inBotMeta =
        bot.name.toLowerCase().includes(normalizedQuery) ||
        bot.username.toLowerCase().includes(normalizedQuery) ||
        bot.description.toLowerCase().includes(normalizedQuery);
      if (inBotMeta) return true;
      const msgs = chatStates[bot.id]?.messages || [];
      return msgs.some((m) => m.text.toLowerCase().includes(normalizedQuery));
    })
    .sort((a, b) => {
      const stateA = chatStates[a.id];
      const stateB = chatStates[b.id];
      const pinA = stateA?.pinned ? 1 : 0;
      const pinB = stateB?.pinned ? 1 : 0;
      if (pinA !== pinB) return pinB - pinA;

      const lastA = stateA?.messages[stateA.messages.length - 1]?.timestamp || 0;
      const lastB = stateB?.messages[stateB.messages.length - 1]?.timestamp || 0;
      return lastB - lastA;
    });

  return (
    <aside className="flex flex-col h-full w-full md:w-[340px] lg:w-[360px] shrink-0 bg-white dark:bg-[#17212B] border-r border-slate-200 dark:border-[#0E1621]">
      {/* Top Bar */}
      <div className="relative flex items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-100 dark:border-[#0E1621]/80">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#232E3C] transition-colors cursor-pointer shrink-0"
            aria-label="Меню"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1
            className="text-[18px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate"
            style={{ fontFamily: "var(--font-display)" }}
          >
            BotGram
          </h1>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#232E3C] transition-colors cursor-pointer"
            aria-label={
              theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"
            }
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          >
            {theme === "dark" ? (
              <Sun className="w-[18px] h-[18px]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenCreateBot}
            className="h-10 px-3 rounded-lg inline-flex items-center gap-1.5 text-[13px] font-medium bg-[#3390EC] hover:bg-[#2A7FD3] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Создать бота</span>
          </button>
        </div>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div className="absolute left-3 top-14 z-30 w-60 rounded-xl bg-white dark:bg-[#1E2C3A] border border-slate-200 dark:border-slate-700/70 shadow-lg py-1.5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenCreateBot();
              }}
              className="w-full px-4 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#273849] flex items-center gap-3 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#3390EC]" />
              <span>Создать нового бота</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onToggleTheme();
              }}
              className="w-full px-4 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#273849] flex items-center gap-3 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-500" />
              )}
              <span>
                {theme === "dark" ? "Дневная тема" : "Ночная тема"}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск ботов и сообщений..."
            className="w-full h-10 pl-10 pr-9 rounded-lg bg-slate-100 dark:bg-[#242F3D] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40 transition-shadow"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Очистить поиск"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Folders / Filter Tabs */}
      <div className="flex items-center gap-1 px-3 pb-2 border-b border-slate-100 dark:border-[#0E1621]/80 overflow-x-auto">
        {FOLDERS.map((folder) => {
          const isActive = activeFolder === folder.id;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => onFolderChange(folder.id)}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-[#3390EC]/12 text-[#2B7DE9] dark:bg-[#5288C1]/20 dark:text-[#6AB3F3]"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#232E3C]"
              }`}
            >
              {folder.label}
            </button>
          );
        })}
      </div>

      {/* Bot Chat List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100/70 dark:divide-[#0E1621]/50">
        {filteredBots.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Боты не найдены
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Попробуйте изменить запрос или создайте собственного бота.
            </p>
            <button
              type="button"
              onClick={onOpenCreateBot}
              className="mt-4 px-4 py-2 rounded-lg text-xs font-medium bg-[#3390EC] text-white hover:bg-[#2A7FD3] transition-colors cursor-pointer"
            >
              Создать бота
            </button>
          </div>
        ) : (
          filteredBots.map((bot) => {
            const state = chatStates[bot.id];
            const messages = state?.messages || [];
            const lastMsg = messages[messages.length - 1];
            const isActive = bot.id === activeBotId;
            const isTyping = Boolean(typingBotIds[bot.id]);
            const unreadCount = state?.unreadCount || 0;
            const isPinned = Boolean(state?.pinned);

            const previewRaw = lastMsg
              ? extractInlineButtons(lastMsg.text).cleanText.replace(/\s+/g, " ")
              : bot.description;

            return (
              <button
                key={bot.id}
                type="button"
                onClick={() => onSelectBot(bot.id)}
                className={`w-full px-3 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#3390EC] text-white dark:bg-[#2B5278]"
                    : "hover:bg-slate-50 dark:hover:bg-[#202B36]"
                }`}
              >
                <Avatar
                  name={bot.name}
                  avatarUrl={bot.avatarUrl}
                  color={bot.avatarColor}
                  size="md"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <span
                        className={`text-[14.5px] font-semibold truncate ${
                          isActive
                            ? "text-white"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {bot.name}
                      </span>
                      {bot.verified && (
                        <BadgeCheck
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? "text-white/90"
                              : "text-[#3390EC] dark:text-[#6AB3F3]"
                          }`}
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[11.5px] tabular-nums ${
                          isActive
                            ? "text-white/80"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {formatChatTime(lastMsg?.timestamp)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={`text-[13px] truncate ${
                        isTyping
                          ? isActive
                            ? "text-white font-medium"
                            : "text-[#3390EC] dark:text-[#6AB3F3] font-medium"
                          : isActive
                          ? "text-white/85"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isTyping
                        ? "печатает..."
                        : lastMsg?.role === "user"
                        ? `Вы: ${previewRaw || "Фото"}`
                        : previewRaw || `@${bot.username}`}
                    </p>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isPinned && (
                        <Pin
                          className={`w-3.5 h-3.5 ${
                            isActive
                              ? "text-white/80"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        />
                      )}
                      {unreadCount > 0 && !isActive && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#3390EC] dark:bg-[#5288C1] text-white text-[11px] font-semibold tabular-nums flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
