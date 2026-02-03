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

function getFestivalPrompt(): string {
  const today = new Date();
  const currentDate = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  
  return `You are an expert on Hindu festivals and the Hindu calendar (Panchang), specifically for Khatu Shyam Ji Mandir in Rajasthan, India.

IMPORTANT: Today's date is ${currentDate}. Generate festivals starting from today onwards.

Generate a list of the NEXT UPCOMING festivals at Khatu Shyam Ji Temple. Include these in order of occurrence:

1. **Next Ekadashi dates** (VERY IMPORTANT - Shyam Ekadashi happens TWICE every month):
   - Include the next 4-6 Ekadashi dates with their names (like Putrada Ekadashi, Kamika Ekadashi, etc.)
   - Ekadashi is the 11th day of both Shukla Paksha and Krishna Paksha

2. **Phalguna Mela / Falgun Mela** - The biggest annual 3-day fair in Phalgun month (Feb-March)

3. **Shyam Baba Prakat Diwas** (Appearance Day) - 11th of Phalgun Shukla Paksha

4. **Other upcoming major festivals**:
   - Navratri (if upcoming)
   - Diwali (if upcoming)
   - Holi (if upcoming)
   - Janmashtami (if upcoming)
   - Makar Sankranti (if upcoming)

For each festival provide:
- name: Festival name in Hindi and English (e.g., "पुत्रदा एकादशी (Putrada Ekadashi)")
- date: EXACT date in format "DD Month YYYY" (e.g., "15 February 2026")
- description: Brief description (2-3 sentences) in Hindi-English mix
- significance: Why this festival is important at Khatu Shyam Temple
- isUpcoming: true (all should be upcoming from today)

Sort the festivals by date, nearest first.

Return ONLY a valid JSON array with no additional text.`;
}

export async function fetchFestivalsFromGemini(): Promise<FestivalData[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: getFestivalPrompt(),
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
