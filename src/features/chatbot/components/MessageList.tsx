import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../types/chat.types'
import { MessageBubble } from './MessageBubble'

interface MessageListProps {
  messages: ChatMessage[]
  isReplying: boolean
  onRetry: (message: ChatMessage) => void
}

export function MessageList({ messages, isReplying, onRetry }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)
  const last = messages.at(-1)
  // Dots until the first words of the reply arrive; then the reply itself shows progress.
  const showTyping = isReplying && !(last?.role === 'assistant' && last.streaming)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, isReplying, last?.text.length])

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      <ul role="log" aria-live="polite" aria-relevant="additions text" aria-label="Conversation" className="space-y-3">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} onRetry={onRetry} />
        ))}
        {showTyping && (
          <li className="flex gap-2" aria-label="Assistant is typing">
            <span className="size-7 shrink-0" aria-hidden />
            <span className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-3 py-3" aria-hidden>
              {[0, 150, 300].map((delay) => (
                <span key={delay} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </span>
          </li>
        )}
      </ul>
      <div ref={endRef} />
    </div>
  )
}
