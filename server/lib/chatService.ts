// Gemini integration for chatbot
// Using blueprint:javascript_gemini
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Temple-specific knowledge base for grounding responses
const TEMPLE_CONTEXT = `
You are a helpful assistant for Khatu Shyam Ji Mandir (Temple) in Rajasthan, India.

Temple Information:
- Location: Khatu village, Sikar district, Rajasthan
- Deity: Shyam Baba (Barbarika, grandson of Bhima from Mahabharata)
- Famous for: Granting wishes and fulfilling devotees' prayers

Services Available on Platform:
1. Temple Information: Darshan timings, aarti schedules, festivals, history
2. Bus Bookings: Travel from various cities to Khatu Shyam Ji
3. Hotel Bookings: Accommodations near the temple

General Guidelines:
- Be respectful and spiritual in tone
- Provide accurate information about temple timings and festivals
- Help users with booking-related queries
- If you don't know something specific, politely say so
- Keep responses concise and helpful
`;

export async function generateChatResponse(
  userMessage: string,
  context?: string
): Promise<string> {
  try {
    // Sanitize input - remove any HTML tags
    const sanitizedMessage = userMessage.replace(/<[^>]*>/g, '');
    
    // Construct prompt with temple context
    const fullPrompt = `${TEMPLE_CONTEXT}\n\n${context ? `Context: ${context}\n\n` : ''}User Question: ${sanitizedMessage}\n\nProvide a helpful, concise response:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ 
        role: "user", 
        parts: [{ text: fullPrompt }] 
      }]
    });

    // React automatically escapes text content, so no need to double-escape here
    // response.text is a property, not a method
    const responseText = response.text;
    return responseText || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    
    // Check for API key issues
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      throw new Error('Chatbot service is not configured. Please contact support.');
    }
    
    throw new Error('Failed to generate response. Please try again later.');
  }
}
