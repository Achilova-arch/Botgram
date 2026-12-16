import React, { useState } from "react";
import { X } from "lucide-react";
import type { Bot, BotFolder } from "../types";

interface CreateBotModalProps {
  onClose: () => void;
  onCreate: (bot: Bot) => void;
}

const AVATAR_COLORS = [
  "#3390EC",
  "#4F46E5",
  "#059669",
  "#D97706",
  "#DC2626",
  "#7C3AED",
  "#0D9488",
];

const FOLDER_OPTIONS: { id: Exclude<BotFolder, "all">; label: string }[] = [
  { id: "custom", label: "Мои боты" },
  { id: "work", label: "Работа" },
  { id: "study", label: "Жизнь" },
  { id: "games", label: "Игры" },
];

export function CreateBotModal({ onClose, onCreate }: CreateBotModalProps) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [description, setDescription] = useState("");
  const [systemInstruction, setSystemInstruction] = useState("");
  const [folder, setFolder] = useState<Exclude<BotFolder, "all">>("custom");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanUser = username.trim().replace(/^@/, "").replace(/\s+/g, "");
    const cleanPrompt = systemInstruction.trim();

    if (!cleanName) {
      setError("Введите имя бота.");
      return;
    }
    if (!cleanPrompt) {
      setError("Опишите характер или роль бота.");
      return;
    }

    const finalUsername =
      cleanUser ||
      `CustomBot_${Math.random().toString(36).slice(2, 6)}`;

    const newBot: Bot = {
      id: `custom_${Date.now()}`,
      name: cleanName,
      username: finalUsername.endsWith("Bot") || finalUsername.endsWith("bot")
        ? finalUsername
        : `${finalUsername}Bot`,
      description: description.trim() || "Персональный AI-бот",
      about:
        description.trim() ||
        "Пользовательский бот, созданный в конструкторе BotGram.",
      folder,
      avatarColor,
      isCustom: true,
      pinned: false,
      welcomeText: `Привет! Я ${cleanName}. Чем помочь?`,
      systemInstruction: cleanPrompt,
      commands: [
        { command: "/start", description: "Запустить бота" },
        { command: "/help", description: "Что умеет этот бот" },
      ],
    };

    onCreate(newBot);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17212B] border border-slate-200 dark:border-slate-700/70 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#0E1621] flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Создать нового бота
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#232E3C] cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Имя бота
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Например: Фитнес-тренер"
                className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-[#242F3D] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                @username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="FitnessCoachBot"
                className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-[#242F3D] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Краткое описание
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Программы тренировок и подсчёт калорий"
              className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-[#242F3D] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Папка в списке чатов
            </label>
            <div className="flex flex-wrap gap-1.5">
              {FOLDER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFolder(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    folder === opt.id
                      ? "bg-[#3390EC] text-white"
                      : "bg-slate-100 dark:bg-[#242F3D] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#2E3B4D]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Цвет аватара
            </label>
            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                    avatarColor === color
                      ? "ring-2 ring-offset-2 ring-[#3390EC] dark:ring-offset-[#17212B] scale-110"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Выбрать цвет ${color}`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Характер и инструкции (System Prompt)
            </label>
            <textarea
              rows={4}
              value={systemInstruction}
              onChange={(e) => {
                setSystemInstruction(e.target.value);
                setError("");
              }}
              placeholder="Например: Ты опытный фитнес-тренер. Составляешь короткие планы тренировок для дома, считаешь КБЖУ и поддерживаешь мотивацию."
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-[#242F3D] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#242F3D] transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl text-sm font-medium bg-[#3390EC] hover:bg-[#2A7FD3] text-white transition-colors cursor-pointer"
            >
              Создать бота
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
