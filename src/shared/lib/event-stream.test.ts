import { describe, expect, it } from 'vitest'
import { readEventStream, type StreamEvent } from './event-stream'

function body(...chunks: string[]) {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
}

async function collect(...chunks: string[]) {
  const events: StreamEvent[] = []
  await readEventStream(body(...chunks), (e) => events.push(e))
  return events
}

describe('readEventStream', () => {
  it('parses named events in Spring’s format', async () => {
    expect(await collect('event:start\ndata:{"id":"m1"}\n\nevent:delta\ndata:{"text":"Hi"}\n\n')).toEqual([
      { event: 'start', data: '{"id":"m1"}' },
      { event: 'delta', data: '{"text":"Hi"}' },
    ])
  })

  it('reassembles events split across chunks, including a split UTF-8 character', async () => {
    const bytes = new TextEncoder().encode('event:delta\ndata:{"text":"₹500"}\n\n')
    const cut = bytes.indexOf(0xe2) + 1 // in the middle of "₹"
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, cut))
        c.enqueue(bytes.slice(cut))
        c.close()
      },
    })
    const events: StreamEvent[] = []
    await readEventStream(stream, (e) => events.push(e))
    expect(events).toEqual([{ event: 'delta', data: '{"text":"₹500"}' }])
  })

  it('does not split an event when a CRLF is cut between chunks', async () => {
    expect(await collect('event:delta\r', '\ndata:x\r\n\r', '\n')).toEqual([{ event: 'delta', data: 'x' }])
  })

  it('handles CRLF, a space after the colon, multi-line data, comments and a missing final blank line', async () => {
    expect(await collect(': keep-alive\r\n\r\nevent: note\r\ndata: one\r\ndata: two\r\n\r\ndata: last')).toEqual([
      { event: 'note', data: 'one\ntwo' },
      { event: 'message', data: 'last' },
    ])
  })
})
