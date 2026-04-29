import React, { useEffect, useMemo, useRef, useState } from 'react';
import Leaderboard, { readLeaderboard, writeLeaderboard } from './Leaderboard';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './GameArena.css';
import AptitudePuzzle from './AptitudePuzzle';
import { generateQuestions } from './utils/api';
import { playSound, toggleSound, isSoundEnabled } from './utils/sounds';
import { checkAchievements } from './utils/achievements';
import BadgeDisplay, { BadgeNotification } from './components/BadgeDisplay';
import questionsData from './data/questions.json';

// Load questions from JSON file
const QUESTIONS_BY_SUBJECT = questionsData;
const DIFFICULTY_QUESTIONS_BY_SUBJECT = questionsData.difficulty;
const PUZZLES_BY_SUBJECT = questionsData.puzzles;

function GameArena() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const subject = (params.get('subject') || 'javascript').toLowerCase();
  const subjectTitle = subject === 'javascript' ? 'JavaScript' : subject === 'python' ? 'Python' : subject === 'htmlcss' ? 'HTML & CSS' : subject;
  const [playerHP, setPlayerHP] = useState(100);
  const [challengerHP, setChallengerHP] = useState(100);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState('');
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const [playerAnim, setPlayerAnim] = useState('');
  const [challengerAnim, setChallengerAnim] = useState('');
  const [timeLeft, setTimeLeft] = useState(15);
  const [suggestion, setSuggestion] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const LEVELS = useMemo(() => ([
    { name: 'Level 1: Trainee', challengerVideo: '/Videos/Challenger.mp4' },
    { name: 'Level 2: Specialist', challengerVideo: '/Videos/Blue.mp4' },
    { name: 'Level 3: Boss', challengerVideo: '/Videos/green.mp4' },
  ]), []);
  const [level, setLevel] = useState(0);
  const [aiQuestions, setAiQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [useAI, setUseAI] = useState(true); // Toggle to use AI-generated questions (enabled by default)
  const [askedQuestions, setAskedQuestions] = useState(new Set()); // Track asked questions
  
  // Achievement tracking
  const [newBadges, setNewBadges] = useState([]);
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadge, setCurrentBadge] = useState(null);
  const [minPlayerHP, setMinPlayerHP] = useState(100); // Track lowest HP for comeback achievement
  const [correctStreak, setCorrectStreak] = useState(0); // Track consecutive correct answers
  const [questionStartTime, setQuestionStartTime] = useState(null); // Track answer speed
  const [hadFastAnswer, setHadFastAnswer] = useState(false); // Track if any answer was fast

  // Placeholder video sources. Replace with your actual files in /public/Videos
  const playerVideo = '/Videos/player.mp4';
  const challengerVideo = (LEVELS[level] && LEVELS[level].challengerVideo) || '/Videos/Challenger.mp4';

  // Shuffle array utility
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Fetch AI-generated questions when level or subject changes, or when questions run out
  useEffect(() => {
    if (!useAI) return;
    
    // Check if we need new questions (exhausted current batch)
    const needsNewQuestions = aiQuestions.length === 0 || idx >= aiQuestions.length;
    if (!needsNewQuestions) return;
    
    let isCancelled = false;
    
    const fetchAIQuestions = async () => {
      setLoadingQuestions(true);
      try {
        console.log(`🔄 Requesting AI questions for ${subject}, level ${level} (idx: ${idx}/${aiQuestions.length})`);
        const response = await generateQuestions(subject, level, 3); // Request 3 questions for speed
        
        console.log('📦 Response received:', response);
        
        if (!isCancelled && response.questions && response.questions.length > 0) {
          // Shuffle questions to avoid repetition
          const shuffled = shuffleArray(response.questions);
          
          // If we're continuing (not starting fresh), append to existing questions
          if (idx >= aiQuestions.length && aiQuestions.length > 0) {
            console.log(`➕ Appending ${shuffled.length} new questions to existing ${aiQuestions.length}`);
            setAiQuestions(prev => [...prev, ...shuffled]);
          } else {
            // Fresh start
            setAiQuestions(shuffled);
            setIdx(0); // Reset question index only on fresh start
          }
          
          setAskedQuestions(new Set()); // Clear asked questions when new batch arrives
          console.log(`✅ Loaded ${shuffled.length} AI questions:`, shuffled.map(q => q.q));
        } else if (!isCancelled) {
          console.warn('⚠️ No questions received, falling back to static');
          setUseAI(false);
        }
      } catch (error) {
        console.error('❌ Failed to generate AI questions:', error.message);
        if (!isCancelled) {
          // Fallback to static questions on error
          console.log('📚 Switching to static questions');
          setUseAI(false);
          alert('AI question generation timed out. Switched to static questions. Click the 🤖 AI button to try again later.');
        }
      } finally {
        if (!isCancelled) {
          setLoadingQuestions(false);
        }
      }
    };

    fetchAIQuestions();
    
    return () => {
      isCancelled = true; // Prevent state updates if component unmounts or effect re-runs
    };
  }, [subject, level, useAI, idx, aiQuestions.length]);

  const questions = useMemo(() => {
    // Use AI-generated questions if available
    if (useAI && aiQuestions.length > 0) {
      return aiQuestions;
    }
    
    // Fallback to static questions (shuffled)
    const key = subject; // already lowercased
    const banks = DIFFICULTY_QUESTIONS_BY_SUBJECT[key];
    let questionSet = [];
    
    if (banks) {
      const bucket = level >= 2 ? 'hard' : level === 1 ? 'medium' : 'easy';
      questionSet = banks[bucket] || [];
    }
    
    if (questionSet.length === 0) {
      questionSet = QUESTIONS_BY_SUBJECT[key] || QUESTIONS_BY_SUBJECT.default;
    }
    
    // Shuffle static questions too
    return shuffleArray(questionSet);
  }, [subject, level, useAI, aiQuestions]);
  
  // Get current question - fetch new batch when running out
  const question = useMemo(() => {
    if (questions.length === 0) return null;
    
    // Return current question if within bounds
    if (idx < questions.length) {
      return questions[idx];
    }
    
    // If we've exhausted questions and using AI, show last question while loading
    if (useAI && loadingQuestions) {
      console.log(`⏳ Loading new questions, showing last question temporarily`);
      return questions[questions.length - 1]; // Show last question while loading
    }
    
    // Fallback: cycle through for static questions
    const questionIndex = idx % questions.length;
    return questions[questionIndex];
  }, [idx, questions, useAI, loadingQuestions]);

  const puzzles = useMemo(() => PUZZLES_BY_SUBJECT[subject] || null, [subject]);
  const usePuzzle = !!puzzles; // subjects that use visual puzzles
  const [generatedPuzzle, setGeneratedPuzzle] = useState(null);
  const puzzle = useMemo(() => {
    // prefer generated puzzle when in puzzle mode
    return usePuzzle ? generatedPuzzle : null;
  }, [usePuzzle, generatedPuzzle]);

  // Procedural puzzle generator
  const SHAPES = ['plus','circle','triangle','square'];
  const COLORS = ['blue','green','orange','red'];
  const tok = (shape, color) => `${shape}-${color}`;
  const randInt = (n) => Math.floor(Math.random()*n);
  const shuffle = (arr) => { const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=randInt(i+1); [a[i],a[j]]=[a[j],a[i]];} return a; };

  // Token helpers for rule engine (moved up so generators can use them)
  const tokenShape = (t) => {
    if (!t) return t;
    if (t.startsWith('plus')) return 'plus';
    if (t.startsWith('circle')) return 'circle';
    if (t.startsWith('triangle')) return 'triangle';
    if (t.startsWith('square')) return 'square';
    return t;
  };
  const tokenColor = (t) => {
    if (!t) return t;
    const parts = t.split('-');
    return parts[1] || null;
  };

  // Procedural puzzle generators with difficulty scaling
  const makeOptions = (correctTok, similarBias=0.7) => {
    // Generate distractors with increasing similarity (same shape or same color) as similarBias grows
    const distractors = new Set();
    const [cShape, cColor] = [tokenShape(correctTok), tokenColor(correctTok)];
    while (distractors.size < 3) {
      let s = SHAPES[randInt(SHAPES.length)];
      let c = COLORS[randInt(COLORS.length)];
      if (Math.random() < similarBias) {
        // keep either shape or color to increase confusion
        if (Math.random() < 0.5) { s = cShape; } else { c = cColor; }
      }
      const candidate = tok(s, c);
      if (candidate !== correctTok) distractors.add(candidate);
    }
    const options = shuffle([correctTok, ...Array.from(distractors)]).slice(0,4);
    return { options, answer: options.indexOf(correctTok) };
  };

  const genRowSequence = (size, similarity=0.5) => {
    const shapes = shuffle(SHAPES).slice(0, size);
    const colorMap = {};
    shapes.forEach(s => { colorMap[s] = COLORS[randInt(COLORS.length)]; });
    const sequence = shapes.map(s => tok(s, colorMap[s]));
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'));
    for (let c=0; c<size; c++) grid[0][c] = sequence[c];
    for (let c=0; c<size; c++) grid[1][c] = sequence[c];
    const unknownCol = randInt(size);
    const correctTok = grid[1][unknownCol];
    grid[1][unknownCol] = 'unknown';
    const { options, answer } = makeOptions(correctTok, similarity);
    return { grid, options, answer, rule: { type: 'row-sequence', axis: 'row', index: 1, sequence, cyclic: false }, explain: 'Match the row sequence.' };
  };

  const genColumnSequence = (size, similarity=0.6) => {
    const shapes = shuffle(SHAPES).slice(0, size);
    const colorMap = {};
    shapes.forEach(s => { colorMap[s] = COLORS[randInt(COLORS.length)]; });
    const sequence = shapes.map(s => tok(s, colorMap[s]));
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'));
    for (let r=0; r<size; r++) grid[r][0] = sequence[r];
    for (let r=0; r<size; r++) grid[r][1] = sequence[r];
    const unknownRow = randInt(size);
    const correctTok = grid[unknownRow][1];
    grid[unknownRow][1] = 'unknown';
    const { options, answer } = makeOptions(correctTok, similarity);
    return { grid, options, answer, rule: { type: 'column-sequence', axis: 'column', index: 1, sequence, cyclic: false }, explain: 'Match the column sequence.' };
  };

  const genSetCoverage = (size, similarity=0.5) => {
    // Each row must contain one of each shape (color-agnostic). Hide one cell.
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'));
    for (let r=0; r<size; r++) {
      const rowShapes = shuffle(SHAPES).slice(0, size);
      for (let c=0; c<size; c++) {
        const color = COLORS[randInt(COLORS.length)];
        grid[r][c] = tok(rowShapes[c], color);
      }
    }
    const ur = randInt(size); const uc = randInt(size);
    const correctTok = grid[ur][uc];
    grid[ur][uc] = 'unknown';
    const { options, answer } = makeOptions(correctTok, similarity);
    return { grid, options, answer, rule: { type: 'set-coverage' }, explain: 'Each row contains one of each shape.' };
  };

  const genCounting = (size, similarity=0.6) => {
    // Each column must contain a specified set of tokens at least once
    const set = [tok('plus', 'blue'), tok('circle', 'green')];
    const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'));
    for (let c=0; c<size; c++) {
      // place set items in random rows for this column
      const rows = shuffle(Array.from({ length: size }, (_, i) => i)).slice(0, set.length);
      for (let i=0; i<rows.length; i++) grid[rows[i]][c] = set[i];
      // fill remaining with random tokens
      for (let r=0; r<size; r++) if (grid[r][c] === 'empty') grid[r][c] = tok(SHAPES[randInt(SHAPES.length)], COLORS[randInt(COLORS.length)]);
    }
    const ur = randInt(size); const uc = randInt(size);
    const correctTok = grid[ur][uc];
    grid[ur][uc] = 'unknown';
    const { options, answer } = makeOptions(correctTok, similarity);
    return { grid, options, answer, rule: { type: 'counting', set, axis: 'column' }, explain: 'Each column contains at least one of each required token.' };
  };

  const generatePuzzle = (level) => {
    const size = level >= 2 ? 4 + (Math.random() < 0.3 ? 1 : 0) : level === 1 ? 4 : 3; // sometimes 5x5 on hard
    const similarity = level >= 2 ? 0.85 : level === 1 ? 0.7 : 0.5; // harder distractors on higher level
    const pick = Math.random();
    if (pick < 0.35) return genRowSequence(size, similarity);
    if (pick < 0.6) return genColumnSequence(size, similarity);
    if (pick < 0.85) return genSetCoverage(size, similarity);
    return genCounting(size, similarity);
  };

  // Generate a fresh puzzle whenever level/idx/subject changes in puzzle mode
  useEffect(() => {
    if (!usePuzzle) { setGeneratedPuzzle(null); return; }
    setGeneratedPuzzle(generatePuzzle(level));
  }, [usePuzzle, level, idx, subject]);
  const [puzzleSelected, setPuzzleSelected] = useState(null);
  const [selectedCorrect, setSelectedCorrect] = useState(null);

  

  // Rule engine
  const validatePuzzle = (pz, pickIndex) => {
    if (!pz) return false;
    const { grid, options, answer, rule } = pz;
    const candidate = options[pickIndex];
    // find unknown position
    let ur = -1, uc = -1;
    for (let r=0;r<grid.length;r++){
      const c = grid[r].indexOf('unknown');
      if (c !== -1){ ur=r; uc=c; break; }
    }
    if (ur === -1) return pickIndex === answer; // fallback

    // place candidate
    const g = grid.map(row => row.slice());
    g[ur][uc] = candidate;

    // rule types
    const checkRowSequence = () => {
      const seq = rule.sequence || [];
      const row = g[rule.index] || [];
      if (!row.length || !seq.length) return false;
      // If cyclic, allow wrapping; else exact match length
      for (let i=0;i<row.length;i++){
        const expected = rule.cyclic ? seq[i % seq.length] : seq[i];
        if (!expected) return false;
        if (row[i] !== expected) return false;
      }
      return true;
    };

    const checkColumnSequence = () => {
      const seq = rule.sequence || [];
      const colIdx = rule.index;
      for (let r=0;r<g.length;r++){
        const expected = rule.cyclic ? seq[r % seq.length] : seq[r];
        if (!expected) return false;
        if (g[r][colIdx] !== expected) return false;
      }
      return true;
    };

    const checkCounting = () => {
      const set = rule.set || [];
      const axis = rule.axis || 'row';
      const colCount = g[0]?.length || 0;
      const rowCount = g.length;
      if (axis === 'row'){
        return g.every(row => {
          const seen = new Set();
          for (const cell of row){ if (cell !== 'empty'){ seen.add(cell); } }
          return set.every(tok => seen.has(tok));
        });
      } else {
        for (let c=0;c<colCount;c++){
          const seen = new Set();
          for (let r=0;r<rowCount;r++){ const cell=g[r][c]; if (cell!=='empty') seen.add(cell); }
          if (!set.every(tok => seen.has(tok))) return false;
        }
        return true;
      }
    };

    const checkSetCoverage = () => {
      // each row contains exactly one of each SHAPE (color-agnostic)
      const shapes = ['plus','circle','triangle','square'];
      return g.every(row => {
        const seen = new Set();
        for (const cell of row){ if (cell!=='empty'){ seen.add(tokenShape(cell)); } }
        return shapes.every(s => seen.has(s));
      });
    };

    let ok = false;
    if (rule){
      switch(rule.type){
        case 'row-sequence': ok = rule.axis==='row' ? checkRowSequence() : checkColumnSequence(); break;
        case 'column-sequence': ok = checkColumnSequence(); break;
        case 'counting': ok = checkCounting(); break;
        case 'set-coverage': ok = checkSetCoverage(); break;
        default: ok = (pickIndex === answer);
      }
    } else {
      ok = (pickIndex === answer);
    }
    return ok;
  };

  // Reset score when subject changes
  useEffect(() => {
    setCorrectCount(0);
    setTotalCount(0);
    setPuzzleSelected(null);
    setSelectedCorrect(null);
  }, [subject]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Countdown and suggestion logic (timer scales by level). Hints suppressed for puzzle mode.
  useEffect(() => {
    if (paused || gameOver) return;
    const initial = Math.max(8, 15 - level * 2);
    setTimeLeft(initial);
    setSuggestion('');
    setQuestionStartTime(Date.now()); // Start timer for speed achievement
    const iv = setInterval(() => {
      setTimeLeft((t) => {
        if (selected !== null) return t; // stop counting when answered
        if (t <= 1) {
          clearInterval(iv);
          if (!usePuzzle && !suggestion) setSuggestion(generateSuggestion(question));
          return 0;
        }
        // Play tick sound when time is running low (last 5 seconds)
        if (t <= 5) {
          playSound('tick');
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, paused, level, usePuzzle]);

  // Reset puzzle pick on question advance
  useEffect(() => {
    setPuzzleSelected(null);
    setSelectedCorrect(null);
  }, [idx]);

  // Voice recognition setup/teardown
  useEffect(() => {
    return () => {
      try { recognitionRef.current && recognitionRef.current.stop(); } catch {}
    };
  }, []);

  const generateSuggestion = (q) => {
    const text = (q.q || '').toLowerCase();
    const opts = q.options.map((o) => o.toLowerCase());
    // simple keyword heuristics
    const heuristics = [
      ['strict equality', /===|strict/],
      ['filter', /filter|pass a test|subset/],
      ['let', /block-scoped|block scoped|mutable/],
      ['object', /typeof null|null/],
    ];
    for (const [optKeyword, re] of heuristics) {
      if (re.test(text)) {
        const idx = opts.findIndex((o) => o.includes(optKeyword));
        if (idx !== -1) return `Hint: Consider "${q.options[idx]}"`;
      }
    }
    // fallback: match any word overlap
    let best = 0, bestIdx = 0;
    opts.forEach((o, i) => {
      const score = o.split(/\W+/).reduce((s, w) => s + (w && text.includes(w) ? 1 : 0), 0);
      if (score > best) { best = score; bestIdx = i; }
    });
    return `Hint: Maybe "${q.options[bestIdx]}"`;
  };

  const toggleListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition is not supported in this browser.'); return; }
    if (!listening) {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (e) => {
        if (selected !== null || paused) return;
        const transcript = Array.from(e.results).map(r => r[0].transcript).join(' ').toLowerCase();
        // try to map spoken words to an option
        const numbered = transcript.match(/(option|choice|number|no\.?|answer)\s*(one|two|three|four|1|2|3|4|first|second|third|fourth|a|b|c|d)/);
        const words = ['one','two','three','four','1','2','3','4','first','second','third','fourth','a','b','c','d'];
        const numMap = { one:0, 1:0, first:0, a:0, two:1, 2:1, second:1, b:1, three:2, 3:2, third:2, c:2, four:3, 4:3, fourth:3, d:3 };
        let matchedIndex = null;
        if (numbered) {
          const token = numbered[2];
          matchedIndex = numMap[token];
        }
        if (matchedIndex == null) {
          matchedIndex = question.options.findIndex(op => transcript.includes(op.toLowerCase()));
        }
        if (matchedIndex != null && matchedIndex >= 0 && matchedIndex < question.options.length) {
          onSelect(matchedIndex);
        }
      };
      rec.onend = () => { setListening(false); };
      try { rec.start(); setListening(true); recognitionRef.current = rec; } catch {}
    } else {
      try { recognitionRef.current && recognitionRef.current.stop(); } catch {}
      setListening(false);
    }
  };

  const onSelect = (i) => {
    if (selected !== null || paused) return;
    setSelected(i);
    playSound('click'); // Play click sound on selection
    
    // Check answer speed for Speed Demon achievement
    const answerTime = questionStartTime ? (Date.now() - questionStartTime) / 1000 : 999;
    const isFastAnswer = answerTime < 5;
    if (isFastAnswer) setHadFastAnswer(true);
    
    const correct = usePuzzle ? validatePuzzle(puzzle, i) : (i === question.answer);
    if (usePuzzle) setSelectedCorrect(!!correct);
    setTotalCount((n) => n + 1);
    
    if (correct) {
      setResult('Correct!');
      setCorrectCount((n) => n + 1);
      setCorrectStreak((s) => s + 1); // Track streak
      setChallengerHP((hp) => Math.max(0, hp - 20));
      setChallengerAnim('hit');
      playSound('correct'); // Play success sound
    } else {
      setResult('Wrong!');
      setCorrectStreak(0); // Reset streak on wrong answer
      setPlayerHP((hp) => {
        const newHP = Math.max(0, hp - 20);
        setMinPlayerHP((min) => Math.min(min, newHP)); // Track lowest HP
        return newHP;
      });
      setPlayerAnim('hit');
      playSound('wrong'); // Play error sound
    }
    setSuggestion('');
    timerRef.current = setTimeout(() => {
      setSelected(null);
      setResult('');
      setPlayerAnim('');
      setChallengerAnim('');
      setIdx((v) => v + 1);
    }, 1200);
  };
  const gameOver = playerHP === 0 || challengerHP === 0;

  // Persist score to leaderboard and check achievements once per game over
  const [savedScore, setSavedScore] = useState(false);
  useEffect(() => {
    if (!gameOver || savedScore) return;
    const denom = totalCount || 0;
    const percent = denom ? (correctCount / denom) * 100 : 0;
    const name = localStorage.getItem('playerName') || 'Player';
    const key = subject;
    const list = readLeaderboard(key);
    
    // Check if this exact name+score combination already exists
    const isDuplicate = list.some(entry =>
      entry.name === name && Math.round(entry.score) === Math.round(percent)
    );
    
    // Only add if not a duplicate, or if it's a different score for the same name
    if (!isDuplicate) {
      const next = [...list, { name, score: percent, ts: Date.now() }]
        .sort((a,b) => b.score - a.score || a.ts - b.ts);
      writeLeaderboard(key, next);
    }
    
    // Check for achievements
    const won = challengerHP === 0;
    const perfectScore = denom > 0 && correctCount === denom;
    const comeback = won && minPlayerHP < 40;
    
    const unlockedBadges = checkAchievements({
      won,
      perfectScore,
      fastAnswer: hadFastAnswer,
      comeback,
      subject: key,
      level,
      correctStreak
    });
    
    if (unlockedBadges.length > 0) {
      setNewBadges(unlockedBadges);
      setCurrentBadge(unlockedBadges[0]);
      setShowBadgeNotification(true);
    }
    
    setSavedScore(true);
    // reset flag when restarting
  }, [gameOver, savedScore, correctCount, totalCount, subject, challengerHP, minPlayerHP, hadFastAnswer, level, correctStreak]);

  return (
    <div className="arena-page">
      <div className="arena-container">
        <div className="arena-header">
          <span className="subject-pill">{subjectTitle}</span>
          {/* Title intentionally removed per request */}
          <p className="arena-subtitle">Answer questions to defeat your opponent. Each mistake costs 20 HP.</p>
          <div className="arena-level" style={{opacity:.9, marginTop:8}}>{LEVELS[level]?.name}</div>
        </div>
        <div className="arena-stage">
          <div className="video-stack">
            <div className={`stage half left ${playerAnim}`}>
              <video src="/Videos/Player.mp4" autoPlay muted loop playsInline />
              <div className="overlay">
                <div className="hp-bar green"><div className="hp-fill" style={{ width: `${playerHP}%` }} /></div>
                <span className="label">Player</span>
              </div>
            </div>
            <div className={`stage half right ${challengerAnim}`}>
              <video src={challengerVideo} autoPlay muted loop playsInline />
              <div className="overlay">
                <div className="hp-bar red"><div className="hp-fill" style={{ width: `${challengerHP}%` }} /></div>
                <span className="label">Challenger</span>
              </div>
            </div>
          </div>
          <div className="quiz quiz-card">
            {!gameOver ? (
              <>
                {!usePuzzle && <h2 className="question">{question.q}</h2>}
                <div className="quiz-meta" style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:12}}>
                  <div className="timer" style={{opacity:0.9}}>
                    Time left: {timeLeft}s
                    {loadingQuestions && <span style={{marginLeft:8, fontSize:'0.9em'}}>⏳ Loading questions...</span>}
                  </div>
                  <div className="actions" style={{display:'flex', gap:8}}>
                    <button
                      className={`btn ${useAI ? 'yellow' : 'gray'}`}
                      onClick={() => {
                        playSound('click');
                        setUseAI(!useAI);
                        setIdx(0); // Reset to first question
                        setAskedQuestions(new Set()); // Clear asked questions
                      }}
                      type="button"
                      title={useAI ? 'Using AI-generated questions. Click to use static questions.' : 'Using static questions. Click to use AI-generated questions.'}
                    >
                      {useAI ? '🤖 AI' : '📚 Static'}
                    </button>
                    <button className="btn gray" onClick={toggleListening} type="button">{listening ? 'Stop Mic' : 'Use Voice'}</button>
                    <button
                      className="btn gray"
                      onClick={() => {
                        const enabled = toggleSound();
                        playSound('click');
                      }}
                      type="button"
                      title={isSoundEnabled() ? 'Mute sounds' : 'Enable sounds'}
                    >
                      {isSoundEnabled() ? '🔊' : '🔇'}
                    </button>
                    <button
                      className="btn red"
                      onClick={() => {
                        playSound('click');
                        navigate('/subjects');
                      }}
                      type="button"
                      title="Quit quiz and return to subject selection"
                    >
                      Quit
                    </button>
                  </div>
                </div>
                {usePuzzle ? (
                  <AptitudePuzzle
                    puzzle={puzzle}
                    disabled={selected !== null || paused}
                    selectedIndex={puzzleSelected}
                    onPick={(i)=>setPuzzleSelected(i)}
                    revealToken={selected !== null ? puzzle?.options?.[selected] : null}
                    correctState={selected !== null ? selectedCorrect : null}
                  />
                ) : (
                  <div className="options">
                    {question.options.map((op, i) => {
                      let cls = 'option';
                      if (selected !== null) {
                        if (i === question.answer && selected === i) cls += ' correct';
                        else if (selected === i && i !== question.answer) cls += ' wrong';
                      }
                      return (
                        <button key={i} className={cls} onClick={() => onSelect(i)} disabled={selected !== null || paused}>
                          {op}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="controls">
                  <button
                    className="btn yellow"
                    disabled={usePuzzle ? (puzzleSelected==null || selected!==null || paused) : true}
                    onClick={() => { if(usePuzzle && puzzleSelected!=null) onSelect(puzzleSelected); }}
                  >
                    Submit
                  </button>
                  <button className="btn gray" onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
                </div>
                {!usePuzzle && suggestion && selected === null && (
                  <div className="result" style={{opacity:0.9}}>{suggestion}</div>
                )}
                {result && <div className="result">{result}</div>}
              </>
            ) : (
              <div className="gameover">
                {playerHP === 0 ? 'Game Over - Challenger Wins!' : 'Victory - You Win!'}
                <div className="score" style={{marginTop:12}}>
                  Score: {correctCount}/{totalCount} ({totalCount ? Math.round((correctCount/totalCount)*100) : 0}%)
                </div>
                
                {/* Show newly unlocked badges */}
                {newBadges.length > 0 && (
                  <div style={{marginTop:16, padding:'12px', background:'rgba(245,158,11,0.1)', borderRadius:'8px', border:'1px solid rgba(245,158,11,0.3)'}}>
                    <div style={{fontSize:'1.1rem', fontWeight:'bold', color:'#F59E0B', marginBottom:8}}>
                      🎉 {newBadges.length} New Badge{newBadges.length > 1 ? 's' : ''} Unlocked!
                    </div>
                    <div style={{display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap'}}>
                      {newBadges.map((badge, i) => (
                        <div key={i} style={{fontSize:'2rem', cursor:'pointer'}} title={badge.name}>
                          {badge.icon}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Compact badge display */}
                <BadgeDisplay compact={true} />
                
                <div className="go-actions" style={{display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center'}}>
                  {playerHP > 0 && level < LEVELS.length - 1 && (
                    <button className="btn yellow" onClick={() => {
                      playSound('levelup'); // Play level up sound
                      setIdx(0);
                      setSelected(null);
                      setResult('');
                      setPlayerHP(100);
                      setChallengerHP(100);
                      setPlayerAnim('');
                      setChallengerAnim('');
                      setMinPlayerHP(100);
                      setCorrectStreak(0);
                      setHadFastAnswer(false);
                      setLevel((lv) => lv + 1);
                    }}>Next Level</button>
                  )}
                  <button className="btn yellow" onClick={() => {
                    playSound('click');
                    setPlayerHP(100);
                    setChallengerHP(100);
                    setIdx(0);
                    setSelected(null);
                    setResult('');
                    setCorrectCount(0);
                    setTotalCount(0);
                    setLevel(0);
                    setMinPlayerHP(100);
                    setCorrectStreak(0);
                    setHadFastAnswer(false);
                    setSavedScore(false);
                  }}>Restart</button>
                  <button className="btn gray" onClick={() => { playSound('click'); navigate('/subjects'); }}>Back</button>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Leaderboard subject={subject} limit={5} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Badge Notification Popup */}
      {showBadgeNotification && currentBadge && (
        <BadgeNotification
          badge={currentBadge}
          onClose={() => {
            const nextIndex = newBadges.indexOf(currentBadge) + 1;
            if (nextIndex < newBadges.length) {
              setCurrentBadge(newBadges[nextIndex]);
            } else {
              setShowBadgeNotification(false);
              setCurrentBadge(null);
            }
          }}
        />
      )}
    </div>
  );
}

export default GameArena;
