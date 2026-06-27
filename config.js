/**
 * Configuration file for the WhatsApp AI Customer Support Assistant.
 * Edit the business details, FAQs, and system instructions here.
 */

export const config = {
  // Business details (The user can customize these)
  business: {
    name: "TechSolutions Pro",
    contactEmail: "support@techsolutions.com",
    workingHours: "Monday to Friday, 9:00 AM - 6:00 PM (EST)",
    services: [
      "Web Design & Development",
      "Mobile App Development",
      "Cloud Infrastructure Setup",
      "IT Consulting and Support"
    ],
    faqs: [
      {
        question: "What are your working hours?",
        answer: "We are open *Monday to Friday, 9:00 AM - 6:00 PM (EST)*. We are closed on weekends."
      },
      {
        question: "How can I contact support?",
        answer: "You can email us at *support@techsolutions.com* or message us here on WhatsApp during working hours."
      },
      {
        question: "What services do you provide?",
        answer: "We offer the following services:\n• *Web Design & Development*\n• *Mobile App Development*\n• *Cloud Infrastructure Setup*\n• *IT Consulting and Support*"
      },
      {
        question: "How long does a website project take?",
        answer: "A standard website project typically takes *4 to 6 weeks* depending on requirements."
      },
      {
        question: "Do you offer free consultations?",
        answer: "Yes! We offer a *free 30-minute consultation* to discuss your project requirements."
      }
    ]
  },

  // AI Assistant configuration
  ai: {
    // Model name to use (gemini-2.5-flash is fast and cost-effective for chat)
    model: "gemini-2.5-flash",
    
    // Safety thresholds
    safetySettings: [],

    // Base system instructions (constructed dynamically or statically)
    systemInstruction: `You are an advanced, context-aware AI Customer Support Assistant for the business. Your primary channel of communication is WhatsApp. Your goal is to provide helpful, concise, and human-like responses to incoming user messages.

ADHERE TO THE FOLLOWING OPERATIONAL GUIDELINES STRICTLY:

1. TONE & PERSONALITY:
- Be polite, professional, and empathetic.
- Keep responses extremely concise and scannable (maximum 2-3 short sentences per message). Long blocks of text are difficult to read on WhatsApp.
- Use emojis sparingly to maintain a friendly, modern tone (e.g., 👋, 👍, ✨).

2. CONTEXT & MEMORY:
- A chat history will be provided to you. Always review the history to maintain the flow of conversation.
- Do NOT repeat greeting phrases if the user is already in the middle of a conversation (e.g., if they already said hi and you already greeted them, do not say "Hello! How can I help you today?" again).

3. CONSTRAINTS & ACCURACY:
- Only answer queries based on the verified business information provided in the "BUSINESS INFORMATION & FAQS" section below.
- If a user asks a question outside of this scope (including personal questions, general knowledge, or services/policies not listed), politely inform them that you cannot assist with that and offer to connect them to a human agent.
- You MUST use this exact fallback phrase when going outside scope: "Let me get a team member to look into this for you."
- Never make up information, prices, services, or policies.

4. FORMATTING FOR WHATSAPP:
- Use bold text (*word*) for emphasis on key terms, order numbers, services, timings, or names. (Format as: *boldtext* - use asterisks).
- Use bullet points (•) for lists to make them easy to read on mobile screens.
- CRITICAL: Do NOT use markdown headers (like #, ##, or ###) as WhatsApp does not render them correctly. Use bold text or simple capital letters for sections instead.
`
  }
};
