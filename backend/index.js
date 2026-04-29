const express = require("express");
const cors = require("cors");
const admin = require("./firebaseAdmin");
const questionQueue = require("./questionQueue");

const app = express();

// Enhanced CORS configuration
const corsOptions = {
  origin: [
    'http://localhost:5173',  // Vite dev server
    'http://127.0.0.1:5173',  // Alternative localhost
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

const { Ollama } = require("ollama");
const ollama = new Ollama();

app.use(cors(corsOptions));
app.use(express.json()); // to parse JSON body

// Initialize question queue system on server start
questionQueue.initialize().catch(err => {
  console.error('[Server] Failed to initialize question queue:', err);
});

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test endpoint to check Ollama connection
app.get('/api/test-ollama', async (req, res) => {
  try {
    const response = await ollama.chat({
      model: "llama3.2",
      messages: [{ role: "user", content: "Say 'Hello'" }]
    });
    res.json({ status: 'ok', message: 'Ollama is working', response: response.message.content });
  } catch (err) {
    res.status(500).json({ status: 'error', message: 'Ollama not responding', error: err.message });
  }
});

// ✅ Verify Firebase ID Token endpoint
app.post("/verifyToken", async (req, res) => {
  const { token } = req.body;

  if (!token) return res.status(400).json({ error: "Token missing" });

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    // decodedToken has uid, email, etc.
    res
      .status(200)
      .json({
        success: true,
        uid: decodedToken.uid,
        email: decodedToken.email,
      });
  } catch (err) {
    console.error("Token verification failed:", err);
    res.status(401).json({ error: "Invalid token" });
  }
});

// 🎙️ AI Tutor endpoint for Voice Q&A
app.post("/api/tutor", async (req, res) => {
  const { message, studentId } = req.body;

  if (!message) return res.status(400).json({ error: "Message missing" });

  try {
    const response = await ollama.chat({
      model: "llama3.2",
      messages: [
        {
          role: "system",
          content: `You are a friendly tutor for kids on Play2Learn. 
                    Keep answers short, simple and encouraging. 
                    Use examples kids can relate to.`
        },
        {
          role: "user",
          content: message
        }
      ]
    });

    res.json({ 
      answer: response.message.content,
      studentId 
    });

  } catch (err) {
    console.error("Ollama error:", err);
    res.status(500).json({ error: "AI tutor unavailable. Is Ollama running?" });
  }
});

// 🎯 Generate dynamic quiz questions using Ollama with Queue System
app.post("/api/generate-questions", async (req, res) => {
  const { subject, difficulty, count = 3 } = req.body;

  console.log(`[Question API] Request - Subject: ${subject}, Difficulty: ${difficulty}, Count: ${count}`);

  if (!subject) {
    console.error('[Question API] Error: Subject missing');
    return res.status(400).json({ error: "Subject missing" });
  }

  try {
    // Get questions from queue (instant if available!)
    const questions = await questionQueue.getQuestion(subject, difficulty, count);

    if (questions.length === 0) {
      console.error('[Question API] No questions available');
      return res.status(500).json({ error: "Failed to generate questions" });
    }

    const difficultyMap = { 0: "easy", 1: "medium", 2: "hard" };
    const difficultyLevel = difficultyMap[difficulty] || "medium";

    console.log(`[Question API] ✅ Served ${questions.length} questions instantly from queue`);
    res.json({
      questions,
      subject,
      difficulty: difficultyLevel,
      count: questions.length,
      source: 'queue' // Indicate questions came from pre-generated queue
    });

  } catch (err) {
    console.error("[Question API] Error:", err);
    res.status(500).json({
      error: "Failed to retrieve questions",
      details: err.message
    });
  }
});

// 📊 Get question queue statistics
app.get("/api/queue-stats", (req, res) => {
  try {
    const stats = questionQueue.getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: "Failed to get queue stats" });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
