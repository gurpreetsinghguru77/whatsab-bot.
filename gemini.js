import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { config } from './config.js';
import { getHistory, addMessage } from './history.js';

// Load environment variables
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let ai = null;

if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
  console.warn('\n[WARNING] GEMINI_API_KEY is not set in the .env file.');
  console.warn('AI responses will not function until you set a valid API key.\n');
} else {
  // Initialize the Gemini API client
  ai = new GoogleGenAI({ apiKey });
}

/**
 * Helper to build the business FAQ context string for the AI prompt.
 */
function buildFaqContext() {
  const { business } = config;
  let context = `
=== BUSINESS INFORMATION & FAQS ===
- Business Name: ${business.name}
- Contact Email: ${business.contactEmail}
- Working Hours: ${business.workingHours}

SERVICES PROVIDED:
${business.services.map(service => `* ${service}`).join('\n')}

VERIFIED FREQUENTLY ASKED QUESTIONS (FAQs):
`;

  business.faqs.forEach(faq => {
    context += `\nQ: ${faq.question}\nA: ${faq.answer}\n`;
  });

  context += '\n==================================\n';
  return context;
}

/**
 * Generates an AI response for a contact based on their message and chat history.
 * @param {string} contactId - The WhatsApp contact ID
 * @param {string} messageText - The incoming message content
 * @returns {Promise<string>} The generated reply message
 */
export async function generateReply(contactId, messageText) {
  // Fallback check if API client is not initialized
  if (!ai) {
    return "Let me get a team member to look into this for you. (System Note: GEMINI_API_KEY is missing or invalid)";
  }

  // 1. Add current user message to session history
  addMessage(contactId, 'user', messageText);

  // 2. Fetch the conversation history for this contact
  const chatHistory = getHistory(contactId);

  // 3. Compile the system instruction including rules and business facts
  const faqContext = buildFaqContext();
  const systemInstruction = `${config.ai.systemInstruction}\n\n${faqContext}`;

  try {
    // 4. Call the Gemini API using the official modern SDK
    const response = await ai.models.generateContent({
      model: config.ai.model,
      contents: chatHistory,
      config: {
        systemInstruction: systemInstruction,
        // Optional parameters to ensure strict adherence
        temperature: 0.2, // Low temperature for more factual / controlled responses
      }
    });

    const replyText = response.text || '';

    // 5. Add AI response to history
    addMessage(contactId, 'model', replyText);

    return replyText;
  } catch (error) {
    console.error(`Error generating response for ${contactId}:`, error);
    // Return standard fallback if LLM request fails
    return "Let me get a team member to look into this for you.";
  }
}
