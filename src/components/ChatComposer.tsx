import React, { useRef, useState } from "react";
import { Paperclip, Send, Slash, Square, X } from "lucide-react";
import type { BotCommand } from "../types";

export interface ComposerAttachment {
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}

interface ChatComposerProps {
  commands: BotCommand[];
  isStreaming: boolean;
  onSend: (text: string, attachment?: ComposerAttachment) => void;
  onStopStreaming: () => void;
}

export function ChatComposer({
  commands,
  isStreaming,
  onSend,
  onStopStreaming,
}: ChatComposerProps) {
  const [text, setText] = useState("");
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [attachment, setAttachment] = useState<ComposerAttachment | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const adjustHeight = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isStreaming) return;
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;

    onSend(trimmed, attachment || undefined);
    setText("");
    setAttachment(null);
    setCommandsOpen(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] || "";
      setAttachment({
        dataUrl,
        base64,
        mimeType: file.type,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSelectCommand = (cmd: string) => {
    setCommandsOpen(false);
    onSend(cmd);
  };

  const canSend = (text.trim().length > 0 || attachment !== null) && !isStreaming;

  return (
    <div className="shrink-0 relative bg-white dark:bg-[#17212B] border-t border-slate-200 dark:border-[#0E1621] px-3 sm:px-4 py-2.5">
      {/* Telegram Bot Commands Menu Popover */}
      {commandsOpen && commands.length > 0 && (
        <div className="absolute left-3 sm:left-4 bottom-full mb-2 w-80 max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-[#1E2C3A] border border-slate-200 dark:border-slate-700/70 shadow-xl overflow-hidden z-20">
          <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Команды бота
            </span>
            <button
              type="button"
              onClick={() => setCommandsOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Закрыть меню команд"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/40">
            {commands.map((item) => (
              <button
                key={item.command}
                type="button"
                onClick={() => handleSelectCommand(item.command)}
                className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-[#273849] transition-colors flex items-baseline gap-2.5 cursor-pointer"
              >
                <span className="font-mono text-[13px] font-medium text-[#2B7DE9] dark:text-[#6AB3F3] shrink-0">
                  {item.command}
                </span>
                <span className="text-[13px] text-slate-600 dark:text-slate-300 truncate">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Attachment Preview */}
      {attachment && (
        <div className="max-w-3xl mx-auto mb-2 flex items-center gap-3 p-2 rounded-xl bg-slate-100 dark:bg-[#232E3C]">
          <img
            src={attachment.dataUrl}
            alt={attachment.name}
            className="w-12 h-12 rounded-lg object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
              {attachment.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Изображение готово к отправке
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
            aria-label="Удалить вложение"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto flex items-end gap-2"
      >
        {/* Slash Commands Button (Telegram Style) */}
        <button
          type="button"
          onClick={() => setCommandsOpen((prev) => !prev)}
          className={`h-10 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            commandsOpen
              ? "bg-[#3390EC] text-white"
              : "bg-slate-100 dark:bg-[#242F3D] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#2C394A]"
          }`}
          title="Команды бота"
        >
          <Slash className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Меню</span>
        </button>

        {/* Attachment Button */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#242F3D] transition-colors shrink-0 cursor-pointer"
          aria-label="Прикрепить изображение"
          title="Прикрепить изображение"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Message Input */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            adjustHeight(e.target);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Написать боту..."
          className="flex-1 min-h-[40px] max-h-36 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#242F3D] text-[14.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#3390EC]/40"
        />

        {/* Send / Stop Button */}
        {isStreaming ? (
          <button
            type="button"
            onClick={onStopStreaming}
            className="w-10 h-10 rounded-xl bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Остановить генерацию"
            title="Остановить"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
              canSend
                ? "bg-[#3390EC] hover:bg-[#2A7FD3] text-white cursor-pointer"
                : "bg-slate-100 dark:bg-[#242F3D] text-slate-400 dark:text-slate-600 cursor-not-allowed"
            }`}
            aria-label="Отправить сообщение"
          >
            <Send className="w-[18px] h-[18px]" />
          </button>
        )}
      </form>
    </div>
  );
}
