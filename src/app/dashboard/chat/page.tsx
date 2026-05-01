"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { chatService, type Conversation } from "@/lib/services/chat.service";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatWindow from "@/components/chat/ChatWindow";
import { MessageSquare, ArrowLeft } from "lucide-react";

export default function ChatPage() {
  const { user } = useAuth();
  const userId = user?.id;

  const [activePartner, setActivePartner] = useState<{
    id: string;
    name: string;
    avatar: string | null;
  } | null>(null);

  const [conversations, setConversations] = useState<Conversation[]>([]);

  const loadConversations = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await chatService.getConversations(userId);
      setConversations(data);
    } catch (err) {
      console.error("Failed to load conversations:", err);
    }
  }, [userId]);

  useEffect(() => {
    const init = async () => {
      await loadConversations();
    };
    init();
  }, [loadConversations]);

  const handleSelectPartner = useCallback(
    (partnerId: string) => {
      const conv = conversations.find((c) => c.partner.id === partnerId);
      setActivePartner({
        id: partnerId,
        name: conv?.partner.full_name || "Utilisateur",
        avatar: conv?.partner.avatar_url || null,
      });
    },
    [conversations]
  );

  return (
    <div className="flex flex-col w-full -mx-4 sm:-mx-10 -my-6 sm:-my-10">
      <div className="flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <div
          className={`w-full md:w-80 md:min-w-[320px] shrink-0 ${
            activePartner ? "hidden md:flex md:flex-col" : "flex flex-col"
          }`}
        >
          <ChatSidebar
            activePartnerId={activePartner?.id ?? null}
            onSelectPartner={handleSelectPartner}
          />
        </div>

        {/* Main */}
        <div
          className={`flex-1 flex flex-col min-w-0 ${
            activePartner ? "flex" : "hidden md:flex"
          }`}
        >
          {activePartner ? (
            <>
              {/* Mobile back */}
              <div className="md:hidden flex items-center gap-2 px-4 py-2.5 bg-white border-b border-[#E2E8F0]">
                <button
                  onClick={() => setActivePartner(null)}
                  className="flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1E293B] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </button>
              </div>

              <ChatWindow
                otherUserId={activePartner.id}
                otherUserName={activePartner.name}
                otherUserAvatar={activePartner.avatar}
              />
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center bg-[#F8FAFC]">
              <div className="flex flex-col items-center text-center px-6">
                <div className="h-20 w-20 rounded-3xl bg-[#EFF6FF] flex items-center justify-center mb-5">
                  <MessageSquare className="h-9 w-9 text-[#1D4ED8]" />
                </div>
                <h2 className="text-lg font-bold text-[#1E293B] mb-1.5">
                  Messagerie ISTA Hub
                </h2>
                <p className="text-sm text-[#94A3B8] max-w-xs">
                  Sélectionnez une conversation pour commencer à discuter avec vos camarades.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
