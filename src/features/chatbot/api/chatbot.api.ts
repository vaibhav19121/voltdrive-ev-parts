import { env } from '@/app/config/env'
import { apiClient, authSession } from '@/shared/lib/api-client'
import { ApiRequestError, readEventStream } from '@/shared/lib/event-stream'
import type { ApiErrorBody } from '@/shared/types/api.types'
import type { ChatMessage, ChatSession, ChatStreamHandlers, SendMessagePayload } from '../types/chat.types'

const messagesPath = (sessionId: string) => `/chat/sessions/${encodeURIComponent(sessionId)}/messages`

function post(path: string, payload: SendMessagePayload, signal?: AbortSignal) {
  const token = authSession.getToken()
  return fetch(`${env.apiBaseUrl.replace(/\/$/, '')}${path}`, {
    method: 'POST',
    credentials: 'include',
    signal,
    headers: {
      'Content-Type': 'application/json',
      // JSON is acceptable too: request problems come back as a normal error body before any stream opens.
      Accept: 'text/event-stream, application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  })
}

async function toError(response: Response) {
  const body = (await response.json().catch(() => undefined)) as ApiErrorBody | undefined
  return new ApiRequestError(response.status, body)
}

/** The browser only talks to our backend; any model keys stay on the server. */
export const chatbotApi = {
  startSession: () => apiClient.post<ChatSession>('/chat/sessions').then((r) => r.data),

  /**
   * Streamed reply (server-sent events): `start`, then `delta` text chunks, then the final `message`.
   * Resolves with the final message; rejects if the stream ends without one.
   */
  stream: async (sessionId: string, payload: SendMessagePayload, handlers: ChatStreamHandlers, signal?: AbortSignal) => {
    const path = `${messagesPath(sessionId)}/stream`
    let response = await post(path, payload, signal)
    // An expired access token: refresh once and retry, like the axios client does.
    if (response.status === 401 && authSession.getToken() && (await authSession.refresh())) {
      response = await post(path, payload, signal)
    }
    if (!response.ok) throw await toError(response)
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('text/event-stream') || !response.body) {
      throw new ApiRequestError(response.status, undefined, contentType.includes('text/html')
        ? 'Expected a chat stream but got HTML. Is the API running?'
        : 'The chat reply couldn’t be read. Please try again.')
    }

    let id: string | undefined
    let final: ChatMessage | undefined
    await readEventStream(response.body, ({ event, data }) => {
      const parsed = JSON.parse(data) as Record<string, unknown>
      if (event === 'start') id = String(parsed.id)
      else if (event === 'delta' && id) handlers.onDelta(id, String(parsed.text ?? ''))
      else if (event === 'message') final = parsed as unknown as ChatMessage
      else if (event === 'error') throw new ApiRequestError(500, parsed as unknown as ApiErrorBody)
    })
    if (!final) throw new ApiRequestError(502, undefined, 'The reply was interrupted. Please try again.')
    return final
  },
}
