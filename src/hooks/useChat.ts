"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth";
import { chatService, ChatMessage } from "@/lib/services/chat.service";

export function useChat(otherUserId: string) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const userId = user?.id;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMessages = useCallback(async () => {
    if (!userId || !otherUserId) return;

    setLoading(true);

    try {
      const data = await chatService.getMessages(userId, otherUserId);
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId, otherUserId]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!userId || !otherUserId) return;

      const msg = await chatService.sendMessage({
        senderId: userId,
        receiverId: otherUserId,
        content,
      });

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    },
    [userId, otherUserId]
  );

  const sendFile = useCallback(
    async (file: File) => {
      if (!userId || !otherUserId) return;

      const fileData = await chatService.uploadChatFile(file, userId);

      const msg = await chatService.sendMessage({
        senderId: userId,
        receiverId: otherUserId,
        fileUrl: fileData.url,
        fileType: fileData.type,
        fileName: fileData.name,
      });

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    },
    [userId, otherUserId]
  );

  useEffect(() => {
    if (!userId || !otherUserId) return;

    const channel = supabase
      .channel(`chat:${userId}:${otherUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;

          const isMyChat =
            (newMessage.sender_id === userId &&
              newMessage.receiver_id === otherUserId) ||
            (newMessage.sender_id === otherUserId &&
              newMessage.receiver_id === userId);

          if (!isMyChat) return;

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        }
      )
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await fetchMessages();
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, otherUserId, fetchMessages, supabase]);

  return {
    messages,
    loading,
    sendMessage,
    sendFile,
  };
}