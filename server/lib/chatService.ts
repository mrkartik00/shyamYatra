// Gemini integration for chatbot
// Using blueprint:javascript_gemini
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY || "" });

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
    // Check if API key is configured
    if (!process.env.GOOGLE_API_KEY) {
      console.error('GOOGLE_API_KEY is not set');
      return "Chatbot service is not configured. Please contact the administrator to add the Google API key.";
    }

    // Sanitize input - remove any HTML tags
    const sanitizedMessage = userMessage.replace(/<[^>]*>/g, '');
    
    // Construct prompt with temple context
    const fullPrompt = `${TEMPLE_CONTEXT}\n\n${context ? `Context: ${context}\n\n` : ''}User Question: ${sanitizedMessage}\n\nProvide a helpful, concise response:`;

    console.log('Calling Gemini API...');
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ 
        role: "user", 
        parts: [{ text: fullPrompt }] 
      }]
    });

    console.log('Gemini API response received:', {
      hasCandidates: result.candidates?.length || 0
    });

    // Check if candidates exist
    if (!result.candidates || result.candidates.length === 0) {
      console.error('Gemini returned no candidates');
      return "I apologize, but I couldn't process that message. Please try again.";
    }

    // Iterate through all candidates to find the first viable text response
    // (some candidates may be safety-blocked while others contain valid text)
    for (const candidate of result.candidates) {
      // Skip candidates with SAFETY finish reason
      if (candidate.finishReason === 'SAFETY') {
        console.log('Skipping candidate with SAFETY finish reason');
        continue;
      }

      // Skip candidates that are safety-blocked via safety ratings
      if (candidate.safetyRatings && candidate.safetyRatings.some((rating: any) => rating.blocked)) {
        console.log('Skipping safety-blocked candidate (safetyRatings)');
        continue;
      }

      // Check if candidate has content with parts
      if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
        console.log('Skipping candidate with no content');
        continue;
      }

      // Find the first text part in this candidate
      for (const part of candidate.content.parts) {
        // Skip parts with safety finish reason (if exists)
        if ((part as any).finishReason === 'SAFETY') {
          console.log('Skipping part with SAFETY finish reason');
          continue;
        }

        // Only process parts that have actual text content
        // Skip function_call, executable code, or other non-text parts
        if (part.text && typeof part.text === 'string' && part.text.trim().length > 0) {
          // Found viable text response!
          console.log('Found viable text response');
          return part.text;
        }
      }
    }

    // If we get here, all candidates were either blocked or had no text
    console.error('No viable text found in any candidate (likely all safety-blocked)');
    return "I apologize, but I cannot respond to that message due to safety guidelines. Please ask a different question about the temple.";
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    
    // Check for API key issues
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      throw new Error('Chatbot service is not configured. Please contact support.');
    }
    
    throw new Error('Failed to generate response. Please try again later.');
  }
}
