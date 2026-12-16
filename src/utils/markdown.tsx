import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export interface ParsedMessage {
  cleanText: string;
  inlineButtons: string[];
}

export function extractInlineButtons(rawText: string): ParsedMessage {
  const buttonRegex = /\[\[Кнопки:\s*([^\]]+)\]\]/gi;
  const buttons: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = buttonRegex.exec(rawText)) !== null) {
    const items = match[1]
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    buttons.push(...items);
  }

  const cleanText = rawText.replace(buttonRegex, "").trimEnd();
  return { cleanText, inlineButtons: buttons };
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/90 border-b border-slate-700/70 text-[11px] font-mono text-slate-300">
        <span>{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Скопировать код"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span>Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Копировать</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[12.5px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineFormatting(
  line: string,
  onCommandClick?: (command: string) => void
): React.ReactNode[] {
  // Tokenize **bold**, `code`, and /commands
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\/[a-zA-Z0-9_]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={match.index}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-black/8 dark:bg-white/10 font-mono text-[0.86em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("/")) {
      parts.push(
        <button
          key={match.index}
          type="button"
          onClick={() => onCommandClick?.(token)}
          className="text-[#2B7DE9] dark:text-[#6AB3F3] hover:underline font-medium cursor-pointer"
        >
          {token}
        </button>
      );
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

export function MessageMarkdown({
  text,
  onCommandClick,
}: {
  text: string;
  onCommandClick?: (command: string) => void;
}) {
  if (!text) return null;

  // Split out fenced code blocks ```lang\n...\n```
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-1.5 text-[14.5px] leading-[1.48] break-words">
      {segments.map((segment, idx) => {
        if (segment.startsWith("```") && segment.endsWith("```")) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const language =
            firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : "";
          const code =
            firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;
          return (
            <React.Fragment key={idx}>
              <CodeBlock code={code} language={language} />
            </React.Fragment>
          );
        }

        const lines = segment.split("\n");
        return (
          <React.Fragment key={idx}>
            {lines.map((line, lIdx) => {
              if (!line.trim()) {
                return <div key={lIdx} className="h-1.5" />;
              }
              return (
                <p key={lIdx} className="m-0">
                  {renderInlineFormatting(line, onCommandClick)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}
