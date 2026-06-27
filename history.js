/**
 * Memory manager to store conversational history for each WhatsApp contact.
 * This keeps the last N messages to maintain context for Gemini.
 */

const historyMap = new Map();
const MAX_HISTORY_LENGTH = 12; // Keeps last 6 exchanges (12 messages)

/**
 * Get chat history for a specific contact in Gemini content format.
 * @param {string} contactId - The WhatsApp contact ID (e.g. '1234567890@c.us')
 * @returns {Array} Array of message objects matching Gemini API Content schema
 */
export function getHistory(contactId) {
  if (!historyMap.has(contactId)) {
    historyMap.set(contactId, []);
  }
  return historyMap.get(contactId);
}

/**
 * Add a new message to the chat history.
 * @param {string} contactId - The WhatsApp contact ID
 * @param {'user' | 'model'} role - The sender's role
 * @param {string} text - The message content
 */
export function addMessage(contactId, role, text) {
  const history = getHistory(contactId);
  
  // Format message structure for Gemini SDK
  history.push({
    role: role,
    parts: [{ text: text }]
  });

  // If history exceeds max length, remove the oldest messages
  // We keep history length even to preserve user-model pairs
  if (history.length > MAX_HISTORY_LENGTH) {
    history.splice(0, history.length - MAX_HISTORY_LENGTH);
  }
}

/**
 * Clear chat history for a specific contact.
 * @param {string} contactId - The WhatsApp contact ID
 */
export function clearHistory(contactId) {
  historyMap.delete(contactId);
}
