import type { ProductIcon } from '@/features/catalog/types/catalog.types'
import type { FulfillmentStatus, PaymentStatus } from '@/features/orders/types/order.types'
import type { AppointmentStatus } from '@/features/service-booking/types/appointment.types'
import type { ID, ISODateString } from '@/shared/types/common.types'

/** Max characters per message. The server enforces the same limit. */
export const CHAT_MAX_LENGTH = 500

/**
 * Structured, typed content the app renders with its own components.
 * The assistant never sends HTML; `text` is always rendered as plain text.
 */
export type ChatBlock =
  | { type: 'products'; products: { id: ID; name: string; brand: string; icon: ProductIcon; tint: string; imageUrl?: string | null; price: number; currency: string }[] }
  | {
      type: 'orders'
      orders: { id: ID; createdAt: ISODateString; summary: string; paymentStatus: PaymentStatus; fulfillmentStatus: FulfillmentStatus }[]
    }
  | { type: 'appointments'; appointments: { id: ID; reference: string; start: ISODateString; service: string; center: string; status: AppointmentStatus }[] }
  /** Internal app links only — validated client-side before rendering. */
  | { type: 'links'; links: { label: string; to: string }[] }
  | { type: 'escalation'; ticketId: string; channel: string }

export interface ChatMessage {
  id: ID
  role: 'user' | 'assistant'
  text: string
  createdAt: ISODateString
  blocks?: ChatBlock[]
  /** Quick replies shown under the latest assistant message. */
  suggestions?: string[]
  /** Client-only: delivery state of a user message. */
  status?: 'sending' | 'failed'
  /** Client-only: an assistant reply that is still arriving. */
  streaming?: boolean
}

export interface ChatStreamHandlers {
  /** More text for the reply with this id. */
  onDelta: (messageId: string, text: string) => void
}

export interface ChatSession {
  sessionId: ID
  messages: ChatMessage[]
}

export interface SendMessagePayload {
  text?: string
  /** Explicit hand-off request from the "Talk to a person" button. */
  action?: 'escalate'
}
