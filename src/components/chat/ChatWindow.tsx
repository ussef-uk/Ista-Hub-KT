"use client";

import React, { useEffect, useRef } from "react";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/lib/auth";
import MessageInput from "@/components/chat/MessageInput";
import { Loader2, MessageSquare, FileIcon, Image as ImageIcon } from "lucide-react";
import type { ChatMessage } from "@/lib/services/chat.service";

interface ChatWindowProps {
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar: string | null;
}

function formatTimestamp(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateSeparator(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.floor(
    (today.getTime() - msgDate.getTime()) / 86400000
  );

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function isImageFile(fileType: string | null): boolean {
  return !!fileType && fileType.startsWith("image/");
}

function shouldShowDateSeparator(
  messages: ChatMessage[],
  index: number
): boolean {
  if (index === 0) return true;
  const prev = new Date(messages[index - 1].created_at).toDateString();
  const curr = new Date(messages[index].created_at).toDateString();
  return prev !== curr;
}

function ChatWindowComponent({
  otherUserId,
  otherUserName,
  otherUserAvatar,
}: ChatWindowProps) {
  const { user } = useAuth();
  const userId = user?.id;
  const { messages, loading, sendMessage, sendFile } = useChat(otherUserId);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 bg-white border-b border-[#E2E8F0] shrink-0">
        {otherUserAvatar ? (
          <img
            src={otherUserAvatar}
            alt={otherUserName}
            className="h-9 w-9 rounded-full object-cover border border-[#E2E8F0]"
          />
        ) : (
          <div className="h-9 w-9 rounded-full bg-[#1D4ED8] flex items-center justify-center">
            <span className="text-xs font-bold text-white">
              {getInitials(otherUserName)}
            </span>
          </div>
        )}
        <div>
          <p className="text-sm font-bold text-[#1E293B]">{otherUserName}</p>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <p className="text-[10px] text-[#94A3B8] font-medium">En ligne</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-[#1D4ED8]" />
              <p className="text-xs text-[#94A3B8] font-medium">
                Chargement des messages…
              </p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center text-center px-6">
              <div className="h-14 w-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center mb-3">
                <MessageSquare className="h-6 w-6 text-[#1D4ED8]" />
              </div>
              <p className="text-sm font-semibold text-[#475569] mb-1">
                Aucun message
              </p>
              <p className="text-xs text-[#94A3B8]">
                Envoyez votre premier message à {otherUserName}
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isSender = msg.sender_id === userId;
              const showDate = shouldShowDateSeparator(messages, i);

              return (
                <React.Fragment key={msg.id}>
                  {/* Date Separator */}
                  {showDate && (
                    <div className="flex items-center gap-3 py-3">
                      <div className="flex-1 h-px bg-[#E2E8F0]" />
                      <span className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider bg-[#F8FAFC] px-2">
                        {formatDateSeparator(msg.created_at)}
                      </span>
                      <div className="flex-1 h-px bg-[#E2E8F0]" />
                    </div>
                  )}

                  {/* Bubble */}
                  <div
                    className={`flex ${isSender ? "justify-end" : "justify-start"} mb-1`}
                  >
                    <div
                      className={`max-w-[75%] sm:max-w-[60%] rounded-2xl px-3.5 py-2.5 ${
                        isSender
                          ? "bg-[#1D4ED8] text-white rounded-br-md"
                          : "bg-[#F1F5F9] text-[#1E293B] rounded-bl-md shadow-sm"
                      }`}
                    >
                      {/* File */}
                      {msg.file_url && (
                        <div className="mb-1.5">
                          {isImageFile(msg.file_type) ? (
                            <a
                              href={msg.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                            >
                              <img
                                src={msg.file_url}
                                alt={msg.file_name || "Image"}
                                className="max-w-full max-h-48 rounded-lg object-cover"
                              />
                            </a>
                          ) : (
                            <a
                              href={msg.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg transition-colors ${
                                isSender
                                  ? "bg-white/15 hover:bg-white/25"
                                  : "bg-[#F8FAFC] hover:bg-[#F1F5F9]"
                              }`}
                            >
                              {isImageFile(msg.file_type) ? (
                                <ImageIcon className="h-4 w-4 shrink-0" />
                              ) : (
                                <FileIcon className="h-4 w-4 shrink-0" />
                              )}
                              <span className="text-xs font-medium truncate">
                                {msg.file_name || "Fichier"}
                              </span>
                            </a>
                          )}
                        </div>
                      )}

                      {/* Text */}
                      {msg.content && (
                        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      )}

                      {/* Time */}
                      <p
                        className={`text-[10px] mt-1 ${
                          isSender ? "text-white/60" : "text-[#94A3B8]"
                        } text-right`}
                      >
                        {formatTimestamp(msg.created_at)}
                      </p>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <MessageInput
        onSendMessage={sendMessage}
        onSendFile={sendFile}
        disabled={!userId}
      />
    </div>
  );
}

const ChatWindow = React.memo(ChatWindowComponent);
export default ChatWindow;
