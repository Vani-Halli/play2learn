# Ollama Model Optimization Guide for Question Generation

## Current Issue
You're using `llama3.2` which is generating only 1 question per request instead of 5, causing slow performance.

## Fastest Ollama Models (Ranked by Speed)

### 1. **phi3:mini** (FASTEST - RECOMMENDED) ⚡
- **Size:** 2.3GB
- **Speed:** 3-5x faster than llama3.2
- **Quality:** Excellent for structured tasks like quiz questions
- **Best for:** Quick question generation

**Install:**
```bash
ollama pull phi3:mini
```

### 2. **gemma2:2b** (VERY FAST) ⚡⚡
- **Size:** 1.6GB
- **Speed:** 4-6x faster than llama3.2
- **Quality:** Good for simple questions
- **Best for:** Basic quiz questions

**Install:**
```bash
ollama pull gemma2:2b
```

### 3. **qwen2.5:0.5b** (ULTRA FAST) ⚡⚡⚡
- **Size:** 397MB
- **Speed:** 8-10x faster than llama3.2
- **Quality:** Decent for straightforward questions
- **Best for:** Speed-critical applications

**Install:**
```bash
ollama pull qwen2.5:0.5b
```

### 4. **tinyllama** (FASTEST BUT LOWER QUALITY) ⚡⚡⚡⚡
- **Size:** 637MB
- **Speed:** 10-15x faster than llama3.2
- **Quality:** Basic, may need more validation
- **Best for:** Testing/development

**Install:**
```bash
ollama pull tinyllama
```

## Recommended Setup

### For Best Balance (Speed + Quality):
```bash
ollama pull phi3:mini
```

Then update your backend to use `phi3:mini` instead of `llama3.2`.

## Performance Optimization Strategies

### Strategy 1: Use Faster Model (EASIEST)
Change model in `/backend/index.js`:
```javascript
model: "phi3:mini"  // Instead of "llama3.2"
```

### Strategy 2: Reduce Question Count
Generate fewer questions per request:
```javascript
// In frontend/src/utils/api.js
const count = 3;  // Instead of 5
```

### Strategy 3: Pre-generate Questions (BEST FOR PRODUCTION)
Generate questions in advance and cache them:

1. Create a question cache system
2. Generate 50-100 questions per subject during off-peak
3. Serve from cache during gameplay
4. Regenerate cache periodically

### Strategy 4: Parallel Generation
Generate questions in parallel batches:
```javascript
// Generate 5 questions as 5 parallel requests of 1 question each
const promises = Array(5).fill().map(() => generateSingleQuestion());
const questions = await Promise.all(promises);
```

### Strategy 5: Streaming Response
Use Ollama's streaming API for faster perceived performance:
```javascript
const response = await ollama.chat({
  model: "phi3:mini",
  messages: [...],
  stream: true  // Enable streaming
});
```

## Implementation Steps

### Step 1: Install Faster Model
```bash
# Open a new terminal
ollama pull phi3:mini
```

### Step 2: Update Backend Model
Edit `/backend/index.js` and change:
```javascript
model: "llama3.2"
```
to:
```javascript
model: "phi3:mini"
```

### Step 3: Restart Backend
```bash
# Stop current backend (Ctrl+C)
cd Play2Learn/backend
node index.js
```

### Step 4: Test Performance
Refresh browser and start a game. Questions should load 3-5x faster!

## Model Comparison Table

| Model | Size | Speed | Quality | Best Use Case |
|-------|------|-------|---------|---------------|
| **phi3:mini** | 2.3GB | ⚡⚡⚡⚡ | ⭐⭐⭐⭐⭐ | **RECOMMENDED** |
| gemma2:2b | 1.6GB | ⚡⚡⚡⚡⚡ | ⭐⭐⭐⭐ | Speed-critical |
| qwen2.5:0.5b | 397MB | ⚡⚡⚡⚡⚡⚡ | ⭐⭐⭐ | Ultra-fast |
| tinyllama | 637MB | ⚡⚡⚡⚡⚡⚡⚡ | ⭐⭐ | Testing only |
| llama3.2 | 2GB | ⚡⚡ | ⭐⭐⭐⭐⭐ | Current (slow) |

## Advanced: Question Caching System

### Create Question Cache
```javascript
// backend/questionCache.js
const cache = new Map();

function getCachedQuestions(subject, difficulty, count) {
  const key = `${subject}-${difficulty}`;
  const cached = cache.get(key) || [];
  
  if (cached.length >= count) {
    // Return random selection from cache
    return cached.sort(() => Math.random() - 0.5).slice(0, count);
  }
  
  return null; // Cache miss
}

function addToCache(subject, difficulty, questions) {
  const key = `${subject}-${difficulty}`;
  const existing = cache.get(key) || [];
  cache.set(key, [...existing, ...questions].slice(0, 100)); // Keep max 100
}
```

### Use Cache in API
```javascript
app.post('/api/generate-questions', async (req, res) => {
  const { subject, difficulty, count } = req.body;
  
  // Try cache first
  const cached = getCachedQuestions(subject, difficulty, count);
  if (cached) {
    return res.json({ questions: cached, source: 'cache' });
  }
  
  // Generate new questions
  const questions = await generateWithOllama(subject, difficulty, count);
  addToCache(subject, difficulty, questions);
  
  res.json({ questions, source: 'generated' });
});
```

## Troubleshooting

### Issue: Model Not Found
```bash
# List installed models
ollama list

# Pull the model
ollama pull phi3:mini
```

### Issue: Still Slow
1. Check system resources (RAM, CPU)
2. Try smaller model (gemma2:2b or qwen2.5:0.5b)
3. Reduce question count to 3
4. Implement caching

### Issue: Low Quality Questions
1. Use phi3:mini (best balance)
2. Improve prompt engineering
3. Add validation logic
4. Mix AI + static questions

## Recommended Production Setup

```javascript
// backend/index.js
const MODELS = {
  fast: 'phi3:mini',      // For real-time generation
  quality: 'llama3.2',    // For pre-generation/caching
  fallback: 'gemma2:2b'   // If phi3 fails
};

async function generateQuestions(subject, difficulty, count) {
  try {
    // Try fast model first
    return await generateWithModel(MODELS.fast, subject, difficulty, count);
  } catch (error) {
    console.log('Fast model failed, trying fallback...');
    return await generateWithModel(MODELS.fallback, subject, difficulty, count);
  }
}
```

## Performance Benchmarks (Approximate)

**Generating 5 Questions:**
- llama3.2: 30-60 seconds ❌
- phi3:mini: 8-15 seconds ✅
- gemma2:2b: 5-10 seconds ✅✅
- qwen2.5:0.5b: 3-6 seconds ✅✅✅

## Next Steps

1. **Immediate:** Install and switch to `phi3:mini`
2. **Short-term:** Implement question caching
3. **Long-term:** Pre-generate question pools during off-peak hours

---

**Quick Start Command:**
```bash
ollama pull phi3:mini
```

Then change `model: "llama3.2"` to `model: "phi3:mini"` in `/backend/index.js` and restart!