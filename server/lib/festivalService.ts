// Festival sync service using Gemini AI
// Using blueprint:javascript_gemini
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY || "" });

interface FestivalData {
  name: string;
  date: string;
  description: string;
  significance: string;
  isUpcoming: boolean;
}

const FESTIVAL_PROMPT = `You are an expert on Hindu festivals, specifically those celebrated at Khatu Shyam Ji Mandir in Rajasthan, India.

Generate a list of the major festivals celebrated at Khatu Shyam Ji Temple for the current and upcoming year. Include:

1. Phalguna Mela (Falgun Mela) - The biggest annual fair
2. Shyam Baba Jayanti / Prakat Divas
3. Shyam Ekadashi (celebrated monthly)
4. Navratri celebrations
5. Diwali celebrations at temple
6. Holi celebrations
7. Janmashtami
8. Any other significant festivals at Khatu Shyam temple

For each festival, provide:
- name: Festival name (in Hindi/English)
- date: Approximate date for 2025-2026 (format: "DD Month YYYY" or "Month YYYY" for multi-day events)
- description: Brief description (2-3 sentences)
- significance: Why this festival is important at Khatu Shyam Temple (1-2 sentences)
- isUpcoming: true if the festival is in the future, false if it has passed

Current date for reference: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}

Return ONLY a valid JSON array with no additional text or explanation.
Example format:
[
  {
    "name": "Festival Name",
    "date": "15 March 2025",
    "description": "Description here...",
    "significance": "Significance here...",
    "isUpcoming": true
  }
]`;

export async function fetchFestivalsFromGemini(): Promise<FestivalData[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: FESTIVAL_PROMPT,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text;
    
    if (!rawText) {
      throw new Error("Empty response from Gemini");
    }

    // Parse the JSON response
    const festivals: FestivalData[] = JSON.parse(rawText);
    
    // Validate and clean the data
    return festivals.map(festival => ({
      name: festival.name || "Unknown Festival",
      date: festival.date || "TBD",
      description: festival.description || "",
      significance: festival.significance || "",
      isUpcoming: typeof festival.isUpcoming === 'boolean' ? festival.isUpcoming : true
    }));
  } catch (error: any) {
    console.error("Error fetching festivals from Gemini:", error);
    throw new Error(`Failed to fetch festivals: ${error.message}`);
  }
}

export async function generateFestivalDetails(festivalName: string): Promise<FestivalData | null> {
  try {
    const prompt = `Provide detailed information about the "${festivalName}" festival as celebrated at Khatu Shyam Ji Mandir, Rajasthan.

Return a JSON object with:
- name: Festival name
- date: Expected date for 2025-2026
- description: Detailed description (3-4 sentences)
- significance: Why this festival is special at Khatu Shyam Temple
- isUpcoming: true if future date, false if past

Return ONLY valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text;
    
    if (!rawText) {
      return null;
    }

    return JSON.parse(rawText);
  } catch (error: any) {
    console.error("Error generating festival details:", error);
    return null;
  }
}
