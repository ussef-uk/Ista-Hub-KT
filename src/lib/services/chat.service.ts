import { createClient } from "@/lib/supabase/client";

export interface ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string | null;
  file_url: string | null;
  file_type: string | null;
  file_name: string | null;
  created_at: string;
}

export interface ChatPartner {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

export interface Conversation {
  partner: ChatPartner;
  lastMessage: {
    content: string | null;
    fileName: string | null;
    createdAt: string;
  };
}

export interface SendMessageParams {
  senderId: string;
  receiverId: string;
  content?: string;
  fileUrl?: string;
  fileType?: string;
  fileName?: string;
}

export const chatService = {
  async searchUsers(query: string, currentUserId: string): Promise<ChatPartner[]> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .ilike("full_name", `%${query}%`)
      .neq("id", currentUserId)
      .limit(10);

    if (error) throw error;
    return (data as ChatPartner[]) || [];
  },

  async getConversations(userId: string): Promise<Conversation[]> {
    const supabase = createClient();

    const { data: messages, error } = await supabase
      .from("messages")
      .select("sender_id, receiver_id, content, file_name, created_at")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw error;

    const conversationsMap = new Map<
      string,
      { content: string | null; fileName: string | null; createdAt: string }
    >();

    for (const msg of messages || []) {
      const partnerId =
        msg.sender_id === userId ? msg.receiver_id : msg.sender_id;

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          content: msg.content,
          fileName: msg.file_name,
          createdAt: msg.created_at,
        });
      }
    }

    const partnerIds = Array.from(conversationsMap.keys());
    if (partnerIds.length === 0) return [];

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .in("id", partnerIds);

    if (profilesError) throw profilesError;

    const result: Conversation[] = [];

    for (const profile of profiles || []) {
      const lastMsg = conversationsMap.get(profile.id);

      if (lastMsg) {
        result.push({
          partner: profile as ChatPartner,
          lastMessage: {
            content: lastMsg.content,
            fileName: lastMsg.fileName,
            createdAt: lastMsg.createdAt,
          },
        });
      }
    }

    result.sort(
      (a, b) =>
        new Date(b.lastMessage.createdAt).getTime() -
        new Date(a.lastMessage.createdAt).getTime()
    );

    return result;
  },

  async getMessages(
    userId: string,
    otherUserId: string,
    limit = 50
  ): Promise<ChatMessage[]> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`
      )
      .order("created_at", { ascending: true })
      .limit(limit);

    if (error) throw error;
    return (data as ChatMessage[]) || [];
  },

  async sendMessage(params: SendMessageParams): Promise<ChatMessage> {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_id: params.senderId,
        receiver_id: params.receiverId,
        content: params.content || null,
        file_url: params.fileUrl || null,
        file_type: params.fileType || null,
        file_name: params.fileName || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as ChatMessage;
  },

  async uploadChatFile(
    file: File,
    userId: string
  ): Promise<{ url: string; type: string; name: string }> {
    const supabase = createClient();

    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("chat-files")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error details:", JSON.stringify(uploadError));
      console.error("Error message:", uploadError.message);
      if (typeof uploadError === "object" && uploadError !== null) {
  const err = uploadError as { status?: number; message?: string }

  console.error("Error message:", err.message)
  console.error("Error status:", err.status)
}
      throw uploadError;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("chat-files").getPublicUrl(filePath);

    return {
      url: publicUrl,
      type: file.type,
      name: file.name,
    };
  },
};