# 🔄 How to Restart Backend Server

## The Problem
Questions are repeating because:
1. Static question bank for "Company Questions" only has 4 questions (hardcoded)
2. Backend server needs restart to activate the new AI question generation API
3. AI will generate unlimited unique questions

## Solution: Restart Backend Server

### Step 1: Stop Current Backend
In **Terminal 1** (where backend is running):
- Press `Ctrl + C` to stop the server

### Step 2: Restart Backend
```bash
cd Play2Learn/backend
node index.js
```

### Step 3: Verify
You should see:
```
Server running on port 5000
```

### Step 4: Test in Browser
1. Refresh http://localhost:5173
2. Start a "Company Questions" game
3. Questions will now be AI-generated and unique!

## How to Verify It's Working

### Check Browser Console (F12):
- Should see: "Generated questions: 15"
- No "Failed to generate" errors

### Check Backend Terminal:
- Should see Ollama requests being processed
- No connection errors

## If Still Having Issues

### Issue: "connect ECONNREFUSED 127.0.0.1:11434"
**Solution**: Ollama service not running
```bash
ollama serve
```

### Issue: Questions still repeating
**Solution**: Clear browser cache and refresh
- Press `Ctrl + Shift + R` (hard refresh)
- Or clear localStorage in DevTools

### Issue: "AI question generator unavailable"
**Solution**: Check Ollama model
```bash
ollama list
# Should show llama3.2:latest

# If not, pull it:
ollama pull llama3.2
```

## What Happens After Restart

✅ AI generates 15 unique questions per session
✅ Questions are shuffled randomly
✅ Auto-fetches more when running low
✅ No more repetition!

## Quick Test

After restarting backend, run this in a new terminal:
```bash
curl -X POST http://localhost:5000/api/generate-questions -H "Content-Type: application/json" -d "{\"subject\":\"Company Questions\",\"difficulty\":1,\"count\":3}"
```

Should return JSON with 3 unique questions!

---

**Remember**: Backend must be restarted ONCE after adding new API endpoints!