
import 'server-only'
import Ably from 'ably'

let ablyClient: Ably.Rest | null = null

function getAblyClient() {
  const apiKey = process.env.ABLY_API_KEY

  if (!apiKey) {
    throw new Error('ABLY_API_KEY belum dikonfigurasi')
  }

  if (!ablyClient) {
    ablyClient = new Ably.Rest({ key: apiKey })
  }

  return ablyClient
}

export async function publishConversationEvent(
  conversationId: string,
  eventName: string,
  payload: Record<string, unknown>
) {
  if (!conversationId || !eventName) {
    throw new Error('Conversation dan event wajib diisi')
  }

  const client = getAblyClient()
  const channel = client.channels.get(
    `private-conversation:${conversationId}`
  )

  await channel.publish(eventName, payload)
}
    
