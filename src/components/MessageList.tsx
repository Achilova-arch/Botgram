import React, { useEffect, useRef } from "react";
import { AlertCircle, CheckCheck, RefreshCw } from "lucide-react";
import type { Bot, ChatMessage } from "../types";
import { extractInlineButtons, MessageMarkdown } from "../utils/markdown";
import { Avatar } from "./Avatar";

interface MessageListProps {
  bot: Bot;
  messages: ChatMessage[];
  isTyping: boolean;
  searchQuery: string;
  onStartBot: () => void;
  onQuickAction: (text: string) => void;
  onCommandClick: (command: string) => void;
  onRetryMessage: (message: ChatMessage) => void;
}

function formatMessageTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateLabel(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) return "Сегодня";

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
}

export function MessageList({
  bot,
  messages,
  isTyping,
  searchQuery,
  onStartBot,
  onQuickAction,
  onCommandClick,
  onRetryMessage,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping, messages[messages.length - 1]?.text]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMessages = normalizedQuery
    ? messages.filter((m) => m.text.toLowerCase().includes(normalizedQuery))
    : messages;

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 flex items-center justify-center">
        <div className="w-full max-w-sm rounded-2xl bg-white/95 dark:bg-[#17212B]/95 border border-slate-200/80 dark:border-slate-700/60 p-6 text-center shadow-sm">
          <div className="flex justify-center mb-4">
            <Avatar
              name={bot.name}
              avatarUrl={bot.avatarUrl}
              color={bot.avatarColor}
              size="xl"
            />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Что умеет {bot.name}?
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {bot.welcomeText || bot.about}
          </p>
          <button
            type="button"
            onClick={onStartBot}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#3390EC] hover:bg-[#2A7FD3] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Запустить /start
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4">
      <div className="max-w-3xl mx-auto space-y-2.5">
        {visibleMessages.length === 0 && normalizedQuery ? (
          <div className="py-12 text-center">
            <span className="inline-block px-3.5 py-1.5 rounded-xl bg-black/20 dark:bg-black/40 text-white text-xs">
              Совпадений не найдено
            </span>
          </div>
        ) : (
          visibleMessages.map((msg, index) => {
            const prevMsg = visibleMessages[index - 1];
            const showDate =
              !prevMsg ||
              new Date(prevMsg.timestamp).toDateString() !==
                new Date(msg.timestamp).toDateString();

            const isUser = msg.role === "user";
            const { cleanText, inlineButtons } = isUser
              ? { cleanText: msg.text, inlineButtons: [] }
              : extractInlineButtons(msg.text);

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <div className="flex justify-center py-2">
                    <span className="px-3 py-1 rounded-full bg-slate-900/20 dark:bg-[#1E2C3A]/85 text-white text-[12px] font-medium">
                      {formatDateLabel(msg.timestamp)}
                    </span>
                  </div>
                )}

                <div
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[76%] rounded-2xl px-3.5 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.08)] ${
                      isUser
                        ? "bg-[#EEFFDE] dark:bg-[#2B5278] text-slate-900 dark:text-slate-50 rounded-br-sm"
                        : "bg-white dark:bg-[#182533] text-slate-900 dark:text-slate-100 rounded-bl-sm"
                    }`}
                  >
                    {msg.imageDataUrl && (
                      <div className="mb-2 overflow-hidden rounded-xl border border-black/5 dark:border-white/10">
                        <img
                          src={msg.imageDataUrl}
                          alt="Прикреплённое изображение"
                          className="max-h-72 w-auto object-contain bg-black/5"
                        />
                      </div>
                    )}

                    {msg.status === "error" ? (
                      <div className="flex items-start gap-2 text-rose-600 dark:text-rose-400 text-sm">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <div className="space-y-2">
                          <p>{msg.errorText || "Ошибка ответа от бота"}</p>
                          <button
                            type="button"
                            onClick={() => onRetryMessage(msg)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-medium hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Повторить</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <MessageMarkdown
                        text={cleanText}
                        onCommandClick={onCommandClick}
                      />
                    )}

                    <div
                      className={`mt-1 flex items-center justify-end gap-1 text-[11px] tabular-nums select-none ${
                        isUser
                          ? "text-emerald-700/70 dark:text-sky-200/70"
                          : "text-slate-400 dark:text-slate-400/80"
                      }`}
                    >
                      <span>{formatMessageTime(msg.timestamp)}</span>
                      {isUser && <CheckCheck className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  {/* Telegram-style Inline Keyboard Buttons attached below bot bubble */}
                  {!isUser && inlineButtons.length > 0 && (
                    <div className="mt-1.5 max-w-[88%] sm:max-w-[76%] flex flex-wrap gap-1.5">
                      {inlineButtons.map((btnLabel, btnIdx) => (
                        <button
                          key={btnIdx}
                          type="button"
                          onClick={() => onQuickAction(btnLabel)}
                          className="px-3.5 py-2 rounded-xl bg-white/85 dark:bg-[#1E2C3A]/90 hover:bg-white dark:hover:bg-[#273849] text-[#2B7DE9] dark:text-[#6AB3F3] text-[13px] font-medium border border-slate-200/80 dark:border-slate-700/70 shadow-xs transition-colors cursor-pointer"
                        >
                          {btnLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })
        )}

        {isTyping &&
          (!messages[messages.length - 1] ||
            messages[messages.length - 1].role === "user" ||
            messages[messages.length - 1].text.length === 0) && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-bl-sm bg-white dark:bg-[#182533] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" />
                </div>
              </div>
            </div>
          )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
