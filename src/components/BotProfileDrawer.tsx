import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Pin,
  Sliders,
  Trash2,
  X,
} from "lucide-react";
import type { Bot } from "../types";
import { Avatar } from "./Avatar";

interface BotProfileDrawerProps {
  bot: Bot;
  isPinned: boolean;
  messageCount: number;
  onClose: () => void;
  onRunCommand: (cmd: string) => void;
  onTogglePin: () => void;
  onClearHistory: () => void;
  onUpdatePrompt: (botId: string, newInstruction: string) => void;
  onDeleteBot?: (botId: string) => void;
}

export function BotProfileDrawer({
  bot,
  isPinned,
  messageCount,
  onClose,
  onRunCommand,
  onTogglePin,
  onClearHistory,
  onUpdatePrompt,
  onDeleteBot,
}: BotProfileDrawerProps) {
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [promptDraft, setPromptDraft] = useState(bot.systemInstruction);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setPromptDraft(bot.systemInstruction);
    setEditingPrompt(false);
    setSavedToast(false);
  }, [bot.id, bot.systemInstruction]);

  const handleSavePrompt = () => {
    if (!promptDraft.trim()) return;
    onUpdatePrompt(bot.id, promptDraft.trim());
    setEditingPrompt(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-30 w-full max-w-[340px] lg:static lg:w-[320px] shrink-0 bg-white dark:bg-[#17212B] border-l border-slate-200 dark:border-[#0E1621] flex flex-col shadow-xl lg:shadow-none">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-100 dark:border-[#0E1621]">
        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">
          О боте
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232E3C] cursor-pointer"
          aria-label="Закрыть профиль бота"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#0E1621]/70">
        {/* Identity Section */}
        <div className="p-5 flex flex-col items-center text-center">
          <Avatar
            name={bot.name}
            avatarUrl={bot.avatarUrl}
            color={bot.avatarColor}
            size="xl"
          />
          <div className="mt-3 flex items-center gap-1.5">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
              {bot.name}
            </h4>
            {bot.verified && (
              <BadgeCheck className="w-4 h-4 text-[#3390EC] dark:text-[#6AB3F3]" />
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span>@{bot.username}</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{messageCount} сообщ.</span>
          </p>
        </div>

        {/* Bio Section */}
        <div className="p-4 space-y-1.5">
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
            Описание
          </span>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {bot.about}
          </p>
        </div>

        {/* Commands Section */}
        {bot.commands.length > 0 && (
          <div className="p-4 space-y-2">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Команды
            </span>
            <div className="space-y-1">
              {bot.commands.map((cmd) => (
                <button
                  key={cmd.command}
                  type="button"
                  onClick={() => onRunCommand(cmd.command)}
                  className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-slate-50 dark:hover:bg-[#202B36] transition-colors flex flex-col cursor-pointer"
                >
                  <span className="font-mono text-[13px] font-medium text-[#2B7DE9] dark:text-[#6AB3F3]">
                    {cmd.command}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {cmd.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* System Prompt Customization */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Характер и инструкция
            </span>
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <Check className="w-3.5 h-3.5" />
                Сохранено
              </span>
            )}
          </div>

          {editingPrompt ? (
            <div className="space-y-2">
              <textarea
                rows={5}
                value={promptDraft}
                onChange={(e) => setPromptDraft(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-100 dark:bg-[#242F3D] text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSavePrompt}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#3390EC] hover:bg-[#2A7FD3] text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPromptDraft(bot.systemInstruction);
                    setEditingPrompt(false);
                  }}
                  className="py-1.5 px-3 rounded-lg bg-slate-100 dark:bg-[#242F3D] text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-200 dark:hover:bg-[#2E3C4E] transition-colors cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingPrompt(true)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#202B36] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Настроить характер бота</span>
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 space-y-1.5">
          <button
            type="button"
            onClick={onTogglePin}
            className="w-full px-3 py-2.5 rounded-lg text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#202B36] flex items-center gap-3 transition-colors cursor-pointer"
          >
            <Pin className="w-4 h-4 text-slate-400" />
            <span>{isPinned ? "Открепить чат" : "Закрепить чат"}</span>
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            className="w-full px-3 py-2.5 rounded-lg text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-3 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Очистить историю</span>
          </button>

          {bot.isCustom && onDeleteBot && (
            <button
              type="button"
              onClick={() => onDeleteBot(bot.id)}
              className="w-full px-3 py-2.5 rounded-lg text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-3 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Удалить этого бота</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
