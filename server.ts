import express from "express";
import path from "path";
import { GoogleGenAI, ThinkingLevel, type Content } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const app = express();
app.use(express.json({ limit: "15mb" }));

const PORT = 3000;

interface IncomingHistoryMessage {
  role: "user" | "bot";
  text: string;
  imageBase64?: string;
  imageMimeType?: string;
}

interface ChatStreamBody {
  botName: string;
  botUsername: string;
  systemInstruction: string;
  history: IncomingHistoryMessage[];
  message: string;
  imageBase64?: string;
  imageMimeType?: string;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(ai) });
});

app.post("/api/chat/stream", async (req, res) => {
  const {
    botName,
    botUsername,
    systemInstruction,
    history = [],
    message,
    imageBase64,
    imageMimeType,
  } = req.body as ChatStreamBody;

  if (!message && !imageBase64) {
    return res.status(400).json({ error: "Сообщение не может быть пустым." });
  }

  if (!ai) {
    return res.status(503).json({
      error:
        "API-ключ Gemini не настроен. Проверьте ключ в панели Settings > Secrets.",
    });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    // Build Gemini Content[] history (last 20 messages to keep context crisp)
    const recentHistory = history.slice(-20);
    const contents: Content[] = recentHistory
      .filter((msg) => msg.text.trim().length > 0 || msg.imageBase64)
      .map((msg) => {
        const parts: Content["parts"] = [];
        if (msg.imageBase64 && msg.imageMimeType) {
          parts.push({
            inlineData: {
              mimeType: msg.imageMimeType,
              data: msg.imageBase64,
            },
          });
        }
        if (msg.text.trim().length > 0) {
          parts.push({ text: msg.text });
        }
        return {
          role: msg.role === "user" ? "user" : "model",
          parts,
        };
      });

    const currentParts: Content["parts"] = [];
    if (imageBase64 && imageMimeType) {
      currentParts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    if (message && message.trim().length > 0) {
      currentParts.push({ text: message });
    } else if (imageBase64) {
      currentParts.push({ text: "Опиши это изображение и помоги мне с ним." });
    }

    contents.push({
      role: "user",
      parts: currentParts,
    });

    const fullSystemInstruction = `Ты — Telegram-бот "${botName}" (@${botUsername}).
Отвечай преимущественно на русском языке (если пользователь не просит другой язык или не пишет на другом языке).
Твой стиль и роль:
${systemInstruction}

Правила формата сообщений в мессенджере:
- Пиши живо, структурно и по делу, как хороший Telegram-бот. Используй **жирный текст**, \`код\`, списки и блоки кода \`\`\`lang ... \`\`\` там, где это уместно.
- Если в конце ответа пользователю удобно дать 2-3 быстрые кнопки выбора (inline-кнопки как в Telegram), добавь их в самом конце отдельной строкой строго в формате:
[[Кнопки: Вариант 1 | Вариант 2 | Вариант 3]]
Используй этот формат кнопок только когда они действительно полезны для продолжения диалога (например, выбор действия, хода в игре, следующего шага или команды).`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-4-hydrogen",
      contents,
      config: {
        systemInstruction: fullSystemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    for await (const chunk of responseStream) {
      const chunkText = chunk.text;
      if (chunkText) {
        sendEvent({ text: chunkText });
      }
    }

    sendEvent({ done: true });
    res.end();
  } catch (err: unknown) {
    console.error("Gemini stream error:", err);
    const errorMessage =
      err instanceof Error
        ? err.message
        : "Не удалось получить ответ от бота. Попробуйте ещё раз.";
    sendEvent({ error: errorMessage });
    res.end();
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BotGram server running on http://localhost:${PORT}`);
  });
}

startServer();
