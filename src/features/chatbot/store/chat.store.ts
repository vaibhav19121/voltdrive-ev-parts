import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ChatMessage } from '../types/chat.types'

interface ChatState {
  isOpen: boolean
  sessionId: string | null
  /** Identity the session was started for; a different user means a fresh chat. */
  userId: string | null
  messages: ChatMessage[]
  setOpen: (open: boolean) => void
  startSession: (sessionId: string, userId: string | null, messages: ChatMessage[]) => void
  /** Swap in a new server session but keep the visible transcript. */
  replaceSession: (sessionId: string, userId: string | null) => void
  append: (...messages: ChatMessage[]) => void
  update: (id: string, patch: Partial<ChatMessage>) => void
  remove: (id: string) => void
  reset: () => void
}

/**
 * Client-owned conversation state (panel visibility + transcript for this tab).
 * Kept in sessionStorage so a reload keeps the chat, but it's gone when the tab closes.
 */
export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      isOpen: false,
      sessionId: null,
      userId: null,
      messages: [],
      setOpen: (isOpen) => set({ isOpen }),
      startSession: (sessionId, userId, messages) => set({ sessionId, userId, messages }),
      replaceSession: (sessionId, userId) => set({ sessionId, userId }),
      append: (...messages) => set((s) => ({ messages: [...s.messages, ...messages] })),
      update: (id, patch) => set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      remove: (id) => set((s) => ({ messages: s.messages.filter((m) => m.id !== id) })),
      reset: () => set({ sessionId: null, userId: null, messages: [] }),
    }),
    {
      name: 'ev-chat',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ isOpen, sessionId, userId, messages }) => ({ isOpen, sessionId, userId, messages: messages.filter((m) => !m.streaming) }),
    },
  ),
)
