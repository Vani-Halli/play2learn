// Base URL for API calls
const API_BASE_URL = 'http://localhost:5000';

// Helper function to handle API requests
const apiRequest = async (endpoint, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout for AI generation

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      credentials: 'include', // Important for cookies if using sessions
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.message || 'API request failed');
      error.status = response.status;
      error.data = errorData;
      throw error;
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection.');
    }
    throw error;
  }
};

/**
 * Verify Firebase ID token with the backend
 * @param {string} token - Firebase ID token
 * @returns {Promise<Object>} - User data if verification is successful
 */
export const verifyToken = async (token) => {
  return apiRequest('/verifyToken', {
    method: 'POST',
    body: JSON.stringify({ token })
  });
};

// Health check endpoint
export const checkBackendHealth = async () => {
  return apiRequest('/health');
};

/**
 * Generate dynamic quiz questions using Ollama AI
 * @param {string} subject - The subject for questions (e.g., "Company Questions", "Aptitude")
 * @param {number} difficulty - Difficulty level (0=easy, 1=medium, 2=hard)
 * @param {number} count - Number of questions to generate (default: 3 for faster loading)
 * @returns {Promise<Object>} - Generated questions array
 */
export const generateQuestions = async (subject, difficulty = 1, count = 3) => {
  return apiRequest('/api/generate-questions', {
    method: 'POST',
    body: JSON.stringify({ subject, difficulty, count })
  });
};

/**
 * Send a message to the AI tutor
 * @param {string} message - The question or message to send
 * @param {string} studentId - Optional student ID
 * @returns {Promise<Object>} - AI tutor response
 */
export const askTutor = async (message, studentId = null) => {
  return apiRequest('/api/tutor', {
    method: 'POST',
    body: JSON.stringify({ message, studentId })
  });
};

export default {
  verifyToken,
  checkBackendHealth,
  generateQuestions,
  askTutor
};
