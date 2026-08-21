import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchNextStorySentence, type StorySentence } from '../api/client'

/** Replace ___ with a highlighted blank slot in a sentence. */
function SentenceWithGap({ sentence, choices, chosen }: {
  sentence: string
  choices: string[]
  chosen: string | null
}) {
  const parts = sentence.split('___')

  return (
    <div className="story-sentence current">
      <span>{parts[0]}</span>
      {chosen ? (
        <span className="filled-word">{chosen}</span>
      ) : (
        <span className="blank-slot">
          {'_'.repeat(Math.max(...choices.map(w => w.length)))}
        </span>
      )}
      <span>{parts[1]}</span>
    </div>
  )
}

export default function StoryGame() {
  const [current, setCurrent] = useState<StorySentence | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const [pendingHistory, setPendingHistory] = useState<string[]>([])
  const [chosen, setChosen] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchNextStorySentence(pendingHistory).then((data) => {
      if (!cancelled) {
        setCurrent(data)
        setLoading(false)
      }
    }).catch(() => {
      if (!cancelled) {
        setError('Could not load the next sentence. Is the backend running?')
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [pendingHistory])

  const handleChoose = (word: string) => {
    if (chosen || !current) return
    setChosen(word)
  }

  const handleNext = () => {
    if (!current || !chosen) return
    const completed = current.sentence_with_gap.replace('___', chosen)
    const newHistory = [...history, completed]
    setHistory(newHistory)
    setChosen(null)
    setError(null)
    setLoading(true)
    setPendingHistory(newHistory)
  }

  const handleNewStory = () => {
    setHistory([])
    setCurrent(null)
    setChosen(null)
    setError(null)
    setLoading(true)
    setPendingHistory([])
  }

  return (
    <div className="page">
      <div className="game-box story-box">
        <h2>📖 Story Adventure</h2>
        <p className="story-subtitle">Choose a word to shape the story!</p>

        {history.length > 0 && (
          <div className="story-history">
            {history.map((sentence, i) => (
              <span key={i} className="story-sentence done">{sentence} </span>
            ))}
          </div>
        )}

        {loading && <p className="loading-text">✨ Writing the next sentence…</p>}
        {error && <p className="error-text">{error}</p>}

        {current && !loading && (
          <>
            <SentenceWithGap
              sentence={current.sentence_with_gap}
              choices={current.choices}
              chosen={chosen}
            />

            {!chosen && (
              <div className="story-prompt">Which word do you want in the story?</div>
            )}

            {chosen && (
              <div className="chosen-feedback">✨ Great choice!</div>
            )}

            <div className="choices story-choices">
              {current.choices.map((word) => (
                <button
                  key={word}
                  className={`choice-btn story-choice${chosen === word ? ' selected' : ''}`}
                  onClick={() => handleChoose(word)}
                  disabled={!!chosen}
                >
                  {word}
                </button>
              ))}
            </div>

            {chosen && (
              <div className="story-actions">
                <button className="btn" onClick={handleNext}>
                  Next Sentence →
                </button>
                <button className="btn btn-secondary" onClick={handleNewStory}>
                  New Story
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Link to="/" className="back-link">← Back to games</Link>
    </div>
  )
}

