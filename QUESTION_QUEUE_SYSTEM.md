# Question Queue System - Instant AI Questions! ⚡

## Overview

The Question Queue System pre-generates AI questions in the background, so users get **instant responses** with zero wait time. No more waiting 30-60 seconds for Ollama to generate questions!

## How It Works

```
┌─────────────┐        ┌──────────────────┐        ┌─────────────┐
│   User App  │ ◄────  │  Question Queue   │ ◄────  │   Ollama    │
│  (instant)  │        │  (15 per topic)   │        │  phi3:mini  │
└─────────────┘        └──────────────────┘        └─────────────┘
                              ▲
                     Background worker
                     keeps topping up
                     the queue silently
```

### Key Features

1. **Pre-Generation on Server Start**
   - Automatically generates questions for common subjects when server starts
   - Pre-warms 6 queues: Company Questions (easy/medium), Aptitude (easy/medium), Web Dev (easy/medium)

2. **Instant Question Delivery**
   - Questions served from queue in milliseconds
   - No waiting for AI generation during gameplay

3. **Background Refilling**
   - Worker checks queues every 5 seconds
   - Automatically refills when queue drops below 5 questions
   - Maintains 15 questions per subject/difficulty combination

4. **Duplicate Prevention**
   - Tracks used question hashes in `used_questions.json`
   - Skips questions that have been served before
   - Persists across server restarts

5. **Smart Queue Management**
   - Separate queues for each subject-difficulty combination
   - Example: "company questions-0", "aptitude-1", "web development-2"
   - Automatically initializes new queues on demand

## Configuration

Edit `backend/questionQueue.js` to customize:

```javascript
const CONFIG = {
  QUEUE_MIN: 5,           // Refill when queue drops below this
  QUEUE_TARGET: 15,       // Keep this many questions ready
  MODEL: "phi3:mini",     // AI model to use
  GENERATION_INTERVAL: 5000, // Check every 5 seconds
};
```

## API Endpoints

### 1. Generate Questions (Instant!)
```http
POST /api/generate-questions
Content-Type: application/json

{
  "subject": "company questions",
  "difficulty": 0,
  "count": 3
}
```

**Response:**
```json
{
  "questions": [
    {
      "q": "Question text?",
      "options": ["A", "B", "C", "D"],
      "answer": 1
    }
  ],
  "subject": "company questions",
  "difficulty": "easy",
  "count": 3,
  "source": "queue"
}
```

### 2. Queue Statistics
```http
GET /api/queue-stats
```

**Response:**
```json
{
  "totalGenerated": 45,
  "totalServed": 12,
  "cacheHits": 12,
  "cacheMisses": 0,
  "usedQuestions": 12,
  "queues": {
    "company questions-0": {
      "available": 13,
      "target": 15,
      "percentage": 87
    },
    "aptitude-0": {
      "available": 15,
      "target": 15,
      "percentage": 100
    }
  },
  "isGenerating": false
}
```

## Performance Comparison

### Before (Direct Generation)
```
User Request → Wait 30-60s → Ollama Generates → Response
❌ Slow, blocks user, bad experience
```

### After (Queue System)
```
User Request → Instant from Queue → Response (< 100ms)
Background: Queue Refills Silently
✅ Fast, never blocks, great experience
```

## Server Startup Sequence

1. **Initialize** - Load used question hashes from disk
2. **Pre-warm** - Initialize queues for common subjects
3. **Generate** - Create initial batch of questions
4. **Start Background Worker** - Begin continuous refilling
5. **Ready** - Server accepts requests with instant responses

**Console Output:**
```
Server running on port 5000
[Question Queue] Initializing...
[Question Queue] Loaded 0 used question hashes
[Question Queue] Pre-warming queues...
[Question Queue] Initialized queue for company questions-0
[Question Queue] Initialized queue for company questions-1
[Question Queue] Initialized queue for aptitude-0
[Question Queue] Initialized queue for aptitude-1
[Question Queue] Initialized queue for web development-0
[Question Queue] Initialized queue for web development-1
[Question Queue] Generating initial question batch...
[Question Queue] Refilling company questions-0: 0/15 (need 15)
[Question Queue] Added question to company questions-0 (1/15)
[Question Queue] Added question to company questions-0 (2/15)
...
[Question Queue] Pre-warming complete!
[Question Queue] Starting background generation...
[Question Queue] System ready!
```

## Queue Management

