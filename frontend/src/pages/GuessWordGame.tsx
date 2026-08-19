import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { fetchGuessWordChallenge, type GuessWordChallenge } from '../api/client'

export default function GuessWordGame() {
  const [challenge, setChallenge] = useState<GuessWordChallenge | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadChallenge = useCallback(async () => {
    setLoading(true)
    setSelected(null)
    setError(null)
    try {
      const data = await fetchGuessWordChallenge()
      setChallenge(data)
    } catch {
      setError('Could not load challenge. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadChallenge()
  }, [loadChallenge])

  const handleChoice = (word: string) => {
    if (selected) return
    setSelected(word)
  }

  const isCorrect = selected === challenge?.answer

  return (
    <div className="page">
      <div className="game-box">
        <h2>🔤 Guess the Word</h2>

        {loading && <p>Loading challenge...</p>}

        {error && <p style={{ color: '#dc3545' }}>{error}</p>}

        {challenge && !loading && (
          <>
            <p style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#555' }}>
              {challenge.prompt}
            </p>

            {selected && (
              <p className={`result-message ${isCorrect ? 'success' : 'error'}`}>
                {isCorrect ? '🎉 Correct! Well done!' : `❌ Not quite! The answer was "${challenge.answer}".`}
              </p>
            )}

            <div className="choices">
              {challenge.choices.map((word) => {
                let cls = 'choice-btn'
                if (selected) {
                  if (word === challenge.answer) cls += ' correct'
                  else if (word === selected) cls += ' wrong'
                }
                return (
                  <button
                    key={word}
                    className={cls}
                    onClick={() => handleChoice(word)}
                    disabled={!!selected}
                  >
                    {word}
                  </button>
                )
              })}
            </div>

            {selected && (
              <button className="btn" onClick={loadChallenge}>
                Next Word →
              </button>
            )}
          </>
        )}
      </div>

      <Link to="/" className="back-link">← Back to games</Link>
    </div>
  )
}
