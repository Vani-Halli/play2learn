# Play2Learn Frontend

A gamified learning platform built with React + Vite that makes education fun and engaging!

## 🎮 Features

### AI-Powered Questions
- **Dynamic Question Generation**: Uses Ollama AI to generate unlimited unique questions
- **Subject-Specific**: Questions tailored to Company Questions, Aptitude, Web Development, and more
- **Difficulty Scaling**: Questions adapt based on player level (Easy, Medium, Hard)
- **Toggle Mode**: Switch between AI-generated and static questions anytime
- **Smart Tracking**: Prevents question repetition during gameplay

### Game Modes
- **Quiz Arena**: Battle against AI opponents with HP-based combat
- **Multiple Subjects**: Company Questions, Aptitude, Web Development, Game-Based Aptitude
- **Level Progression**: Advance through Trainee, Specialist, and Boss levels
- **Voice Control**: Answer questions using voice commands
- **Sound Effects**: Immersive audio feedback for actions

### Interactive Features
- **Leaderboard**: Track high scores across subjects
- **Profile System**: Firebase authentication with user profiles
- **Responsive Design**: Works on desktop and mobile devices
- **Visual Puzzles**: Pattern recognition challenges for aptitude training

## 🚀 Quick Start

### Prerequisites
1. **Node.js** (v18 or higher)
2. **Ollama** (for AI question generation)
3. **Backend Server** (must be running on port 5000)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Backend Setup
Make sure the backend server is running:

```bash
cd ../backend
node index.js
```

And Ollama is running:

```bash
ollama run llama3.2
```

## 📚 Documentation

- **[AI Questions Guide](../AI_QUESTIONS_GUIDE.md)** - Complete guide to AI-generated questions
- **[Ollama Integration](../OLLAMA_INTEGRATION.md)** - AI setup and configuration
- **[Sound Effects Guide](../SOUND_EFFECTS_GUIDE.md)** - Audio system documentation
- **[Enhancement Ideas](../ENHANCEMENT_IDEAS.md)** - Future feature roadmap

## 🎯 How to Play

1. **Login/Signup**: Create an account or login with existing credentials
2. **Choose Subject**: Select from available subjects (Company Questions, Aptitude, etc.)
3. **Start Game**: Battle against AI opponents by answering questions
4. **Answer Questions**: 
   - Click on options to select answers
   - Use voice commands (click "Use Voice" button)
   - Toggle between AI and static questions (🤖/📚 button)
5. **Progress**: Each correct answer damages opponent, wrong answers damage you
6. **Level Up**: Defeat opponents to advance to harder levels
7. **Compete**: Check leaderboard to see top scores

## 🔧 Configuration

### Toggle AI Questions
In `src/GameArena.jsx`:
```javascript
const [useAI, setUseAI] = useState(true); // true = AI, false = static
```

### API Endpoint
In `src/utils/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000';
```

### Firebase Config
In `src/firebaseConfig.js`:
```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  // ... other config
};
```

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Navigation
- **Firebase** - Authentication and database
- **Ollama AI** - Question generation
- **Web Speech API** - Voice recognition

## 📦 Build

```bash
# Production build
npm run build

# Preview production build
npm run preview
```

## 🎨 Project Structure

```
src/
├── components/          # Reusable components
│   ├── ConnectionStatus.jsx
│   └── VoiceTutor.jsx
├── contexts/           # React contexts
│   └── AuthContext.jsx
├── utils/              # Utility functions
│   ├── api.js         # API calls
│   └── sounds.js      # Sound effects
├── App.jsx            # Main app component
├── GameArena.jsx      # Quiz game component
├── AptitudePuzzle.jsx # Visual puzzle component
├── Login.jsx          # Authentication
├── SubjectSelect.jsx  # Subject selection
└── Leaderboard.jsx    # Score tracking
```

## 🐛 Troubleshooting

### Questions Not Loading
1. Ensure backend server is running on port 5000
2. Check Ollama is running: `ollama run llama3.2`
3. Check browser console for errors (F12)

### Voice Commands Not Working
- Grant microphone permissions when prompted
- Supported in Chrome, Edge, and Safari
- Say "option one", "option two", etc. or the full answer text

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

This project is part of the Play2Learn educational platform.

## 🤝 Contributing

Contributions are welcome! Please check the [Enhancement Ideas](../ENHANCEMENT_IDEAS.md) for potential improvements.

---

## React + Vite Template Info

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh
