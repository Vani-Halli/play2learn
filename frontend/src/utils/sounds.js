// Sound Effects Manager for Play2Learn

class SoundManager {
  constructor() {
    this.sounds = {};
    this.enabled = true;
    this.volume = 0.5;
    
    // Load enabled state from localStorage
    const savedEnabled = localStorage.getItem('soundEnabled');
    if (savedEnabled !== null) {
      this.enabled = savedEnabled === 'true';
    }
    
    // Load volume from localStorage
    const savedVolume = localStorage.getItem('soundVolume');
    if (savedVolume !== null) {
      this.volume = parseFloat(savedVolume);
    }
  }

  // Initialize sound with URL
  initSound(name, url) {
    try {
      const audio = new Audio(url);
      audio.volume = this.volume;
      this.sounds[name] = audio;
    } catch (error) {
      console.warn(`Failed to load sound: ${name}`, error);
    }
  }

  // Play a sound
  play(name) {
    if (!this.enabled || !this.sounds[name]) return;
    
    try {
      const sound = this.sounds[name].cloneNode();
      sound.volume = this.volume;
      sound.play().catch(err => console.warn('Sound play failed:', err));
    } catch (error) {
      console.warn(`Failed to play sound: ${name}`, error);
    }
  }

  // Toggle sound on/off
  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('soundEnabled', this.enabled.toString());
    return this.enabled;
  }

  // Set volume (0.0 to 1.0)
  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    localStorage.setItem('soundVolume', this.volume.toString());
    
    // Update volume for all loaded sounds
    Object.values(this.sounds).forEach(sound => {
      sound.volume = this.volume;
    });
  }

  // Check if sounds are enabled
  isEnabled() {
    return this.enabled;
  }
}

// Create singleton instance
const soundManager = new SoundManager();

// Initialize with Web Audio API synthesized sounds
const initSynthSounds = () => {
  // Correct answer - happy beep
  soundManager.initSound('correct', createSynthSound(800, 0.15, 'sine'));
  
  // Wrong answer - gentle error
  soundManager.initSound('wrong', createSynthSound(200, 0.2, 'sawtooth'));
  
  // Level up - celebration
  soundManager.initSound('levelup', createSynthSound(1000, 0.3, 'square'));
  
  // Tick - timer sound
  soundManager.initSound('tick', createSynthSound(600, 0.05, 'sine'));
  
  // Click - button sound
  soundManager.initSound('click', createSynthSound(400, 0.05, 'sine'));
};

// Create synthesized sound using Web Audio API
const createSynthSound = (frequency, duration, type = 'sine') => {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  
  const vol = soundManager.volume * 0.3; // Reduce volume for synth sounds
  gainNode.gain.setValueAtTime(vol, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
  
  // Return a dummy audio element for compatibility
  return 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
};

// Initialize sounds when module loads
if (typeof window !== 'undefined') {
  try {
    initSynthSounds();
  } catch (error) {
    console.warn('Failed to initialize sounds:', error);
  }
}

// Export functions
export const playSound = (name) => soundManager.play(name);
export const toggleSound = () => soundManager.toggle();
export const setSoundVolume = (vol) => soundManager.setVolume(vol);
export const isSoundEnabled = () => soundManager.isEnabled();
export const initSounds = initSynthSounds;

export default soundManager;

// Made with Bob
