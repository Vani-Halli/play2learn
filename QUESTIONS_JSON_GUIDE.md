# Questions JSON Format Guide

## Overview
All game questions are now stored in `/frontend/src/data/questions.json` for easy management and updates. This guide explains the JSON structure and how to add new questions.

## JSON Structure

### 1. Basic Questions (Subject-Based)
Questions organized by subject without difficulty levels:

```json
{
  "subject-name": [
    {
      "q": "Question text here?",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "answer": 0
    }
  ]
}
```

**Available Subjects:**
- `default` - General JavaScript questions (fallback)
- `company questions` - Real-world workplace scenarios
- `aptitude` - Math and logic problems
- `web development` - HTML, CSS, and web technologies

### 2. Difficulty-Based Questions
Questions organized by subject AND difficulty level:

```json
{
  "difficulty": {
    "subject-name": {
      "easy": [...questions...],
      "medium": [...questions...],
      "hard": [...questions...]
    }
  }
}
```

**Difficulty Mapping:**
- `easy` → Level 0 (Trainee)
- `medium` → Level 1 (Specialist)
- `hard` → Level 2+ (Boss)

### 3. Visual Puzzles
Special puzzle format for game-based aptitude:

```json
{
  "puzzles": {
    "game based aptitude": [
      {
        "grid": [
          ["shape-color", "shape-color", "shape-color", "unknown"],
          ["empty", "empty", "empty", "empty"]
        ],
        "options": ["shape-color", "shape-color", "shape-color", "shape-color"],
        "answer": 0,
        "rule": {
          "type": "row-sequence",
          "axis": "row",
          "index": 1,
          "sequence": ["shape-color", "shape-color"],
          "cyclic": true
        },
        "explain": "Explanation of the pattern"
      }
    ]
  }
}
```

## Question Format Details

### Question Object Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `q` | string | ✅ Yes | The question text |
| `options` | array | ✅ Yes | Array of 4 answer options (strings) |
| `answer` | number | ✅ Yes | Index of correct answer (0-3) |

### Example Question

```json
{
  "q": "What does === mean in JavaScript?",
  "options": [
    "Assignment operator",
    "Strict equality comparison",
    "Loose equality comparison",
    "Type coercion operator"
  ],
  "answer": 1
}
```

**Note:** The `answer` field uses 0-based indexing:
- `0` = First option
- `1` = Second option
- `2` = Third option
- `3` = Fourth option

## Adding New Questions

### Step 1: Choose the Right Location

**For general questions (all difficulty levels):**
Add to the subject array at the root level:
```json
{
  "your-subject": [
    { "q": "...", "options": [...], "answer": 0 }
  ]
}
```

**For difficulty-specific questions:**
Add to the appropriate difficulty level:
```json
{
  "difficulty": {
    "your-subject": {
      "easy": [
        { "q": "...", "options": [...], "answer": 0 }
      ]
    }
  }
}
```

### Step 2: Add Your Questions

1. Open `/frontend/src/data/questions.json`
2. Find the appropriate section
3. Add your question object(s)
4. Ensure proper JSON formatting (commas, brackets, quotes)
5. Save the file

### Step 3: Test Your Questions

1. Refresh your browser (Ctrl+R or Cmd+R)
2. Start a game with your subject
3. Verify questions appear correctly
4. Check that the correct answer is marked properly

## Adding a New Subject

To add a completely new subject:

1. **Add basic questions:**
```json
{
  "new subject name": [
    { "q": "Question 1?", "options": ["A", "B", "C", "D"], "answer": 0 },
    { "q": "Question 2?", "options": ["A", "B", "C", "D"], "answer": 1 }
  ]
}
```

2. **Add difficulty-based questions (optional but recommended):**
```json
{
  "difficulty": {
    "new subject name": {
      "easy": [
        { "q": "Easy question?", "options": ["A", "B", "C", "D"], "answer": 0 }
      ],
      "medium": [
        { "q": "Medium question?", "options": ["A", "B", "C", "D"], "answer": 1 }
      ],
      "hard": [
        { "q": "Hard question?", "options": ["A", "B", "C", "D"], "answer": 2 }
      ]
    }
  }
}
```

