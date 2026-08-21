import { Link } from 'react-router-dom'

const GAMES = [
  {
    id: 'story',
    title: 'Story Adventure',
    description: 'Help write a story by choosing the words — every choice takes it somewhere new!',
    emoji: '📖',
    path: '/games/story',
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
