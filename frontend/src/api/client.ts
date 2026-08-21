const BASE_URL = import.meta.env.VITE_API_URL ?? ''

export interface StorySentence {
  sentence_with_gap: string
  choices: string[]
  word_type: string
}

export async function fetchNextStorySentence(history: string[]): Promise<StorySentence> {
  const res = await fetch(`${BASE_URL}/api/games/story/next-sentence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ history }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
