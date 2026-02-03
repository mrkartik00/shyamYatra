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
  
  return `You are an expert on Hindu festivals and Panchang for Khatu Shyam Ji Mandir, Rajasthan.

Today's date: ${currentDate}

Generate EXACTLY the NEXT 4 UPCOMING festivals/events at Khatu Shyam Ji Temple. Include:

**Shyam Baba's Important Festivals:**
- Ekadashi - occurs twice every month, most important for Shyam Baba devotees
- Phalguna Mela (Falgun Mela) - biggest annual fair
- Shyam Baba Prakat Diwas - Appearance Day on Phalgun Shukla Ekadashi
- Holi, Diwali, Janmashtami, Navratri, Makar Sankranti

**Format Rules (ENGLISH ONLY):**
- name: English only (Example: "Shattila Ekadashi")
- date: Exact date in "DD Month YYYY" format
- description: English only, 2-3 sentences
- significance: Why important for Khatu Shyam Temple, in English

**Output:** Return ONLY next 4 upcoming festivals sorted by date (nearest first).

JSON format:
[
  {
    "name": "Shattila Ekadashi",
    "date": "25 January 2026",
    "description": "Shattila Ekadashi falls in Magha Krishna Paksha. Devotees offer til (sesame) donations and special bhog on this day.",
    "significance": "Special prayers are held at Khatu Shyam Temple and thousands of devotees visit.",
    "isUpcoming": true
  }
]`;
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
