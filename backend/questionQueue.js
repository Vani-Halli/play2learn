const { Ollama } = require("ollama");
const crypto = require("crypto");
const fs = require("fs").promises;
const path = require("path");

const ollama = new Ollama();

// Configuration
const CONFIG = {
  QUEUE_MIN: 5,           // Refill when queue drops below this
  QUEUE_TARGET: 15,       // Keep this many questions ready per subject/difficulty
  MODEL: "phi3:mini",     // Fast model for generation
  USED_QUESTIONS_FILE: path.join(__dirname, "used_questions.json"),
  GENERATION_INTERVAL: 5000, // Check every 5 seconds
};

// Question queues organized by subject and difficulty
// Structure: { "subject-difficulty": [questions...] }
const questionQueues = {};

// Track used question hashes to avoid duplicates
let usedHashes = new Set();

// Background generation status
let isGenerating = false;
let generationStats = {
  totalGenerated: 0,
  totalServed: 0,
  cacheHits: 0,
  cacheMisses: 0,
};

/**
 * Generate a hash for a question to detect duplicates
 */
function getQuestionHash(question) {
  const content = JSON.stringify({
    q: question.q,
    options: question.options,
    answer: question.answer,
  });
  return crypto.createHash("md5").update(content).digest("hex");
}

/**
 * Load used question hashes from disk
 */
async function loadUsedHashes() {
  try {
    const data = await fs.readFile(CONFIG.USED_QUESTIONS_FILE, "utf8");
    usedHashes = new Set(JSON.parse(data));
    console.log(`[Question Queue] Loaded ${usedHashes.size} used question hashes`);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("[Question Queue] Error loading used hashes:", error.message);
    }
    usedHashes = new Set();
  }
}

/**
 * Save used question hashes to disk
 */
async function saveUsedHashes() {
  try {
    await fs.writeFile(
      CONFIG.USED_QUESTIONS_FILE,
      JSON.stringify([...usedHashes]),
      "utf8"
    );
  } catch (error) {
    console.error("[Question Queue] Error saving used hashes:", error.message);
  }
}

/**
 * Get queue key for subject and difficulty
 */
function getQueueKey(subject, difficulty) {
  return `${subject.toLowerCase()}-${difficulty}`;
}

/**
 * Initialize queue for a subject/difficulty combination
 */
function initQueue(subject, difficulty) {
  const key = getQueueKey(subject, difficulty);
  if (!questionQueues[key]) {
    questionQueues[key] = [];
    console.log(`[Question Queue] Initialized queue for ${key}`);
  }
}

/**
 * Generate a single question using Ollama
 */
