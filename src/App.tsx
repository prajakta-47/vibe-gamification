import GamesWidget from './components/games/GamesWidget'

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>Game Vibe</h1>
        <p>Interactive Learning Platform</p>
      </header>
      <main>
        <GamesWidget 
          studentId="demo-user-123" 
          enrolledCourseId="mern" 
          onScoreSaved={(score) => console.log('Score saved:', score)}
        />
      </main>
      <footer>
        <p>&copy; 2026 Game Vibe Educational Tools</p>
      </footer>
    </div>
  )
}

export default App
