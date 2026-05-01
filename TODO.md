# Feature 3: Real-time Chat — Implementation Tracker

## Phase 1: SQL Schema
- [ ] Update `supabase-schema.sql` with messages table enhancements (file_url, file_type, file_name, indexes)
- [ ] Add storage bucket policy for `chat-files`
- [ ] Verify RLS policies

## Phase 2: Service Layer
- [ ] Create `src/lib/services/chat.service.ts`
  - getConversations(userId)
  - getMessages(userId, otherUserId, limit?)
  - sendMessage({senderId, receiverId, content, fileUrl?, fileType?, fileName?})
  - uploadChatFile(file, userId)

## Phase 3: Real-time Hook
- [ ] Create `src/hooks/useChat.ts`
  - State: conversations, messages, activeConversation, loading
  - Realtime: channel `chat:${userId}`, event INSERT only
  - Append new messages without full refetch

## Phase 4: UI Components
- [ ] Create `src/components/chat/ChatSidebar.tsx` — conversations list
- [ ] Create `src/components/chat/ChatWindow.tsx` — message thread
- [ ] Create `src/components/chat/MessageInput.tsx` — text + file send

## Phase 5: Page & Navigation
- [ ] Create `src/app/dashboard/chat/page.tsx`
- [ ] Update `src/components/layout/Sidebar.tsx` — add Messages link

## Phase 6: Build Verification
- [ ] Run `npm run build` — zero ESLint/TypeScript errors
- [ ] Test realtime sync between 2 browsers
- [ ] Test file upload flow