async function generateSingleQuestion(subject, difficulty) {
  const difficultyMap = { 0: "easy", 1: "medium", 2: "hard" };
  const difficultyLevel = difficultyMap[difficulty] || "medium";

  // Special prompt for aptitude - focus on math/logic
  let prompt;
  if (subject.toLowerCase() === "aptitude") {
    prompt = `Generate 1 mathematical aptitude question at ${difficultyLevel} level.

Focus on: arithmetic, percentages, ratios, time-distance-speed, profit-loss, number series, or basic algebra.

Return ONLY a JSON object with:
- "q": The question text (must be a math problem)
- "options": Array of 4 numerical answer choices
- "answer": Index 0-3 of correct option

Example: {"q":"If a train travels 120 km in 2 hours, what is its speed?","options":["40 km/h","50 km/h","60 km/h","80 km/h"],"answer":2}

Return ONLY the JSON object, no other text.`;
  } else {
    prompt = `Generate 1 quiz question for "${subject}" at ${difficultyLevel} level.

Return ONLY a JSON object with:
- "q": The question text
- "options": Array of 4 answer choices
- "answer": Index 0-3 of correct option

Example: {"q":"What is 2+2?","options":["3","4","5","6"],"answer":1}

Return ONLY the JSON object, no other text.`;
  }

  try {
    const response = await ollama.chat({
      model: CONFIG.MODEL,
      messages: [
        {
          role: "system",
          content: "You are a quiz question generator. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      format: "json",
    });

    let content = response.message.content.trim();
    content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "");
    const parsed = JSON.parse(content);

    // Validate question structure
    if (parsed.q && Array.isArray(parsed.options) && parsed.options.length === 4 && typeof parsed.answer === "number") {
      return parsed;
    }

    return null;
  } catch (error) {
    console.error(`[Question Queue] Generation error for ${subject}:`, error.message);
    return null;
  }
}

/**
 * Background worker to keep queues filled
 */
async function backgroundFiller() {
  if (isGenerating) return; // Prevent concurrent generation

  isGenerating = true;

  try {
    // Check all queues and refill if needed
    for (const key of Object.keys(questionQueues)) {
      const queue = questionQueues[key];
      
      if (queue.length < CONFIG.QUEUE_MIN) {
        const [subject, difficulty] = key.split("-");
        const needed = CONFIG.QUEUE_TARGET - queue.length;
        
        console.log(`[Question Queue] Refilling ${key}: ${queue.length}/${CONFIG.QUEUE_TARGET} (need ${needed})`);

        // Generate questions one at a time to avoid overwhelming Ollama
        for (let i = 0; i < needed && i < 3; i++) { // Max 3 per cycle
          const question = await generateSingleQuestion(subject, parseInt(difficulty));
          
          if (question) {
            const hash = getQuestionHash(question);
            
            if (!usedHashes.has(hash)) {
              queue.push(question);
              generationStats.totalGenerated++;
              console.log(`[Question Queue] Added question to ${key} (${queue.length}/${CONFIG.QUEUE_TARGET})`);
            } else {
              console.log(`[Question Queue] Skipped duplicate question for ${key}`);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error("[Question Queue] Background filler error:", error.message);
  } finally {
    isGenerating = false;
  }
}

/**
 * Start the background generation loop
 */
function startBackgroundGeneration() {
  console.log("[Question Queue] Starting background generation...");
  
  // Run immediately
  backgroundFiller();
  
  // Then run periodically
  setInterval(backgroundFiller, CONFIG.GENERATION_INTERVAL);
}

/**
 * Get a question from the queue (instant)
 */
async function getQuestion(subject, difficulty, count = 1) {
  const key = getQueueKey(subject, difficulty);
  initQueue(subject, difficulty);

  const queue = questionQueues[key];
  const available = queue.length;
  const questions = [];

  // Serve from queue first
  if (available > 0) {
    const fromQueue = Math.min(count, available);
    const queueQuestions = queue.splice(0, fromQueue);
    
    // Mark as used
    queueQuestions.forEach((q) => {
      usedHashes.add(getQuestionHash(q));
    });
    
    questions.push(...queueQuestions);
    generationStats.cacheHits++;
    generationStats.totalServed += fromQueue;
    
    console.log(`[Question Queue] Served ${fromQueue} questions from ${key} (${queue.length} remaining)`);
  }

  // If we need more questions, generate on demand
  const needed = count - questions.length;
  if (needed > 0) {
    generationStats.cacheMisses++;
    console.log(`[Question Queue] Need ${needed} more questions for ${key} - generating on demand`);
    
    for (let i = 0; i < needed; i++) {
      const question = await generateSingleQuestion(subject, difficulty);
      if (question) {
        questions.push(question);
        usedHashes.add(getQuestionHash(question));
      }
    }
  }
  
  // Save used hashes periodically (not on every request for performance)
  if (generationStats.totalServed % 10 === 0) {
    saveUsedHashes();
  }
  
  // Trigger background refill if needed
  if (queue.length < CONFIG.QUEUE_MIN) {
    setImmediate(backgroundFiller);
  }

  return questions;
}

/**
 * Pre-warm queues for common subjects on server start
 */
async function prewarmQueues() {
  console.log("[Question Queue] Pre-warming queues...");
  
  const commonSubjects = [
    { subject: "company questions", difficulty: 0 },
    { subject: "company questions", difficulty: 1 },
    { subject: "aptitude", difficulty: 0 },
    { subject: "aptitude", difficulty: 1 },
    { subject: "web development", difficulty: 0 },
    { subject: "web development", difficulty: 1 },
  ];

  // Initialize all queues
  commonSubjects.forEach(({ subject, difficulty }) => {
    initQueue(subject, difficulty);
  });

  // Generate initial batch
  console.log("[Question Queue] Generating initial question batch...");
  await backgroundFiller();
  
  console.log("[Question Queue] Pre-warming complete!");
}

/**
 * Get queue statistics
 */
function getStats() {
  const queueStats = {};
  
  for (const [key, queue] of Object.entries(questionQueues)) {
    queueStats[key] = {
      available: queue.length,
      target: CONFIG.QUEUE_TARGET,
      percentage: Math.round((queue.length / CONFIG.QUEUE_TARGET) * 100),
    };
  }

  return {
    ...generationStats,
    usedQuestions: usedHashes.size,
    queues: queueStats,
    isGenerating,
  };
}

/**
 * Initialize the question queue system
 */
async function initialize() {
  console.log("[Question Queue] Initializing...");
  
  await loadUsedHashes();
  await prewarmQueues();
  startBackgroundGeneration();
  
  console.log("[Question Queue] System ready!");
}

module.exports = {
  initialize,
  getQuestion,
  getStats,
};

// Made with Bob
