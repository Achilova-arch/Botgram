export type BotFolder = "all" | "work" | "study" | "games" | "custom";

export interface BotCommand {
  command: string;
  description: string;
}

export interface Bot {
  id: string;
  name: string;
  username: string;
  description: string;
  about: string;
  folder: Exclude<BotFolder, "all">;
  avatarUrl?: string;
  avatarColor: string;
  verified?: boolean;
  isCustom?: boolean;
  pinned?: boolean;
  systemInstruction: string;
  welcomeText: string;
  commands: BotCommand[];
}

export interface ChatMessage {
  id: string;
  botId: string;
  role: "user" | "bot";
  text: string;
  timestamp: number;
  status?: "sent" | "read" | "error";
  errorText?: string;
  imageDataUrl?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface BotChatState {
  messages: ChatMessage[];
  unreadCount: number;
  pinned: boolean;
}
