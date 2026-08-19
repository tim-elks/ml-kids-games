import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import GuessWordGame from './pages/GuessWordGame'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/games/guess-word" element={<GuessWordGame />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
