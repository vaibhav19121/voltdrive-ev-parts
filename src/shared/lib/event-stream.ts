import type { ApiErrorBody } from '@/shared/types/api.types'

/** A failed non-axios request (e.g. a streamed one), shaped so the shared error helpers can read it. */
export class ApiRequestError extends Error {
  readonly status: number
  readonly body?: ApiErrorBody

  constructor(status: number, body?: ApiErrorBody, message?: string) {
    super(message ?? body?.message ?? `Request failed (${status})`)
    this.name = 'ApiRequestError'
    this.status = status
    this.body = body
  }
}

export interface StreamEvent {
  event: string
  data: string
}

/**
 * Splits a server-sent-events body into events as bytes arrive. Handles events split across
 * chunks, CRLF line endings, multi-line data and comment lines. (EventSource can't be used:
 * it only does GET and can't send an Authorization header.)
 */
export async function readEventStream(body: ReadableStream<Uint8Array>, onEvent: (event: StreamEvent) => void) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const flush = (block: string) => {
    let event = 'message'
    const data: string[] = []
    for (const line of block.split('\n')) {
      if (!line || line.startsWith(':')) continue
      const colon = line.indexOf(':')
      const field = colon === -1 ? line : line.slice(0, colon)
      const value = colon === -1 ? '' : line.slice(colon + 1).replace(/^ /, '')
      if (field === 'event') event = value
      else if (field === 'data') data.push(value)
    }
    if (data.length) onEvent({ event, data: data.join('\n') })
  }
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    // stream: true keeps a multi-byte character that is split across chunks intact.
    const text = buffer + decoder.decode(value, { stream: true })
    // A CR at the very end may be the first half of a CRLF: keep it for the next chunk.
    const held = text.endsWith('\r') ? '\r' : ''
    buffer = text.slice(0, text.length - held.length).replace(/\r\n?/g, '\n')
    let end: number
    while ((end = buffer.indexOf('\n\n')) !== -1) {
      flush(buffer.slice(0, end))
      buffer = buffer.slice(end + 2)
    }
    buffer += held
  }
  if (buffer.trim()) flush(buffer.replace(/\r\n?/g, '\n'))
}
