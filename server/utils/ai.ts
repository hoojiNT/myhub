import type { AiSourceSuggestion } from '../../shared/types/news'

const SUGGEST_PROMPT = (topic: string) => `You are a news aggregation assistant. Given the topic "${topic}", suggest 5 high-quality RSS feed sources.

Return a JSON array only, no markdown, no explanation:
[
  {"name": "Source Name", "url": "https://example.com/rss", "description": "Brief description", "category": "tech|news|finance|science|design|other"}
]

Rules:
- url must be a valid RSS/Atom feed URL ending in .xml, /rss, /feed, /atom, etc.
- Focus on well-known, actively maintained sources
- Prefer sources with English or Vietnamese content`

export async function suggestSources(topic: string): Promise<AiSourceSuggestion[]> {
  const config = useRuntimeConfig()

  // Try Workers AI first (free)
  try {
    const ai = hubAI()
    const result = await ai.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: [{ role: 'user', content: SUGGEST_PROMPT(topic) }],
      max_tokens: 512
    }) as { response?: string }

    const json = result?.response?.match(/\[[\s\S]+\]/)?.[0]
    if (json) return JSON.parse(json)
  }
  catch {}

  // Fallback: Claude API
  if (config.anthropicApiKey) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.anthropicApiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        messages: [{ role: 'user', content: SUGGEST_PROMPT(topic) }]
      })
    })

    if (res.ok) {
      const data = await res.json() as { content: Array<{ text: string }> }
      const text = data.content?.[0]?.text || ''
      const json = text.match(/\[[\s\S]+\]/)?.[0]
      if (json) return JSON.parse(json)
    }
  }

  return []
}
