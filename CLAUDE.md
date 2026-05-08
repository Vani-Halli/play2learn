# Play2Learn

A gamified learning platform that transforms education into an interactive journey with 2D characters and subject-based challenges.

## Project Structure

```
Play2Learn/
├── backend/          # Express.js API server
│   ├── index.js      # Main server entry point
│   ├── firebaseAdmin.js
│   ├── questionQueue.js
│   └── serviceAccountKey.json (gitignored)
└── frontend/         # React + Vite app
    ├── src/
    │   ├── App.jsx
    │   ├── components/
    │   └── contexts/
    └── public/
```

## Tech Stack

- **Frontend**: React 19, Vite 7, React Router, Framer Motion, GSAP, TailwindCSS
- **Backend**: Express.js, Firebase Admin SDK, Ollama (local AI)
- **Auth**: Firebase Authentication
- **AI**: Ollama with llama3.2 model for question generation and tutoring

## Development Commands

```bash
# Start frontend (from Play2Learn/frontend)
npm run dev          # Runs on http://localhost:5173

# Start backend (from Play2Learn/backend)
node index.js        # Runs on http://localhost:5000

# Install dependencies
cd Play2Learn/frontend && npm install
cd Play2Learn/backend && npm install
```

## API Endpoints

- `GET /health` - Health check
- `POST /verifyToken` - Verify Firebase ID token
- `POST /api/tutor` - AI tutor for voice Q&A
- `POST /api/generate-questions` - Generate quiz questions
- `GET /api/queue-stats` - Question queue statistics
- `GET /api/test-ollama` - Test Ollama connection

## Requirements

- Node.js 18+
- Ollama running locally with llama3.2 model
- Firebase project with Authentication enabled

## Notes

- Frontend uses JSX files (not .js) for React components
- serviceAccountKey.json must be in backend/ folder (never commit this)
- CORS configured for localhost:5173 (Vite dev server)
