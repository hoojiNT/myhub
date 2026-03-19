import { XMLParser } from 'fast-xml-parser'

export interface FeedItem {
  title: string
  url: string
  description?: string
  content?: string
  author?: string
  publishedAt: Date
  imageUrl?: string
  tags?: string[]
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  isArray: (name) => ['item', 'entry'].includes(name)
})

export async function fetchFeed(feedUrl: string): Promise<FeedItem[]> {
  const res = await fetch(feedUrl, {
    headers: { 'User-Agent': 'MyHub RSS Reader/1.0', 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(10000)
  })

  if (!res.ok) throw new Error(`Feed fetch failed: ${res.status}`)

  const xml = await res.text()
  const parsed = parser.parse(xml)

  // RSS 2.0
  if (parsed?.rss?.channel) {
    return parseRss2(parsed.rss.channel)
  }

  // Atom
  if (parsed?.feed?.entry) {
    return parseAtom(parsed.feed)
  }

  return []
}

function parseRss2(channel: any): FeedItem[] {
  const items: any[] = Array.isArray(channel.item) ? channel.item : [channel.item].filter(Boolean)
  return items.map(item => ({
    title: cleanText(item.title),
    url: item.link || item.guid?.['#text'] || item.guid || '',
    description: cleanText(item.description),
    content: item['content:encoded'] || item.description,
    author: item.author || item['dc:creator'],
    publishedAt: new Date(item.pubDate || item['dc:date'] || Date.now()),
    imageUrl: extractImage(item),
    tags: extractTags(item.category)
  })).filter(i => i.url && i.title)
}

function parseAtom(feed: any): FeedItem[] {
  const entries: any[] = Array.isArray(feed.entry) ? feed.entry : [feed.entry].filter(Boolean)
  return entries.map(entry => ({
    title: cleanText(entry.title?.['#text'] || entry.title),
    url: Array.isArray(entry.link)
      ? entry.link.find((l: any) => l['@_rel'] !== 'self')?.['@_href'] || entry.link[0]?.['@_href']
      : entry.link?.['@_href'] || entry.id,
    description: cleanText(entry.summary?.['#text'] || entry.summary),
    content: entry.content?.['#text'] || entry.content,
    author: entry.author?.name,
    publishedAt: new Date(entry.published || entry.updated || Date.now()),
    imageUrl: extractImage(entry),
    tags: extractTags(entry.category)
  })).filter(i => i.url && i.title)
}

function cleanText(val: unknown): string {
  if (!val) return ''
  const str = String(val)
  return str.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim()
}

function extractImage(item: any): string | undefined {
  return item['media:content']?.['@_url']
    || item['media:thumbnail']?.['@_url']
    || item.enclosure?.['@_url']
    || undefined
}

function extractTags(category: unknown): string[] {
  if (!category) return []
  const cats = Array.isArray(category) ? category : [category]
  return cats.map(c => (typeof c === 'string' ? c : c?.['#text'] || c?.['@_term'] || '')).filter(Boolean)
}
