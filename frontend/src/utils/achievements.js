// Achievement Badge System for Play2Learn

// Define all available badges
export const BADGES = {
  FIRST_WIN: {
    id: 'first_win',
    name: 'First Victory',
    description: 'Win your first game',
    icon: '🏆',
    rarity: 'common'
  },
  PERFECT_SCORE: {
    id: 'perfect_score',
    name: 'Perfect Score',
    description: 'Answer all questions correctly in a game',
    icon: '💯',
    rarity: 'rare'
  },
  SPEED_DEMON: {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Answer a question in under 5 seconds',
    icon: '⚡',
    rarity: 'uncommon'
  },
  COMEBACK_KING: {
    id: 'comeback_king',
    name: 'Comeback King',
    description: 'Win after your HP dropped below 40',
    icon: '👑',
    rarity: 'epic'
  },
  SUBJECT_MASTER: {
    id: 'subject_master',
    name: 'Subject Master',
    description: 'Complete all 3 levels in any subject',
    icon: '🎓',
    rarity: 'legendary'
  },
  STREAK_MASTER: {
    id: 'streak_master',
    name: 'Streak Master',
    description: 'Answer 5 questions correctly in a row',
    icon: '🔥',
    rarity: 'rare'
  },
  QUICK_LEARNER: {
    id: 'quick_learner',
    name: 'Quick Learner',
    description: 'Complete 10 games',
    icon: '📚',
    rarity: 'uncommon'
  },
  CHAMPION: {
    id: 'champion',
    name: 'Champion',
    description: 'Win 5 games in a row',
    icon: '🥇',
    rarity: 'epic'
  },
  DEDICATED: {
    id: 'dedicated',
    name: 'Dedicated Player',
    description: 'Play for 3 days in a row',
    icon: '💪',
    rarity: 'rare'
  },
  EXPLORER: {
    id: 'explorer',
    name: 'Explorer',
    description: 'Try all available subjects',
    icon: '🗺️',
    rarity: 'uncommon'
  }
};

