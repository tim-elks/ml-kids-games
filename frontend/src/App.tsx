import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import StoryGame from './pages/GuessWordGame'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/games/story" element={<StoryGame />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
