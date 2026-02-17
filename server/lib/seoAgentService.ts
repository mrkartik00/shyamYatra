import { GoogleGenAI } from "@google/genai";
import { storage } from "../storage";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY || "" });

interface KeywordData {
  keyword: string;
  keywordHindi: string | null;
  searchVolume: string;
  category: string;
  priority: number;
}

interface SeoResearchResult {
  keywords: KeywordData[];
  metaTitle: string;
  metaDescription: string;
  topKeywordsString: string;
  updatedAt: string;
}

function getSeoResearchPrompt(): string {
  const today = new Date();
  const currentDate = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  return `You are an expert SEO specialist for Indian religious travel websites. Today is ${currentDate}.

TASK: Research and find the TOP 30 highest-ranking keywords that people in India search on Google related to Khatu Shyam Ji Temple, pilgrimage travel, and related services. The goal is to make the website "shrikhatushyamyatra.com" rank #1 on Google for these searches.

FOCUS AREAS:
1. **Temple Search** - "Khatu Shyam", "खातू श्याम", "Shyam Baba", "Barbarika", temple darshan, aarti timing
2. **Travel & Booking** - Bus to Khatu, hotel near Khatu Shyam, car rental Khatu, yatra package
3. **Spiritual Info** - Khatu Shyam history, miracles, festivals, Ekadashi, Falgun Mela
4. **Location-based** - Sikar to Khatu, Jaipur to Khatu Shyam, Delhi to Khatu, Rajasthan temple tour
5. **Trending/Seasonal** - Today's darshan time, live darshan, current festivals, mela dates
6. **Long-tail keywords** - "How to reach Khatu Shyam from Delhi", "best hotel near Khatu Shyam temple"

CATEGORIES for each keyword: temple, travel, booking, spiritual, location, trending, long_tail

SEARCH VOLUME LEVELS: very_high, high, medium, low

PRIORITY: 1-10 (10 = most important for ranking)

Also generate:
- An optimized meta title (max 60 chars) for the homepage
- An optimized meta description (max 160 chars) for the homepage
- A comma-separated string of the top 20 keywords for meta tags

Include BOTH English and Hindi versions where applicable.

Return ONLY valid JSON in this format:
{
  "keywords": [
    {
      "keyword": "Khatu Shyam Ji Mandir",
      "keywordHindi": "खातू श्याम जी मंदिर",
      "searchVolume": "very_high",
      "category": "temple",
      "priority": 10
    }
  ],
  "metaTitle": "Shyam Yatra - Khatu Shyam Ji Temple Bus Hotel Car Booking",
  "metaDescription": "Book bus, hotel & car for Khatu Shyam Ji Temple yatra. Darshan timings, aarti schedule, festivals & online booking for Shyam Baba pilgrimage.",
  "topKeywordsString": "Shyam Yatra, Khatu Shyam, ...",
  "updatedAt": "${currentDate}"
}`;
}

function getTrendingKeywordsPrompt(): string {
  const today = new Date();
  const currentDate = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  const currentMonth = today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return `You are an SEO expert. Today is ${currentDate}.

Find 10 CURRENTLY TRENDING search queries related to Khatu Shyam Ji Temple for ${currentMonth}.

Consider:
- Current/upcoming festivals or Ekadashi dates
- Seasonal travel trends (winter/summer pilgrimage season)
- Current events at Khatu Shyam Temple
- Popular Google searches right now for temple visits in Rajasthan
- "Today" queries like "Khatu Shyam darshan today", "Khatu Shyam aarti time today"

Return ONLY valid JSON array:
[
  {
    "keyword": "Khatu Shyam darshan time today",
    "keywordHindi": "खातू श्याम दर्शन समय आज",
    "searchVolume": "high",
    "category": "trending",
    "priority": 9
  }
]`;
}

export async function researchSeoKeywords(): Promise<SeoResearchResult> {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: getSeoResearchPrompt(),
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini");
  }

  const result: SeoResearchResult = JSON.parse(rawText);

  if (!result.keywords || !Array.isArray(result.keywords)) {
    throw new Error("Invalid response format from Gemini");
  }

  return result;
}

export async function researchTrendingKeywords(): Promise<KeywordData[]> {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: getTrendingKeywordsPrompt(),
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini");
  }

  return JSON.parse(rawText);
}

export async function runSeoAgent(): Promise<{
  keywordsFound: number;
  metaUpdated: boolean;
  metaTitle: string;
  metaDescription: string;
  topKeywords: string;
  details: string;
}> {
  const researchResult = await researchSeoKeywords();

  await storage.clearSeoKeywords();

  for (const kw of researchResult.keywords) {
    await storage.createSeoKeyword({
      keyword: kw.keyword,
      keywordHindi: kw.keywordHindi || null,
      searchVolume: kw.searchVolume || "medium",
      category: kw.category || "general",
      priority: kw.priority || 5,
      isActive: true,
      source: "gemini",
    });
  }

  let trendingKeywords: KeywordData[] = [];
  try {
    trendingKeywords = await researchTrendingKeywords();
    for (const kw of trendingKeywords) {
      await storage.createSeoKeyword({
        keyword: kw.keyword,
        keywordHindi: kw.keywordHindi || null,
        searchVolume: kw.searchVolume || "high",
        category: "trending",
        priority: kw.priority || 8,
        isActive: true,
        source: "gemini_trending",
      });
    }
  } catch (err) {
    console.error("Error fetching trending keywords:", err);
  }

  await storage.setSetting("seo_meta_title", researchResult.metaTitle);
  await storage.setSetting("seo_meta_description", researchResult.metaDescription);
  await storage.setSetting("seo_top_keywords", researchResult.topKeywordsString);
  await storage.setSetting("seo_last_updated", new Date().toISOString());

  const totalKeywords = researchResult.keywords.length + trendingKeywords.length;

  await storage.createSeoAgentLog({
    action: "full_research",
    keywordsFound: totalKeywords,
    metaUpdated: true,
    details: `Found ${researchResult.keywords.length} core keywords + ${trendingKeywords.length} trending keywords. Meta tags updated.`,
  });

  return {
    keywordsFound: totalKeywords,
    metaUpdated: true,
    metaTitle: researchResult.metaTitle,
    metaDescription: researchResult.metaDescription,
    topKeywords: researchResult.topKeywordsString,
    details: `AI found ${totalKeywords} top-ranking keywords and updated all meta tags.`,
  };
}

export async function getKeywordsForMeta(): Promise<{
  title: string;
  description: string;
  keywords: string;
}> {
  const title = await storage.getSetting("seo_meta_title") || "Shyam Yatra - Khatu Shyam Ji Temple Online Booking";
  const description = await storage.getSetting("seo_meta_description") || "Book bus, hotel & car for Khatu Shyam Ji Temple yatra. Darshan timings, aarti schedule & online booking.";
  const keywords = await storage.getSetting("seo_top_keywords") || "";

  return { title, description, keywords };
}
