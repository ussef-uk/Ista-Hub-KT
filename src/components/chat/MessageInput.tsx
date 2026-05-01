"use client";

import React, { useCallback, useRef, useState } from "react";
import { Send, Paperclip, X, FileIcon, Loader2 } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (content: string) => Promise<void>;
  onSendFile: (file: File) => Promise<void>;
  disabled?: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

function MessageInputComponent({ onSendMessage, onSendFile, disabled }: MessageInputProps) {
  const [text, setText] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const handleSendText = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      await onSendMessage(trimmed);
      setText("");
      textInputRef.current?.focus();
    } catch (err) {
      console.error("Send message error:", err);
    } finally {
      setSending(false);
    }
  }, [text, sending, onSendMessage]);

  const handleSendFile = useCallback(async () => {
    if (!pendingFile || sending) return;

    setSending(true);
    try {
      await onSendFile(pendingFile);
      setPendingFile(null);
    } catch (err) {
      console.error("Send file error:", err);
    } finally {
      setSending(false);
    }
  }, [pendingFile, sending, onSendFile]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (pendingFile) {
          void handleSendFile();
        } else {
          void handleSendText();
        }
      }
    },
    [handleSendText, handleSendFile, pendingFile]
  );

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      alert("Fichier trop volumineux (max 10MB)");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert("Type de fichier non supporté");
      return;
    }

    setPendingFile(file);
    e.target.value = "";
  }, []);

  return (
    <div className="border-t border-[#E2E8F0] bg-white px-4 py-3">
      {/* Pending File */}
      {pendingFile && (
        <div className="flex items-center gap-2 mb-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-3 py-2">
          <FileIcon className="h-4 w-4 text-[#1D4ED8] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#1E293B] truncate">
              {pendingFile.name}
            </p>
            <p className="text-[10px] text-[#94A3B8]">
              {(pendingFile.size / 1024).toFixed(0)} KB
            </p>
          </div>
          <button
            onClick={() => setPendingFile(null)}
            className="h-6 w-6 rounded-md flex items-center justify-center text-[#94A3B8] hover:text-[#EF4444] hover:bg-red-50 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
          <button
            onClick={() => void handleSendFile()}
            disabled={sending}
            className="h-7 px-3 bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center gap-1"
          >
            {sending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                <Send className="h-3 w-3" /> Envoyer
              </>
            )}
          </button>
        </div>
      )}

      {/* Input Row */}
      <div className="flex items-center gap-2">
        {/* File */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || sending}
          className="h-9 w-9 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#94A3B8] hover:text-[#1D4ED8] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] transition-all disabled:opacity-50 shrink-0"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileSelect}
          accept={ALLOWED_TYPES.join(",")}
        />

        {/* Text */}
        <input
          ref={textInputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Écrire un message..."
          disabled={disabled || sending || !!pendingFile}
          className="flex-1 h-9 px-3 bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#1E293B] placeholder:text-[#94A3B8] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all disabled:opacity-50"
        />

        {/* Send */}
        <button
          onClick={() => void handleSendText()}
          disabled={disabled || sending || !text.trim() || !!pendingFile}
          className="h-9 w-9 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 shrink-0"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

const MessageInput = React.memo(MessageInputComponent);
export default MessageInput;
