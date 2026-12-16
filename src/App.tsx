import React, { useEffect, useRef, useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import type { Bot, BotChatState, BotFolder, ChatMessage } from "./types";
import {
  createInitialChatStates,
  DEFAULT_BOTS,
} from "./data/defaultBots";
import { Sidebar } from "./components/Sidebar";
import { ChatHeader } from "./components/ChatHeader";
import { MessageList } from "./components/MessageList";
import {
  ChatComposer,
  type ComposerAttachment,
} from "./components/ChatComposer";
import { BotProfileDrawer } from "./components/BotProfileDrawer";
import { CreateBotModal } from "./components/CreateBotModal";

const STORAGE_BOTS_KEY = "botgram_bots_v1";
const STORAGE_CHATS_KEY = "botgram_chats_v1";
const STORAGE_THEME_KEY = "botgram_theme_v1";

function loadInitialBots(): Bot[] {
  try {
    const raw = localStorage.getItem(STORAGE_BOTS_KEY);
    if (!raw) return DEFAULT_BOTS;
    const parsed = JSON.parse(raw) as Bot[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_BOTS;
    return parsed;
  } catch {
    return DEFAULT_BOTS;
  }
}

function loadInitialChatStates(): Record<string, BotChatState> {
  try {
    const raw = localStorage.getItem(STORAGE_CHATS_KEY);
    if (!raw) return createInitialChatStates();
    const parsed = JSON.parse(raw) as Record<string, BotChatState>;
    if (!parsed || typeof parsed !== "object") return createInitialChatStates();
    return parsed;
  } catch {
    return createInitialChatStates();
  }
}

function loadInitialTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore
  }
  return "dark";
}

