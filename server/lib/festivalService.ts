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

Generate EXACTLY the NEXT 4 UPCOMING festivals/events at Khatu Shyam Ji Temple. These MUST include:

**Shyam Baba ke Important Festivals (सबसे ज़रूरी):**
- एकादशी (Ekadashi) - महीने में 2 बार आती है, Shyam Baba के लिए सबसे important
- फाल्गुन मेला (Phalguna Mela) - साल का सबसे बड़ा मेला
- श्याम बाबा प्रकट दिवस (Shyam Baba Prakat Diwas) - फाल्गुन शुक्ल एकादशी
- होली, दिवाली, जन्माष्टमी, नवरात्रि, मकर संक्रांति

**Format Rules:**
- name: Hindi + English दोनों में (Example: "षट्तिला एकादशी (Shattila Ekadashi)")
- date: Exact date "DD Month YYYY" format में
- description: Hindi-English mix में 2-3 lines
- significance: Khatu Shyam Temple के लिए क्यों important है

**Output:** Return ONLY next 4 upcoming festivals sorted by date (nearest first).

JSON format:
[
  {
    "name": "षट्तिला एकादशी (Shattila Ekadashi)",
    "date": "25 January 2026",
    "description": "Shattila Ekadashi Magha Krishna Paksha में आती है। इस दिन तिल का दान और भोग लगाना शुभ माना जाता है।",
    "significance": "Khatu Shyam Mandir में इस दिन विशेष पूजा होती है और हज़ारों श्रद्धालु आते हैं।",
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
