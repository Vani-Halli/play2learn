# AI-Generated Questions Guide

## Overview
Play2Learn now uses AI-generated questions by default for all game modes! This provides unlimited, unique questions that adapt to different difficulty levels and subjects.

## Features

### 🤖 Dynamic Question Generation
- **AI-Powered**: Uses Ollama with Llama 3.2 model to generate questions
- **Subject-Specific**: Questions tailored to each subject (Company Questions, Aptitude, Web Development, etc.)
- **Difficulty Scaling**: Questions adapt based on your current level (Easy, Medium, Hard)
- **No Repetition**: Smart tracking prevents asking the same question twice
- **Automatic Refresh**: New questions are fetched when running low

### 🎮 Toggle Between AI and Static Questions
You can switch between AI-generated and static (hardcoded) questions anytime during gameplay:
- **🤖 AI Button**: Yellow when active - uses AI-generated questions
- **📚 Static Button**: Gray when active - uses pre-defined questions

## How It Works

### Question Generation Process
1. When you start a game, the system requests questions from the backend
2. Backend uses Ollama AI to generate unique questions based on:
   - **Subject**: The topic you selected (e.g., "Company Questions", "Aptitude")
   - **Difficulty**: Your current level (0=Easy, 1=Medium, 2=Hard)
   - **Count**: Number of questions to generate (default: 15)
3. Questions are shuffled to ensure variety
4. System tracks asked questions to avoid repetition
5. When 70% of questions are used, more are automatically fetched

### Question Format
Each AI-generated question includes:
```json
{
  "q": "Question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 0  // Index of correct answer (0-3)
}
```

## Subject-Specific Question Types

### Company Questions
- Real-world software development scenarios
- Problem-solving situations
- Best practices and decision-making
- Example: "Sprint demo in 10 minutes: your API returns 500 in prod..."

### Aptitude
- Logical reasoning
- Mathematical problems
- Pattern recognition
- Number series and calculations

### Web Development
- HTML, CSS, JavaScript concepts
- Frameworks and libraries
- Performance optimization
- Best practices and semantic markup

### Game Based Aptitude
- Visual pattern puzzles (uses procedural generation, not AI)
- Shape and color logic
- Grid-based reasoning

## Configuration

### Enable/Disable AI Questions
In `GameArena.jsx`, line 211:
```javascript
const [useAI, setUseAI] = useState(true); // true = AI, false = static
```

### Adjust Question Count
In `GameArena.jsx`, line 235:
```javascript
const response = await generateQuestions(subject, level, 15); // Change 15 to desired count
```

### Modify Timeout
In `utils/api.js`, line 7:
```javascript
const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 seconds
```

## Requirements

### Backend Requirements
1. **Ollama**: Must be installed and running
   ```bash
   ollama run llama3.2
   ```

2. **Backend Server**: Must be running on port 5000
   ```bash
   cd Play2Learn/backend
   node index.js
   ```

3. **Dependencies**: Ensure all npm packages are installed
   ```bash
   cd Play2Learn/backend
   npm install
   ```

### Frontend Requirements
1. **Vite Dev Server**: Running on port 5173
   ```bash
   cd Play2Learn/frontend
   npm run dev
   ```

## Troubleshooting

### Questions Not Loading
1. **Check Ollama**: Ensure Ollama is running
   ```bash
   ollama run llama3.2
   ```

2. **Check Backend**: Verify backend server is running
   - Open http://localhost:5000/health
   - Should return: `{"status":"ok","timestamp":"..."}`

3. **Check Console**: Look for errors in browser console (F12)

### Slow Question Generation
- AI generation can take 10-30 seconds depending on your system
- A loading indicator shows "⏳ Loading questions..." during generation
- Consider reducing question count if too slow

### Fallback to Static Questions
If AI generation fails:
1. System automatically falls back to static questions
2. Click the "🤖 AI / 📚 Static" toggle to manually switch
3. Check backend logs for error details

## API Endpoint

### Generate Questions
**POST** `/api/generate-questions`

**Request Body:**
```json
{
  "subject": "Company Questions",
  "difficulty": 1,
  "count": 5
}
```

**Response:**
```json
{
  "questions": [
    {
      "q": "Question text?",
      "options": ["A", "B", "C", "D"],
      "answer": 0
    }
  ],
  "subject": "Company Questions",
  "difficulty": "medium",
  "count": 5
}
```

## Benefits of AI Questions

### For Players
- ✅ Unlimited unique questions
- ✅ Never see the same question twice
- ✅ Questions adapt to your skill level
- ✅ More engaging and challenging
- ✅ Real-world scenarios and practical problems

### For Developers
- ✅ No need to manually create hundreds of questions
- ✅ Easy to add new subjects
- ✅ Questions stay fresh and relevant
- ✅ Automatic difficulty scaling
- ✅ Reduced maintenance burden

## Future Enhancements

Potential improvements:
- [ ] Save player performance to personalize difficulty
- [ ] Generate questions based on weak areas
- [ ] Multi-language support
- [ ] Question quality rating system
- [ ] Community-contributed question templates
- [ ] Integration with more AI models

## Credits

- **AI Model**: Llama 3.2 by Meta
- **AI Runtime**: Ollama
- **Question Generation**: Custom prompt engineering
- **Integration**: Play2Learn development team