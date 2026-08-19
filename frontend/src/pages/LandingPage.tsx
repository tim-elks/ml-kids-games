import { Link } from 'react-router-dom'

const GAMES = [
  {
    id: 'guess-word',
    title: 'Guess the Word',
    description: 'Look at the picture and pick the right word!',
    emoji: '🔤',
    path: '/games/guess-word',
  },
]

export default function LandingPage() {
  return (
    <div className="page">
      <h1>📚 Learn to Read!</h1>
      <h2>Pick a game to play</h2>
      <div className="games-grid">
        {GAMES.map((game) => (
          <Link key={game.id} to={game.path} className="card">
            <div className="emoji">{game.emoji}</div>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
