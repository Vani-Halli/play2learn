# Achievement Badge System Guide

## Overview
Play2Learn features a comprehensive achievement badge system that rewards players for various accomplishments. Badges are stored in localStorage and persist across sessions.

## Available Badges

### 🏆 First Victory (Common)
- **Description**: Win your first game
- **How to Unlock**: Defeat the challenger in any game mode
- **Rarity**: Common

### 💯 Perfect Score (Rare)
- **Description**: Answer all questions correctly in a game
- **How to Unlock**: Get 100% accuracy in a complete game
- **Rarity**: Rare

### ⚡ Speed Demon (Uncommon)
- **Description**: Answer a question in under 5 seconds
- **How to Unlock**: Select the correct answer within 5 seconds of the question appearing
- **Rarity**: Uncommon

### 👑 Comeback King (Epic)
- **Description**: Win after your HP dropped below 40
- **How to Unlock**: Win a game after your HP falls below 40 at any point
- **Rarity**: Epic

### 🎓 Subject Master (Legendary)
- **Description**: Complete all 3 levels in any subject
- **How to Unlock**: Beat Level 1 (Trainee), Level 2 (Specialist), and Level 3 (Boss) in the same subject
- **Rarity**: Legendary

### 🔥 Streak Master (Rare)
- **Description**: Answer 5 questions correctly in a row
- **How to Unlock**: Get 5 consecutive correct answers without any mistakes
- **Rarity**: Rare

### 📚 Quick Learner (Uncommon)
- **Description**: Complete 10 games
- **How to Unlock**: Finish 10 games (win or lose)
- **Rarity**: Uncommon

### 🥇 Champion (Epic)
- **Description**: Win 5 games in a row
- **How to Unlock**: Win 5 consecutive games without losing
- **Rarity**: Epic

### 💪 Dedicated Player (Rare)
- **Description**: Play for 3 days in a row
- **How to Unlock**: Play at least one game on 3 consecutive days
- **Rarity**: Rare

### 🗺️ Explorer (Uncommon)
- **Description**: Try all available subjects
- **How to Unlock**: Play at least one game in 5 different subjects
- **Rarity**: Uncommon

## Badge Rarity System

Badges are categorized by rarity, which affects their visual appearance:

- **Common** (Gray): Easy to obtain, basic achievements
- **Uncommon** (Green): Moderate difficulty, requires some effort
- **Rare** (Blue): Challenging achievements, requires skill or dedication
- **Epic** (Purple): Very difficult, requires exceptional performance
- **Legendary** (Gold): Extremely rare, ultimate achievements

## How Badges Work

### Tracking
- All badge progress is automatically tracked in localStorage
- Stats include: total games, wins, perfect games, streaks, subjects tried, etc.
- Progress persists across browser sessions

### Unlocking
- Badges are checked and unlocked automatically at the end of each game
- When you unlock a badge, a celebration popup appears
- Multiple badges can be unlocked in a single game

### Display
- **Game Over Screen**: Shows newly unlocked badges and a compact view of all badges
- **Profile**: Full badge collection with locked/unlocked status
- **Progress Tracking**: See how close you are to unlocking each badge

## Badge Notification System

When you unlock a badge:
1. A full-screen celebration popup appears
2. Shows the badge icon, name, description, and rarity
3. If multiple badges are unlocked, they appear one after another
4. Click "Continue" to proceed to the next badge or close the popup

## Viewing Your Badges

### In-Game
- After completing a game, newly unlocked badges are highlighted
- Compact badge display shows your top 5 badges

### Profile Page
- View all badges (unlocked and locked)
- See unlock dates for earned badges
- Track progress towards locked badges
- Locked badges show "???" for the name but reveal the description

## Tips for Unlocking Badges

### Speed Demon ⚡
- Read questions quickly
- Know your subject well
- Use keyboard shortcuts if available
- Practice makes perfect!

### Comeback King 👑
- Don't give up when HP is low
- Focus on accuracy over speed
- Use hints wisely
- Stay calm under pressure

### Subject Master 🎓
- Master one subject at a time
- Practice on lower levels first
- Learn from mistakes
- Use AI questions for variety

### Streak Master 🔥
- Focus on accuracy
- Take your time on each question
- Don't rush
- Use voice commands if it helps

### Champion 🥇
- Consistent practice
- Learn patterns in questions
- Master multiple subjects
- Stay focused across games

### Dedicated Player 💪
- Play at least once daily
- Set a reminder
- Even a quick game counts
- Build the habit!

## Technical Details

### Storage
- Badges: `localStorage.getItem('player_badges')`
- Stats: `localStorage.getItem('player_stats')`

### Data Structure
```javascript
// Badge object
{
  id: 'first_win',
  name: 'First Victory',
  description: 'Win your first game',
  icon: '🏆',
  rarity: 'common',
  unlockedAt: 1234567890
}

// Player stats
{
  totalGames: 10,
  totalWins: 7,
  perfectGames: 2,
  fastAnswers: 15,
  comebacks: 1,
  currentStreak: 3,
  longestStreak: 5,
  subjectsCompleted: {
    'company questions': [0, 1, 2]
  },
  subjectsTried: ['company questions', 'aptitude'],
  lastPlayDate: 1234567890,
  consecutiveDays: 3
}
```

### API Functions

```javascript
import { 
  getUnlockedBadges,
  hasBadge,
  unlockBadge,
  checkAchievements,
  getBadgeProgress,
  getPlayerStats
} from './utils/achievements';

// Check if player has a badge
const hasFirstWin = hasBadge('first_win');

// Get all unlocked badges
const badges = getUnlockedBadges();

// Check achievements after game
const newBadges = checkAchievements({
  won: true,
  perfectScore: true,
  fastAnswer: true,
  comeback: false,
  subject: 'company questions',
  level: 2,
  correctStreak: 5
});

// Get progress towards badges
const progress = getBadgeProgress();
```

## Resetting Badges

To reset all badges and stats (for testing or fresh start):

```javascript
localStorage.removeItem('player_badges');
localStorage.removeItem('player_stats');
```

Or use browser DevTools:
1. Open DevTools (F12)
2. Go to Application/Storage tab
3. Select Local Storage
4. Delete `player_badges` and `player_stats` keys

## Future Enhancements

Potential additions:
- [ ] Badge showcase on profile
- [ ] Share badges on social media
- [ ] Seasonal/limited-time badges
- [ ] Badge tiers (Bronze, Silver, Gold)
- [ ] Badge combinations for bonus rewards
- [ ] Leaderboard integration with badges
- [ ] Badge-based unlockables (themes, avatars)
- [ ] Achievement notifications during gameplay
- [ ] Badge statistics and analytics
- [ ] Import/export badge collection

## Troubleshooting

### Badges Not Unlocking
- Check browser console for errors
- Verify localStorage is enabled
- Ensure you meet the unlock criteria
- Try refreshing the page

### Progress Not Saving
- Check if localStorage is full
- Verify browser allows localStorage
- Check for browser extensions blocking storage
- Try incognito mode to test

### Badges Disappeared
- Check if localStorage was cleared
- Verify browser data wasn't deleted
- Check if using different browser/device
- Badges are device-specific (not synced)

## Credits

Achievement system designed and implemented for Play2Learn educational platform.
Icons: Unicode emoji characters
Storage: Browser localStorage API