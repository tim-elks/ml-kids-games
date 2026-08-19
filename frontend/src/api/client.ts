const BASE_URL = import.meta.env.VITE_API_URL ?? ''

export interface GuessWordChallenge {
  prompt: string
  choices: string[]
  answer: string
}

export async function fetchGuessWordChallenge(): Promise<GuessWordChallenge> {
  const res = await fetch(`${BASE_URL}/api/games/guess-word`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
