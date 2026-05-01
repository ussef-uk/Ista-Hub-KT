"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import {
  chatService,
  type Conversation,
  type ChatPartner,
} from "@/lib/services/chat.service";
import { MessageSquare, Search, Loader2, X } from "lucide-react";

interface ChatSidebarProps {
  activePartnerId: string | null;
  onSelectPartner: (partnerId: string) => void;
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMin = Math.floor((now.getTime() - d.getTime()) / 60000);

  if (diffMin < 1) return "Now";
  if (diffMin < 60) return `${diffMin}m`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h`;

  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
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

function ChatSidebarComponent({
  activePartnerId,
  onSelectPartner,
}: ChatSidebarProps) {
  const { user } = useAuth();
  const userId = user?.id;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<ChatPartner[]>([]);
  const [searching, setSearching] = useState(false);

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await chatService.getConversations(userId);
      setConversations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const t = setTimeout(() => {
      void loadConversations();
    }, 0);
    return () => clearTimeout(t);
  }, [loadConversations, userId]);

  // Search users
  useEffect(() => {
    if (!searchTerm.trim() || !userId) {
      const c = setTimeout(() => {
        setSearchResults([]);
      }, 0);
      return () => clearTimeout(c);
    }

    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await chatService.searchUsers(searchTerm, userId);
        setSearchResults(results);
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(t);
  }, [searchTerm, userId]);

  // Data source
  const filtered = searchTerm.trim()
    ? searchResults.map((u) => ({
        partner: u,
        lastMessage: {
          content: null,
          fileName: null,
          createdAt: new Date().toISOString(),
        },
      }))
    : conversations;

  return (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0]">
        <h2 className="text-base font-bold text-[#1E293B] mb-3">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un utilisateur..."
            className="w-full pl-9 pr-9 h-9 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading || searching ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-[#1D4ED8]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center px-6">
            <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] flex items-center justify-center mb-3">
              <MessageSquare className="h-5 w-5 text-[#1D4ED8]" />
            </div>
            <p className="text-sm font-semibold text-[#475569] mb-0.5">
              {searchTerm ? "Aucun utilisateur trouvé" : "Aucune conversation"}
            </p>
            <p className="text-xs text-[#94A3B8]">
              {searchTerm
                ? "Essayez un autre nom"
                : "Recherchez un utilisateur pour commencer"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {filtered.map((conv) => {
              const isActive = activePartnerId === conv.partner.id;

              const preview =
                conv.lastMessage.content ||
                (conv.lastMessage.fileName
                  ? `📎 ${conv.lastMessage.fileName}`
                  : searchTerm
                    ? "Démarrer la conversation"
                    : "");

              return (
                <div
                  key={conv.partner.id}
                  onClick={() => onSelectPartner(conv.partner.id)}
                  className={`flex items-center gap-3 px-5 py-3.5 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#EFF6FF] border-l-4 border-l-[#1D4ED8]"
                      : "hover:bg-[#F8FAFC] border-l-4 border-l-transparent"
                  }`}
                >
                  {/* Avatar */}
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                    isActive ? "bg-[#1D4ED8]" : "bg-[#3B82F6]"
                  }`}>
                    <span className="text-xs font-bold text-white">
                      {getInitials(conv.partner.full_name)}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold truncate ${
                        isActive ? "text-[#1D4ED8]" : "text-[#1E293B]"
                      }`}>
                        {conv.partner.full_name || "Utilisateur"}
                      </span>
                      {!searchTerm && (
                        <span className="text-[10px] text-[#94A3B8] font-medium shrink-0">
                          {formatTime(conv.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#94A3B8] truncate mt-0.5">
                      {preview}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(ChatSidebarComponent);