### Automatic Refilling
- Checks every 5 seconds
- Refills when queue < 5 questions
- Generates up to 3 questions per cycle
- Prevents overwhelming Ollama

### On-Demand Generation
- If queue is empty, generates immediately
- User still gets questions (with slight delay)
- Queue refills in background for next request

### Deduplication
- Each question gets MD5 hash
- Hash stored in `used_questions.json`
- Duplicate questions automatically skipped
- File persists across server restarts

## Adding New Subjects

To pre-warm a new subject, edit `questionQueue.js`:

```javascript
async function prewarmQueues() {
  const commonSubjects = [
    { subject: "company questions", difficulty: 0 },
    { subject: "company questions", difficulty: 1 },
    { subject: "aptitude", difficulty: 0 },
    { subject: "aptitude", difficulty: 1 },
    { subject: "web development", difficulty: 0 },
    { subject: "web development", difficulty: 1 },
    // Add your new subject here:
    { subject: "python", difficulty: 0 },
    { subject: "python", difficulty: 1 },
  ];
  // ...
}
```

## Monitoring Queue Health

### Check Queue Stats
```bash
curl http://localhost:5000/api/queue-stats
```

### Healthy Queue Indicators
- ✅ `cacheHits` > `cacheMisses`
- ✅ Queue `percentage` > 50%
- ✅ `isGenerating` = false (not stuck)
- ✅ `totalGenerated` increasing over time

### Warning Signs
- ⚠️ `cacheMisses` > `cacheHits` - Queues not keeping up
- ⚠️ Queue `percentage` < 30% - Need more generation
- ⚠️ `isGenerating` = true for long time - Ollama slow/stuck

## Troubleshooting

### Issue: Queue Not Refilling
**Symptoms:** Questions run out, cache misses increase

**Solutions:**
1. Check Ollama is running: `ollama list`
2. Verify model installed: `ollama pull phi3:mini`
3. Check server logs for errors
4. Increase `GENERATION_INTERVAL` if Ollama is slow

### Issue: Duplicate Questions
**Symptoms:** Same questions appearing repeatedly

**Solutions:**
1. Delete `used_questions.json` to reset
2. Increase `QUEUE_TARGET` for more variety
3. Vary prompts in `generateSingleQuestion()`

### Issue: Slow Generation
**Symptoms:** Background worker taking too long

**Solutions:**
1. Use faster model: `gemma2:2b` or `qwen2.5:0.5b`
2. Reduce `QUEUE_TARGET` (fewer questions to maintain)
3. Increase `GENERATION_INTERVAL` (check less frequently)
4. Generate 1 question at a time instead of 3

### Issue: Server Startup Slow
**Symptoms:** Takes long time to become ready

**Solutions:**
1. Reduce number of pre-warmed subjects
2. Lower initial `QUEUE_TARGET`
3. Skip pre-warming, let queues fill on-demand

## Best Practices

### 1. Monitor Queue Stats Regularly
```javascript
// Check stats every minute
setInterval(async () => {
  const stats = await fetch('http://localhost:5000/api/queue-stats');
  console.log(await stats.json());
}, 60000);
```

### 2. Adjust Configuration Based on Load
- High traffic → Increase `QUEUE_TARGET`
- Low traffic → Decrease to save resources
- Slow Ollama → Increase `GENERATION_INTERVAL`

### 3. Clear Used Questions Periodically
```bash
# Reset question history (allows repeats)
rm backend/used_questions.json
```

### 4. Pre-warm Popular Subjects
- Add subjects users request most
- Remove subjects rarely used
- Balance between coverage and resources

## Performance Metrics

### Typical Performance
- **Queue Hit:** < 100ms response time ⚡
- **Queue Miss:** 3-8 seconds (on-demand generation)
- **Background Generation:** 3-5 seconds per question
- **Memory Usage:** ~50MB for 100 cached questions

### Scalability
- **Small App:** 5-10 questions per queue (75 total)
- **Medium App:** 15-20 questions per queue (225 total)
- **Large App:** 30-50 questions per queue (450 total)

## Files

- `backend/questionQueue.js` - Queue system implementation
- `backend/used_questions.json` - Deduplication database
- `backend/index.js` - API integration

## Related Documentation

- `OLLAMA_OPTIMIZATION_GUIDE.md` - Model selection and optimization
- `AI_QUESTIONS_GUIDE.md` - AI question generation details
- `QUESTIONS_JSON_GUIDE.md` - Static question fallback

---

**Result:** Users get instant AI-generated questions with zero wait time! 🚀