# Troubleshooting AI Question Generation

## Problem: Questions Not Loading / API Requests Failing

If you see "⏳ Loading questions..." indefinitely or API requests fail with "Failed to load response data", follow these steps:

## Step 1: Check Backend Server

### Verify Backend is Running
```bash
# Check if backend is running on port 5000
curl http://localhost:5000/health
```

**Expected Response:**
```json
{"status":"ok","timestamp":"2026-04-20T..."}
```

**If it fails:**
```bash
# Start the backend server
cd Play2Learn/backend
node index.js
```

You should see:
```
Server running on port 5000
```

## Step 2: Check Ollama

### Verify Ollama is Running
```bash
# Check if Ollama is running
ollama list
```

**If Ollama is not running:**
```bash
# Start Ollama with llama3.2 model
ollama run llama3.2
```

### Test Ollama Connection
```bash
# Test the Ollama endpoint
curl http://localhost:5000/api/test-ollama
```

**Expected Response:**
```json
{"status":"ok","message":"Ollama is working","response":"Hello"}
```

## Step 3: Check CORS Configuration

The backend should allow requests from `http://localhost:5173`. Check the console logs in the backend terminal for CORS errors.

### Backend CORS Settings (in `backend/index.js`):
```javascript
const corsOptions = {
  origin: [
    'http://localhost:5173',  // Vite dev server
    'http://127.0.0.1:5173',  // Alternative localhost
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
```

## Step 4: Test Question Generation Manually

### Using curl:
```bash
curl -X POST http://localhost:5000/api/generate-questions \
  -H "Content-Type: application/json" \
  -d '{"subject":"Company Questions","difficulty":1,"count":3}'
```

### Using PowerShell:
```powershell
$body = @{
    subject = "Company Questions"
    difficulty = 1
    count = 3
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/generate-questions" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

**Expected Response:**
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
  "count": 3
}
```

## Step 5: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for errors related to:
   - CORS
   - Network timeouts
   - Failed fetch requests

### Common Console Errors:

#### "Failed to fetch"
- Backend server is not running
- Wrong API URL in `frontend/src/utils/api.js`

#### "CORS policy blocked"
- Backend CORS not configured correctly
- Frontend URL not in allowed origins

#### "Request timed out"
- Ollama is taking too long (>60 seconds)
- Ollama is not running
- System resources are low

## Step 6: Check Network Tab

1. Open DevTools (F12)
2. Go to Network tab
3. Filter by "generate-questions"
4. Check the request details:
   - **Status**: Should be 200
   - **Response**: Should contain questions array
   - **Time**: Should complete within 60 seconds

### Request Details to Check:
- **Request URL**: `http://localhost:5000/api/generate-questions`
- **Request Method**: POST
- **Status Code**: 200 OK
- **Request Payload**: Contains subject, difficulty, count

## Step 7: Check Backend Logs

Look at the backend terminal for detailed logs:

```
[Question Generation] Request received - Subject: Company Questions, Difficulty: 1, Count: 15
[Question Generation] Starting Ollama request...
[Question Generation] Ollama response received
[Question Generation] Raw response length: 1234
[Question Generation] Successfully generated 15 questions
[Question Generation] Sending response with 15 questions
```

### Common Backend Errors:

#### "Ollama error: connect ECONNREFUSED"
- Ollama is not running
- Start with: `ollama run llama3.2`

#### "Failed to parse Ollama response"
- Ollama returned invalid JSON
- Check raw response in logs
- Try regenerating questions

#### "Request timed out"
- Ollama is too slow
- Reduce question count in GameArena.jsx (line 235)
- Increase timeout in utils/api.js (line 7)

## Step 8: Fallback to Static Questions

If AI generation continues to fail:

1. Click the **🤖 AI** button in the game to switch to **📚 Static** mode
2. This uses pre-defined questions instead of AI-generated ones
3. You can play immediately without waiting for AI

## Step 9: Restart Everything

If all else fails, restart all services:

```bash
# Terminal 1: Stop and restart backend
# Press Ctrl+C to stop
cd Play2Learn/backend
node index.js

# Terminal 2: Stop and restart Ollama
# Press Ctrl+C to stop
ollama run llama3.2

# Terminal 3: Stop and restart frontend
# Press Ctrl+C to stop
cd Play2Learn/frontend
npm run dev
```

## Step 10: System Requirements Check

### Minimum Requirements:
- **RAM**: 8GB (16GB recommended for Ollama)
- **CPU**: 4 cores (8 cores recommended)
- **Disk**: 5GB free space for Ollama models
- **Node.js**: v18 or higher
- **Ollama**: Latest version

### Check System Resources:
```bash
# Check Node version
node --version

# Check Ollama version
ollama --version

# Check available RAM (Windows)
systeminfo | findstr "Available Physical Memory"
```

## Common Issues and Solutions

### Issue: "Loading questions..." never completes

**Solution:**
1. Check if backend is running: `curl http://localhost:5000/health`
2. Check if Ollama is running: `ollama list`
3. Check backend logs for errors
4. Try switching to Static mode

### Issue: Questions load but are low quality

**Solution:**
1. Increase difficulty level (play higher levels)
2. Modify the prompt in `backend/index.js` (line 115-135)
3. Try a different Ollama model (e.g., `llama3.1`)

### Issue: Questions repeat after a while

**Solution:**
- This is expected behavior when all questions are used
- System automatically clears history and starts fresh
- More questions are fetched when 70% are used

### Issue: Slow question generation (>30 seconds)

**Solution:**
1. Reduce question count in GameArena.jsx:
   ```javascript
   const response = await generateQuestions(subject, level, 5); // Reduce from 15 to 5
   ```
2. Use a smaller Ollama model
3. Upgrade system RAM/CPU
4. Switch to Static mode for instant questions

## Performance Optimization

### Reduce Question Count
In `frontend/src/GameArena.jsx`, line 235:
```javascript
const response = await generateQuestions(subject, level, 5); // Change 15 to 5
```

### Increase Timeout
In `frontend/src/utils/api.js`, line 7:
```javascript
const timeoutId = setTimeout(() => controller.abort(), 120000); // Change 60000 to 120000 (2 minutes)
```

### Use Faster Model
In `backend/index.js`, line 137:
```javascript
model: "llama3.2:1b" // Use smaller 1B parameter model instead of default
```

## Getting Help

If you're still having issues:

1. Check backend terminal logs
2. Check browser console (F12)
3. Check Network tab in DevTools
4. Try the manual curl test
5. Verify all services are running
6. Check system resources

## Quick Checklist

- [ ] Backend running on port 5000
- [ ] Ollama running with llama3.2
- [ ] Frontend running on port 5173
- [ ] No CORS errors in console
- [ ] Health endpoint responds: `curl http://localhost:5000/health`
- [ ] Test Ollama endpoint works: `curl http://localhost:5000/api/test-ollama`
- [ ] Browser console shows no errors
- [ ] Network tab shows 200 status for API calls
- [ ] Backend logs show successful question generation

If all checkboxes are checked and it still doesn't work, try restarting all services and your browser.