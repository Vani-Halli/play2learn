# Ollama Integration Guide

## Overview
This project now integrates Ollama's llama3.2 model to generate dynamic, unique quiz questions for each game session. Questions are generated on-demand based on the subject and difficulty level.

## Features
✅ **Dynamic Question Generation**: Each time you play, new questions are generated using AI
✅ **Subject-Specific**: Questions tailored to the selected subject (Aptitude, Company Questions, Web Development, etc.)
✅ **Difficulty Scaling**: Questions adapt to your level (Easy, Medium, Hard)
✅ **Fallback System**: If Ollama is unavailable, the app falls back to static questions
✅ **Smart Validation**: Generated questions are validated to ensure proper format

## Prerequisites

### 1. Install Ollama
- Download from: https://ollama.ai
- Install for your operating system

### 2. Pull the llama3.2 Model
```bash
ollama pull llama3.2
```

### 3. Start Ollama Service
```bash
ollama serve
```
(This should run automatically on Windows, but you can start it manually if needed)

### 4. Verify Installation
```bash
ollama list
```
You should see `llama3.2:latest` in the list.

## How It Works

### Backend API Endpoint
**POST** `/api/generate-questions`

**Request Body:**
```json
{
  "subject": "Aptitude",
  "difficulty": 1,
  "count": 5
}
```

**Response:**
```json
{
  "questions": [
    {
      "q": "What is 25% of 200?",
      "options": ["40", "50", "60", "70"],
      "answer": 1
    }
  ],
  "subject": "Aptitude",
  "difficulty": "medium",
  "count": 5
}
```

### Frontend Integration
The `GameArena` component automatically:
1. Fetches new questions when the level or subject changes
2. Uses AI-generated questions if available
3. Falls back to static questions if Ollama is unavailable
4. Displays a loading state while generating questions

## Testing the Integration

### Method 1: Use the Test Script
```bash
node test-api.js
```

### Method 2: Test via Browser
1. Start both servers:
   - Backend: `cd Play2Learn/backend && node index.js`
   - Frontend: `cd Play2Learn/frontend && npm run dev`
2. Navigate to http://localhost:5173
3. Select a subject and start playing
4. Check browser console for API calls

### Method 3: Direct API Test
```bash
# PowerShell
Invoke-WebRequest -Uri "http://localhost:5000/api/generate-questions" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"subject":"Aptitude","difficulty":1,"count":3}'
```

## Configuration

### Adjust Question Count
In `GameArena.jsx`, modify the `useEffect` hook:
```javascript
const response = await generateQuestions(subject, level, 10); // Change 10 to desired count
```

### Toggle AI Questions
Set `useAI` state to `false` to use only static questions:
```javascript
const [useAI, setUseAI] = useState(false); // Disable AI questions
```

### Change AI Model
In `backend/index.js`, modify the model:
```javascript
const response = await ollama.chat({
  model: "llama3.2", // Change to "llama3", "phi3:mini", etc.
  // ...
});
```

## Troubleshooting

### Error: "Cannot POST /api/generate-questions"
**Solution**: Restart the backend server to load the new endpoint
```bash
cd Play2Learn/backend
node index.js
```

### Error: "connect ECONNREFUSED 127.0.0.1:11434"
**Solution**: Start Ollama service
```bash
ollama serve
```

### Error: "AI question generator unavailable"
**Solutions**:
1. Check if Ollama is running: `ollama list`
2. Verify llama3.2 is installed: `ollama pull llama3.2`
3. Check backend logs for detailed error messages
4. The app will automatically fall back to static questions

### Questions Not Changing
**Solution**: Clear the question cache by:
1. Changing the difficulty level
2. Selecting a different subject
3. Refreshing the page

## Performance Notes

- **First Request**: May take 5-10 seconds as the model loads
- **Subsequent Requests**: Usually 2-5 seconds
- **Caching**: Questions are cached per level/subject combination
- **Fallback**: Instant fallback to static questions if AI fails

## Subject-Specific Prompts

The AI generates different types of questions based on the subject:

- **Company Questions**: Real-world software development scenarios
- **Aptitude**: Logical reasoning, math, pattern recognition
- **Web Development**: HTML, CSS, JavaScript, frameworks, best practices
- **Game Based Aptitude**: Visual patterns and logic puzzles

## Future Enhancements

- [ ] Add question difficulty feedback loop
- [ ] Implement question history to avoid repeats
- [ ] Add user preferences for question types
- [ ] Support for multiple languages
- [ ] Integration with MCP servers for advanced features

## API Reference

### Generate Questions
```javascript
import { generateQuestions } from './utils/api';

const response = await generateQuestions(
  'Aptitude',  // subject
  1,           // difficulty (0=easy, 1=medium, 2=hard)
  5            // count
);
```

### Ask AI Tutor
```javascript
import { askTutor } from './utils/api';

const response = await askTutor(
  'Explain what is a closure in JavaScript?',
  'student123'  // optional student ID
);
```

## Support

For issues or questions:
1. Check the browser console for errors
2. Check backend terminal for logs
3. Verify Ollama is running: `ollama list`
4. Review this documentation

---

**Note**: The integration is designed to be resilient. If Ollama is unavailable, the app will seamlessly fall back to static questions, ensuring uninterrupted gameplay.