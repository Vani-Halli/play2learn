import React, { useState } from 'react';
import { getUnlockedBadges, getBadgeColor, getBadgeProgress, BADGES } from '../utils/achievements';
import './BadgeDisplay.css';

export default function BadgeDisplay({ compact = false }) {
  const [showAll, setShowAll] = useState(false);
  const unlockedBadges = getUnlockedBadges();
  const progress = getBadgeProgress();
  const allBadges = Object.values(BADGES);

  if (compact) {
    // Compact view for game over screen
    return (
      <div className="badges-compact">
        <div className="badges-title">🏆 Your Badges ({unlockedBadges.length}/{allBadges.length})</div>
        <div className="badges-grid-compact">
          {unlockedBadges.slice(0, 5).map((badge) => (
            <div
              key={badge.id}
              className="badge-item-compact"
              style={{ borderColor: getBadgeColor(badge.rarity) }}
              title={`${badge.name}: ${badge.description}`}
            >
              <span className="badge-icon">{badge.icon}</span>
            </div>
          ))}
          {unlockedBadges.length > 5 && (
            <div className="badge-more">+{unlockedBadges.length - 5}</div>
          )}
        </div>
      </div>
    );
  }

  // Full view for profile/achievements page
  return (
    <div className="badges-container">
      <div className="badges-header">
        <h2>🏆 Achievements</h2>
        <p className="badges-count">
          {unlockedBadges.length} / {allBadges.length} Unlocked
        </p>
      </div>

      {/* Unlocked Badges */}
      <div className="badges-section">
        <h3>Unlocked Badges</h3>
        {unlockedBadges.length === 0 ? (
          <p className="badges-empty">No badges yet. Keep playing to unlock achievements!</p>
        ) : (
          <div className="badges-grid">
            {unlockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="badge-card unlocked"
                style={{ borderColor: getBadgeColor(badge.rarity) }}
              >
                <div className="badge-icon-large">{badge.icon}</div>
                <div className="badge-name">{badge.name}</div>
                <div className="badge-description">{badge.description}</div>
                <div className="badge-rarity" style={{ color: getBadgeColor(badge.rarity) }}>
                  {badge.rarity.toUpperCase()}
                </div>
                <div className="badge-date">
                  Unlocked: {new Date(badge.unlockedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress Towards Next Badges */}
      {progress.length > 0 && (
        <div className="badges-section">
          <h3>In Progress</h3>
          <div className="progress-list">
            {progress.slice(0, showAll ? progress.length : 3).map((item) => (
              <div key={item.badge.id} className="progress-item">
                <div className="progress-header">
                  <span className="progress-icon">{item.badge.icon}</span>
                  <div className="progress-info">
                    <div className="progress-name">{item.badge.name}</div>
                    <div className="progress-description">{item.badge.description}</div>
                  </div>
                </div>
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: getBadgeColor(item.badge.rarity)
                    }}
                  />
                </div>
                <div className="progress-text">
                  {item.current} / {item.target} ({Math.round(item.percentage)}%)
                </div>
              </div>
            ))}
          </div>
          {progress.length > 3 && (
            <button className="show-more-btn" onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show Less' : `Show ${progress.length - 3} More`}
            </button>
          )}
        </div>
      )}

      {/* Locked Badges */}
      <div className="badges-section">
        <h3>Locked Badges</h3>
        <div className="badges-grid">
          {allBadges
            .filter((badge) => !unlockedBadges.some((ub) => ub.id === badge.id))
            .map((badge) => (
              <div
                key={badge.id}
                className="badge-card locked"
                style={{ borderColor: '#4B5563' }}
              >
                <div className="badge-icon-large locked-icon">🔒</div>
                <div className="badge-name">???</div>
                <div className="badge-description">{badge.description}</div>
                <div className="badge-rarity" style={{ color: '#6B7280' }}>
                  {badge.rarity.toUpperCase()}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

// Badge notification popup component
export function BadgeNotification({ badge, onClose }) {
  if (!badge) return null;

  return (
    <div className="badge-notification-overlay" onClick={onClose}>
      <div className="badge-notification" onClick={(e) => e.stopPropagation()}>
        <div className="badge-notification-header">
          <h2>🎉 Achievement Unlocked!</h2>
        </div>
        <div className="badge-notification-content">
          <div className="badge-notification-icon">{badge.icon}</div>
          <div className="badge-notification-name">{badge.name}</div>
          <div className="badge-notification-description">{badge.description}</div>
          <div
            className="badge-notification-rarity"
            style={{ color: getBadgeColor(badge.rarity) }}
          >
            {badge.rarity.toUpperCase()}
          </div>
        </div>
        <button className="badge-notification-close" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  );
}

// Made with Bob
