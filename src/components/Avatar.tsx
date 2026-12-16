import React, { useState } from "react";
import { Bot as BotIcon } from "lucide-react";

interface AvatarProps {
  name: string;
  avatarUrl?: string;
  color: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "w-9 h-9 text-xs",
  md: "w-11 h-11 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-xl",
};

export function Avatar({ name, avatarUrl, color, size = "md" }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold text-white select-none ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: color }}
    >
      {avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-br from-white/15 to-black/20">
          {initials ? (
            <span>{initials}</span>
          ) : (
            <BotIcon className="w-1/2 h-1/2" />
          )}
        </div>
      )}
    </div>
  );
}
