# ViBe Gamification 🎮

Interactive educational games integrated into the student dashboard to enhance engagement and learning outcomes.

## 🚀 Overview

ViBe Gamification brings a suite of interactive games (Hangman & Crossword) tailored to students' enrolled courses. Whether it's MERN, Python, or DevOps, students can reinforce their knowledge through daily challenges and track their progress.

## ✨ Key Features

- **🎯 Course-Aware Challenges**: Content is dynamically scoped to the student's current course (MERN, React, Node, Python, DevOps).
- **🕹️ Interactive Games**:
  - **Hangman**: SVG-based gallows, keyboard support, and hint system.
  - **Crossword**: Intelligent grid movement, progress tracking, and validation.
- **🔥 Daily Streaks**: Encourages daily participation with a 7-day streak display.
- **🎨 Modern UI/UX**: Built with React, Lucide icons, and a themeable design system that supports light/dark modes.
- **📱 Responsive Design**: Fully accessible and works across different screen sizes.

## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Vanilla CSS (Modern CSS Variables)

## 📁 Project Structure

```text
src/
├── components/games/    # Core game components (Hangman, Crossword, Widget)
├── data/               # Word banks and puzzle definitions
├── types/              # TypeScript interfaces and types
├── utils/              # Helper functions and generators
└── routes/             # Backend API route definitions
```

## 🏗️ Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🧩 Integration Guide

### Embedding the Games Widget

To add the games to the student dashboard:

```tsx
import GamesWidget from './components/games/GamesWidget';

function StudentDashboard() {
  return (
    <GamesWidget
      studentId={currentUser.id}
      enrolledCourseId="mern"
      onScoreSaved={(score) => {
        // Save score to your backend
        console.log('Score saved:', score);
      }}
    />
  );
}
```

### Backend Setup

Register the games router in your Express application:

```ts
import gamesRouter from './routes/games';
app.use('/api/games', gamesRouter);
```

## 📊 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/games/daily-challenge` | Fetch today's hangman word and crossword grid |
| `POST` | `/api/games/score` | Save a student's game result |
| `GET` | `/api/games/progress/:userId` | Retrieve student streak and game history |

## 🤝 Contributing

We welcome contributions! Please check the `TODO` section in the original documentation or open an issue to discuss new features.

---

Developed with ❤️ for the ViBe Platform.