3. **Update the subject selection UI** (if needed) in the appropriate component

## Best Practices

### Question Writing Tips

1. **Be Clear and Concise**
   - Use simple, direct language
   - Avoid ambiguous wording
   - Keep questions focused on one concept

2. **Create Good Distractors**
   - Make wrong answers plausible
   - Avoid obviously incorrect options
   - Test common misconceptions

3. **Difficulty Progression**
   - Easy: Basic concepts, straightforward
   - Medium: Application of concepts, some complexity
   - Hard: Advanced topics, edge cases, tricky scenarios

4. **Real-World Relevance**
   - Use practical examples
   - Include workplace scenarios (for company questions)
   - Reference current best practices

### JSON Formatting

1. **Always validate JSON syntax** before saving
2. **Use consistent formatting** (2 or 4 space indentation)
3. **Add commas** between array elements and object properties
4. **Use double quotes** for all strings
5. **Escape special characters** in strings if needed

### Testing Checklist

- [ ] JSON file is valid (no syntax errors)
- [ ] Questions display correctly in game
- [ ] Correct answers are marked properly
- [ ] All 4 options are visible
- [ ] Questions cycle properly
- [ ] Difficulty levels work as expected

## Common Issues and Solutions

### Issue: Questions Not Loading

**Possible Causes:**
1. JSON syntax error (missing comma, bracket, quote)
2. Invalid file path
3. Browser cache

**Solutions:**
1. Validate JSON using a JSON validator
2. Check file is at `/frontend/src/data/questions.json`
3. Hard refresh browser (Ctrl+Shift+R)

### Issue: Wrong Answer Marked as Correct

**Cause:** Incorrect `answer` index

**Solution:** Remember 0-based indexing:
```json
{
  "options": ["First", "Second", "Third", "Fourth"],
  "answer": 0  // Points to "First"
}
```

### Issue: Questions Repeat Too Quickly

**Cause:** Not enough questions in the pool

**Solution:** Add more questions to the subject/difficulty level

## Example: Complete Subject Addition

Here's a complete example of adding a "Python" subject:

```json
{
  "python": [
    {
      "q": "Which keyword is used to define a function in Python?",
      "options": ["function", "def", "func", "define"],
      "answer": 1
    },
    {
      "q": "What is the output of print(type([]))?",
      "options": ["<class 'array'>", "<class 'list'>", "<class 'tuple'>", "<class 'dict'>"],
      "answer": 1
    }
  ],
  "difficulty": {
    "python": {
      "easy": [
        {
          "q": "How do you create a comment in Python?",
          "options": ["// comment", "/* comment */", "# comment", "<!-- comment -->"],
          "answer": 2
        }
      ],
      "medium": [
        {
          "q": "What does the 'with' statement do?",
          "options": [
            "Creates a loop",
            "Defines a function",
            "Manages context and resources",
            "Imports a module"
          ],
          "answer": 2
        }
      ],
      "hard": [
        {
          "q": "What is the output of [x for x in range(3)] * 2?",
          "options": [
            "[0, 1, 2, 0, 1, 2]",
            "[0, 2, 4]",
            "[[0, 1, 2], [0, 1, 2]]",
            "Error"
          ],
          "answer": 0
        }
      ]
    }
  }
}
```

## Need Help?

If you encounter issues:
1. Check the browser console for errors (F12)
2. Validate your JSON at https://jsonlint.com
3. Review this guide for proper formatting
4. Check existing questions for reference examples

## Related Files

- `/frontend/src/data/questions.json` - The questions database
- `/frontend/src/GameArena.jsx` - Component that loads and uses questions
- `/backend/index.js` - AI question generation (alternative to JSON)

---

**Last Updated:** 2026-04-20