export function App() {
  const [bots, setBots] = useState<Bot[]>(loadInitialBots);
  const [chatStates, setChatStates] =
    useState<Record<string, BotChatState>>(loadInitialChatStates);
  const [activeBotId, setActiveBotId] = useState<string | null>("botfather");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFolder, setActiveFolder] = useState<BotFolder>("all");
  const [theme, setTheme] = useState<"light" | "dark">(loadInitialTheme);

  const [typingBotIds, setTypingBotIds] = useState<Record<string, boolean>>({});
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const abortControllersRef = useRef<Record<string, AbortController>>({});

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist bots
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOTS_KEY, JSON.stringify(bots));
    } catch {
      // ignore
    }
  }, [bots]);

  // Persist chat states (strip large base64 strings if storage quota is tight)
  useEffect(() => {
    try {
      const sanitized: Record<string, BotChatState> = {};
      for (const [bId, state] of Object.entries(chatStates) as [
        string,
        BotChatState,
      ][]) {
        sanitized[bId] = {
          ...state,
          messages: state.messages.map(
            ({ imageBase64: _b64, imageMimeType: _mime, ...rest }) => rest
          ),
        };
      }
      localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore quota overflow
    }
  }, [chatStates]);

  // Close overlays on Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (createModalOpen) setCreateModalOpen(false);
        else if (chatSearchOpen) {
          setChatSearchOpen(false);
          setChatSearchQuery("");
        } else if (isProfileOpen) setIsProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [createModalOpen, chatSearchOpen, isProfileOpen]);

  const activeBot = bots.find((b) => b.id === activeBotId) || null;
  const activeChatState = activeBot
    ? chatStates[activeBot.id] || {
        messages: [],
        unreadCount: 0,
        pinned: Boolean(activeBot.pinned),
      }
    : null;

  const handleSelectBot = (botId: string) => {
    setActiveBotId(botId);
    setChatSearchOpen(false);
    setChatSearchQuery("");
    setChatStates((prev) => {
      const current = prev[botId] || {
        messages: [],
        unreadCount: 0,
        pinned: false,
      };
      if (current.unreadCount === 0) return prev;
      return {
        ...prev,
        [botId]: { ...current, unreadCount: 0 },
      };
    });
  };

  const handleTogglePin = (botId: string) => {
    setChatStates((prev) => {
      const current = prev[botId] || {
        messages: [],
        unreadCount: 0,
        pinned: false,
      };
      return {
        ...prev,
        [botId]: { ...current, pinned: !current.pinned },
      };
    });
  };

  const handleClearHistory = (botId: string) => {
    abortControllersRef.current[botId]?.abort();
    setTypingBotIds((prev) => ({ ...prev, [botId]: false }));
    setChatStates((prev) => ({
      ...prev,
      [botId]: {
        messages: [],
        unreadCount: 0,
        pinned: prev[botId]?.pinned || false,
      },
    }));
  };

  const handleUpdatePrompt = (botId: string, newInstruction: string) => {
    setBots((prev) =>
      prev.map((b) =>
        b.id === botId ? { ...b, systemInstruction: newInstruction } : b
      )
    );
  };

  const handleCreateBot = (newBot: Bot) => {
    setBots((prev) => [newBot, ...prev]);
    setChatStates((prev) => ({
      ...prev,
      [newBot.id]: {
        messages: [
          {
            id: `welcome_${newBot.id}`,
            botId: newBot.id,
            role: "bot",
            timestamp: Date.now(),
            status: "read",
            text: `Привет! Я **${newBot.name}** (@${newBot.username}).\n\n${newBot.description}. Напиши мне сообщение или нажми /help.`,
          },
        ],
        unreadCount: 0,
        pinned: false,
      },
    }));
    setCreateModalOpen(false);
    setActiveBotId(newBot.id);
    setActiveFolder("all");
  };

  const handleDeleteBot = (botId: string) => {
    abortControllersRef.current[botId]?.abort();
    setBots((prev) => prev.filter((b) => b.id !== botId));
    setChatStates((prev) => {
      const copy = { ...prev };
      delete copy[botId];
      return copy;
    });
    if (activeBotId === botId) {
      setActiveBotId(bots.find((b) => b.id !== botId)?.id || null);
      setIsProfileOpen(false);
    }
  };

  const sendMessageToBot = async (
    targetBot: Bot,
    text: string,
    attachment?: ComposerAttachment
  ) => {
    // Shortcut for BotFather "Создать нового бота" button or /newbot
    if (
      targetBot.id === "botfather" &&
      (text === "Создать нового бота" || text.trim() === "/newbot")
    ) {
      setCreateModalOpen(true);
    }

    const userMsgId = `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const botMsgId = `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const userMessage: ChatMessage = {
      id: userMsgId,
      botId: targetBot.id,
      role: "user",
      text,
      timestamp: Date.now(),
      status: "read",
      imageDataUrl: attachment?.dataUrl,
      imageBase64: attachment?.base64,
      imageMimeType: attachment?.mimeType,
    };

    const existingMessages = chatStates[targetBot.id]?.messages || [];

    // Append user message and empty streaming placeholder for bot
    setChatStates((prev) => {
      const current = prev[targetBot.id] || {
        messages: [],
        unreadCount: 0,
        pinned: Boolean(targetBot.pinned),
      };
      return {
        ...prev,
        [targetBot.id]: {
          ...current,
          unreadCount: 0,
          messages: [
            ...current.messages,
            userMessage,
            {
              id: botMsgId,
              botId: targetBot.id,
              role: "bot",
              text: "",
              timestamp: Date.now(),
              status: "read",
            },
          ],
        },
      };
    });

    setTypingBotIds((prev) => ({ ...prev, [targetBot.id]: true }));

    const controller = new AbortController();
    abortControllersRef.current[targetBot.id] = controller;

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          botName: targetBot.name,
          botUsername: targetBot.username,
          systemInstruction: targetBot.systemInstruction,
          history: existingMessages
            .filter((m) => m.status !== "error" && (m.text || m.imageBase64))
            .map((m) => ({
              role: m.role,
              text: m.text,
              imageBase64: m.imageBase64,
              imageMimeType: m.imageMimeType,
            })),
          message: text,
          imageBase64: attachment?.base64,
          imageMimeType: attachment?.mimeType,
        }),
      });

      if (!response.ok) {
        let errText = `Ошибка сервера (${response.status})`;
        try {
          const errJson = await response.json();
          if (errJson.error) errText = errJson.error;
        } catch {
          // ignore parse fail
        }
        throw new Error(errText);
      }

      if (!response.body) {
        throw new Error("Поток ответа от сервера недоступен.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const payload = JSON.parse(jsonStr) as {
              text?: string;
              done?: boolean;
              error?: string;
            };
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.text) {
              accumulatedText += payload.text;
              const snapshot = accumulatedText;
              setChatStates((prev) => {
                const state = prev[targetBot.id];
                if (!state) return prev;
                return {
                  ...prev,
                  [targetBot.id]: {
                    ...state,
                    messages: state.messages.map((m) =>
                      m.id === botMsgId ? { ...m, text: snapshot } : m
                    ),
                  },
                };
              });
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== "Unexpected end of JSON input") {
              throw parseErr;
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User stopped generation cleanly; remove empty placeholder if nothing generated
        setChatStates((prev) => {
          const state = prev[targetBot.id];
          if (!state) return prev;
          return {
            ...prev,
            [targetBot.id]: {
              ...state,
              messages: state.messages.filter(
                (m) => m.id !== botMsgId || m.text.trim().length > 0
              ),
            },
          };
        });
      } else {
        const errMessage =
          err instanceof Error
            ? err.message
            : "Не удалось получить ответ от бота.";
        setChatStates((prev) => {
          const state = prev[targetBot.id];
          if (!state) return prev;
          return {
            ...prev,
            [targetBot.id]: {
              ...state,
              messages: state.messages.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      status: "error",
                      errorText: errMessage,
                    }
                  : m
              ),
            },
          };
        });
      }
    } finally {
      setTypingBotIds((prev) => ({ ...prev, [targetBot.id]: false }));
      delete abortControllersRef.current[targetBot.id];
    }
  };

  const handleStopStreaming = (botId: string) => {
    abortControllersRef.current[botId]?.abort();
  };

  const handleRetryMessage = (errorMsg: ChatMessage) => {
    if (!activeBot) return;
    const currentMsgs = chatStates[activeBot.id]?.messages || [];
    const errIdx = currentMsgs.findIndex((m) => m.id === errorMsg.id);
    if (errIdx <= 0) return;

    const prevUserMsg = currentMsgs[errIdx - 1];
    if (!prevUserMsg || prevUserMsg.role !== "user") return;

    // Remove the failed error message and previous user message, then resend cleanly
    setChatStates((prev) => {
      const state = prev[activeBot.id];
      if (!state) return prev;
      return {
        ...prev,
        [activeBot.id]: {
          ...state,
          messages: state.messages.filter(
            (m) => m.id !== errorMsg.id && m.id !== prevUserMsg.id
          ),
        },
      };
    });

    const attachment =
      prevUserMsg.imageBase64 && prevUserMsg.imageMimeType && prevUserMsg.imageDataUrl
        ? {
            base64: prevUserMsg.imageBase64,
            mimeType: prevUserMsg.imageMimeType,
            dataUrl: prevUserMsg.imageDataUrl,
            name: "Изображение",
          }
        : undefined;

    sendMessageToBot(activeBot, prevUserMsg.text, attachment);
  };

  return (
    <div className="h-dvh w-screen overflow-hidden flex bg-white dark:bg-[#0E1621] text-slate-900 dark:text-slate-100">
      {/* Left Sidebar: visible on desktop always, on mobile only when no chat is selected */}
      <div
        className={`${
          activeBot ? "hidden md:flex" : "flex w-full"
        } h-full shrink-0`}
      >
        <Sidebar
          bots={bots}
          chatStates={chatStates}
          activeBotId={activeBotId}
          typingBotIds={typingBotIds}
          searchQuery={searchQuery}
          activeFolder={activeFolder}
          theme={theme}
          onSelectBot={handleSelectBot}
          onSearchChange={setSearchQuery}
          onFolderChange={setActiveFolder}
          onToggleTheme={() =>
            setTheme((prev) => (prev === "dark" ? "light" : "dark"))
          }
          onOpenCreateBot={() => setCreateModalOpen(true)}
        />
      </div>

      {/* Main Chat Pane */}
      <main
        className={`${
          activeBot ? "flex" : "hidden md:flex"
        } flex-1 min-w-0 h-full flex-col ${
          theme === "dark" ? "chat-canvas-dark" : "chat-canvas-light"
        }`}
      >
        {activeBot && activeChatState ? (
          <>
            <ChatHeader
              bot={activeBot}
              isTyping={Boolean(typingBotIds[activeBot.id])}
              isPinned={activeChatState.pinned}
              isProfileOpen={isProfileOpen}
              chatSearchOpen={chatSearchOpen}
              chatSearchQuery={chatSearchQuery}
              onBack={() => setActiveBotId(null)}
              onTogglePin={() => handleTogglePin(activeBot.id)}
              onToggleProfile={() => setIsProfileOpen((prev) => !prev)}
              onToggleChatSearch={() => setChatSearchOpen((prev) => !prev)}
              onChatSearchChange={setChatSearchQuery}
            />

            <MessageList
              bot={activeBot}
              messages={activeChatState.messages}
              isTyping={Boolean(typingBotIds[activeBot.id])}
              searchQuery={chatSearchQuery}
              onStartBot={() => sendMessageToBot(activeBot, "/start")}
              onQuickAction={(actionText) =>
                sendMessageToBot(activeBot, actionText)
              }
              onCommandClick={(cmd) => sendMessageToBot(activeBot, cmd)}
              onRetryMessage={handleRetryMessage}
            />

            <ChatComposer
              commands={activeBot.commands}
              isStreaming={Boolean(typingBotIds[activeBot.id])}
              onSend={(text, attachment) =>
                sendMessageToBot(activeBot, text, attachment)
              }
              onStopStreaming={() => handleStopStreaming(activeBot.id)}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="px-5 py-3 rounded-2xl bg-white/85 dark:bg-[#17212B]/90 border border-slate-200/70 dark:border-slate-700/60 shadow-sm max-w-sm">
              <MessageSquarePlus className="w-8 h-8 text-[#3390EC] mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Выберите бота для общения
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                В списке слева собраны боты для кода, переводов, кулинарии, психологии и RPG-квестов.
              </p>
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-[#3390EC] hover:bg-[#2A7FD3] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Создать своего бота
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Right Bot Profile Info Drawer */}
      {activeBot && activeChatState && isProfileOpen && (
        <BotProfileDrawer
          bot={activeBot}
          isPinned={activeChatState.pinned}
          messageCount={activeChatState.messages.length}
          onClose={() => setIsProfileOpen(false)}
          onRunCommand={(cmd) => {
            setIsProfileOpen(false);
            sendMessageToBot(activeBot, cmd);
          }}
          onTogglePin={() => handleTogglePin(activeBot.id)}
          onClearHistory={() => handleClearHistory(activeBot.id)}
          onUpdatePrompt={handleUpdatePrompt}
          onDeleteBot={activeBot.isCustom ? handleDeleteBot : undefined}
        />
      )}

      {/* Custom Bot Creator Modal */}
      {createModalOpen && (
        <CreateBotModal
          onClose={() => setCreateModalOpen(false)}
          onCreate={handleCreateBot}
        />
      )}
    </div>
  );
}

export default App;