// Get all unlocked badges for a player
export function getUnlockedBadges() {
  try {
    const stored = localStorage.getItem('player_badges');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Check if a badge is unlocked
export function hasBadge(badgeId) {
  const badges = getUnlockedBadges();
  return badges.some(b => b.id === badgeId);
}

// Unlock a new badge
export function unlockBadge(badgeId) {
  if (hasBadge(badgeId)) return false; // Already unlocked
  
  const badge = Object.values(BADGES).find(b => b.id === badgeId);
  if (!badge) return false;
  
  const badges = getUnlockedBadges();
  const newBadge = {
    ...badge,
    unlockedAt: Date.now()
  };
  
  badges.push(newBadge);
  localStorage.setItem('player_badges', JSON.stringify(badges));
  
  return true; // Badge was newly unlocked
}

// Get player stats for achievement tracking
export function getPlayerStats() {
  try {
    const stored = localStorage.getItem('player_stats');
    return stored ? JSON.parse(stored) : {
      totalGames: 0,
      totalWins: 0,
      perfectGames: 0,
      fastAnswers: 0,
      comebacks: 0,
      currentStreak: 0,
      longestStreak: 0,
      subjectsCompleted: {},
      subjectsTried: [],
      lastPlayDate: null,
      consecutiveDays: 0
    };
  } catch {
    return {
      totalGames: 0,
      totalWins: 0,
      perfectGames: 0,
      fastAnswers: 0,
      comebacks: 0,
      currentStreak: 0,
      longestStreak: 0,
      subjectsCompleted: {},
      subjectsTried: [],
      lastPlayDate: null,
      consecutiveDays: 0
    };
  }
}

// Update player stats
export function updatePlayerStats(updates) {
  const stats = getPlayerStats();
  const newStats = { ...stats, ...updates };
  localStorage.setItem('player_stats', JSON.stringify(newStats));
  return newStats;
}

// Check and unlock achievements based on game results
export function checkAchievements(gameData) {
  const {
    won,
    perfectScore,
    fastAnswer,
    comeback,
    subject,
    level,
    correctStreak
  } = gameData;
  
  const newBadges = [];
  const stats = getPlayerStats();
  
  // Update stats
  stats.totalGames++;
  if (won) stats.totalWins++;
  if (perfectScore) stats.perfectGames++;
  if (fastAnswer) stats.fastAnswers++;
  if (comeback) stats.comebacks++;
  
  // Track subject
  if (!stats.subjectsTried.includes(subject)) {
    stats.subjectsTried.push(subject);
  }
  
  // Track consecutive days
  const today = new Date().toDateString();
  const lastPlay = stats.lastPlayDate ? new Date(stats.lastPlayDate).toDateString() : null;
  if (lastPlay !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastPlay === yesterday) {
      stats.consecutiveDays++;
    } else if (lastPlay !== today) {
      stats.consecutiveDays = 1;
    }
    stats.lastPlayDate = Date.now();
  }
  
  // Track win streak
  if (won) {
    stats.currentStreak++;
    if (stats.currentStreak > stats.longestStreak) {
      stats.longestStreak = stats.currentStreak;
    }
  } else {
    stats.currentStreak = 0;
  }
  
  // Track subject completion
  if (won && level === 2) { // Level 2 is the Boss level (last level)
    if (!stats.subjectsCompleted[subject]) {
      stats.subjectsCompleted[subject] = [];
    }
    if (!stats.subjectsCompleted[subject].includes(level)) {
      stats.subjectsCompleted[subject].push(level);
    }
    
    // Check if all 3 levels completed (0, 1, 2)
    if (stats.subjectsCompleted[subject].length >= 3) {
      if (unlockBadge(BADGES.SUBJECT_MASTER.id)) {
        newBadges.push(BADGES.SUBJECT_MASTER);
      }
    }
  }
  
  // Check achievements
  if (won && stats.totalWins === 1) {
    if (unlockBadge(BADGES.FIRST_WIN.id)) {
      newBadges.push(BADGES.FIRST_WIN);
    }
  }
  
  if (perfectScore) {
    if (unlockBadge(BADGES.PERFECT_SCORE.id)) {
      newBadges.push(BADGES.PERFECT_SCORE);
    }
  }
  
  if (fastAnswer) {
    if (unlockBadge(BADGES.SPEED_DEMON.id)) {
      newBadges.push(BADGES.SPEED_DEMON);
    }
  }
  
  if (comeback) {
    if (unlockBadge(BADGES.COMEBACK_KING.id)) {
      newBadges.push(BADGES.COMEBACK_KING);
    }
  }
  
  if (correctStreak >= 5) {
    if (unlockBadge(BADGES.STREAK_MASTER.id)) {
      newBadges.push(BADGES.STREAK_MASTER);
    }
  }
  
  if (stats.totalGames >= 10) {
    if (unlockBadge(BADGES.QUICK_LEARNER.id)) {
      newBadges.push(BADGES.QUICK_LEARNER);
    }
  }
  
  if (stats.currentStreak >= 5) {
    if (unlockBadge(BADGES.CHAMPION.id)) {
      newBadges.push(BADGES.CHAMPION);
    }
  }
  
  if (stats.consecutiveDays >= 3) {
    if (unlockBadge(BADGES.DEDICATED.id)) {
      newBadges.push(BADGES.DEDICATED);
    }
  }
  
  if (stats.subjectsTried.length >= 5) {
    if (unlockBadge(BADGES.EXPLORER.id)) {
      newBadges.push(BADGES.EXPLORER);
    }
  }
  
  // Save updated stats
  updatePlayerStats(stats);
  
  return newBadges;
}

// Get badge rarity color
export function getBadgeColor(rarity) {
  const colors = {
    common: '#9CA3AF',
    uncommon: '#10B981',
    rare: '#3B82F6',
    epic: '#8B5CF6',
    legendary: '#F59E0B'
  };
  return colors[rarity] || colors.common;
}

// Get progress towards next badge
export function getBadgeProgress() {
  const stats = getPlayerStats();
  const progress = [];
  
  if (!hasBadge(BADGES.FIRST_WIN.id)) {
    progress.push({
      badge: BADGES.FIRST_WIN,
      current: stats.totalWins,
      target: 1,
      percentage: Math.min(100, (stats.totalWins / 1) * 100)
    });
  }
  
  if (!hasBadge(BADGES.QUICK_LEARNER.id)) {
    progress.push({
      badge: BADGES.QUICK_LEARNER,
      current: stats.totalGames,
      target: 10,
      percentage: Math.min(100, (stats.totalGames / 10) * 100)
    });
  }
  
  if (!hasBadge(BADGES.CHAMPION.id)) {
    progress.push({
      badge: BADGES.CHAMPION,
      current: stats.currentStreak,
      target: 5,
      percentage: Math.min(100, (stats.currentStreak / 5) * 100)
    });
  }
  
  if (!hasBadge(BADGES.DEDICATED.id)) {
    progress.push({
      badge: BADGES.DEDICATED,
      current: stats.consecutiveDays,
      target: 3,
      percentage: Math.min(100, (stats.consecutiveDays / 3) * 100)
    });
  }
  
  if (!hasBadge(BADGES.EXPLORER.id)) {
    progress.push({
      badge: BADGES.EXPLORER,
      current: stats.subjectsTried.length,
      target: 5,
      percentage: Math.min(100, (stats.subjectsTried.length / 5) * 100)
    });
  }
  
  return progress.sort((a, b) => b.percentage - a.percentage);
}

// Made with Bob
