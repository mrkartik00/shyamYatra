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
  competitorInsights?: string;
  rankingTips?: string[];
}

interface PageSeoResult {
  page: string;
  title: string;
  description: string;
  keywords: string;
  h1: string;
  schemaType: string;
}

let autoScheduleTimer: ReturnType<typeof setInterval> | null = null;
let isAutoScheduleEnabled = false;

function getSeoResearchPrompt(): string {
  const today = new Date();
  const currentDate = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  const currentMonth = today.toLocaleDateString('en-IN', { month: 'long' });
  const currentYear = today.getFullYear();

  return `You are a world-class SEO expert specializing in Indian religious travel websites. Today is ${currentDate}.

MISSION: Make "shrikhatushyamyatra.com" rank #1 on Google India for all Khatu Shyam related searches. This website offers bus booking, hotel booking, car rental, darshan information, aarti schedules, and festival updates for Khatu Shyam Ji Temple in Sikar, Rajasthan.

RESEARCH TASK: Find exactly 40 highest-ranking keywords that people in India actively search on Google. Include the exact phrases Indians type into Google search bar.

KEYWORD CATEGORIES (find keywords in ALL these areas):
1. **Temple Core** (8 keywords) - "Khatu Shyam", "खातू श्याम", "Shyam Baba", "Barbarika", "Khatu Shyam Mandir", temple darshan, aarti timing, temple history, miracles
2. **Travel & Booking** (8 keywords) - Bus to Khatu Shyam, hotel near Khatu Shyam, car rental, yatra package, online booking, taxi booking
3. **Location Routes** (6 keywords) - "Jaipur to Khatu Shyam", "Delhi to Khatu Shyam", "Sikar to Khatu", distance queries, how to reach
4. **Spiritual & Festival** (6 keywords) - Ekadashi, Falgun Mela ${currentYear}, Shyam Baba bhajan, Khatu Shyam katha, puja vidhi
5. **Trending/Today** (6 keywords) - "Khatu Shyam darshan time today", "live darshan", "today aarti time", current festivals, ${currentMonth} mela dates
6. **Long-tail High-Intent** (6 keywords) - "best hotel near Khatu Shyam temple under 1000", "AC bus from Jaipur to Khatu Shyam booking", "Khatu Shyam temple opening time ${currentYear}"

COMPETITOR ANALYSIS:
- Analyze what keywords competitors like khatushyamji.com, khatushyam.org, etc. rank for
- Find keyword gaps where shrikhatushyamyatra.com can outrank them
- Include competitor insight summary

SEARCH VOLUME LEVELS: very_high (>10K/month), high (5-10K), medium (1-5K), low (<1K)
PRIORITY: 1-10 (10 = most critical for #1 ranking)

Generate:
- Optimized meta title (max 60 chars) focusing on primary keywords + brand
- Optimized meta description (max 155 chars) with call-to-action and key services
- Comma-separated top 25 keywords for meta tags
- Competitor insights paragraph
- 5 actionable ranking tips

Include BOTH English and Hindi versions for every keyword.

Return ONLY valid JSON:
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
  "metaTitle": "Khatu Shyam Yatra - Bus Hotel Car Booking | Darshan Info",
  "metaDescription": "Book bus, hotel & car for Khatu Shyam Ji Temple. Live darshan timings, aarti schedule, festivals & easy online booking. Plan your Shyam Baba yatra today!",
  "topKeywordsString": "Khatu Shyam, खातू श्याम, ...",
  "competitorInsights": "Analysis of competitor ranking gaps...",
  "rankingTips": ["tip1", "tip2", "tip3", "tip4", "tip5"],
  "updatedAt": "${currentDate}"
}`;
}

function getTrendingKeywordsPrompt(): string {
  const today = new Date();
  const currentDate = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  const currentMonth = today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const dayOfWeek = today.toLocaleDateString('en-IN', { weekday: 'long' });

  return `You are a Google Trends expert for Indian religious content. Today is ${dayOfWeek}, ${currentDate}.

Find 15 CURRENTLY TRENDING search queries that Indians are searching RIGHT NOW on Google related to Khatu Shyam Ji Temple for ${currentMonth}.

Consider:
- Today is ${dayOfWeek} - are there any special temple activities today?
- Current/upcoming Hindu festivals, Ekadashi, Purnima, Amavasya dates this month
- Seasonal travel trends (which months are peak pilgrimage season?)
- Current weather and best time to visit Khatu Shyam
- "Today" queries: "Khatu Shyam darshan today", "aarti time today", "temple open today"
- "Near me" queries: "temple near me", "dharamshala near Khatu Shyam"
- Voice search queries: "Hey Google Khatu Shyam mandir kaise jaaye"
- YouTube trending: "Khatu Shyam bhajan", "live aarti Khatu Shyam"
- Festival-specific: If any festival is coming within 30 days, include those keywords
- Question queries: "Khatu Shyam temple history kya hai", "Barbarika kaun the"

CATEGORIES: trending, seasonal, voice_search, question, festival
SEARCH VOLUME: very_high, high, medium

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

function getPageSeoPrompt(): string {
  const currentYear = new Date().getFullYear();
  
  return `You are an SEO expert. Generate optimized, unique meta tags for each page of shrikhatushyamyatra.com to maximize Google ranking.

Pages to optimize:
1. /buses - Bus booking page (Jaipur, Delhi, Sikar to Khatu Shyam buses)
2. /hotels - Hotel booking near Khatu Shyam temple
3. /cars - Car/taxi rental for Khatu Shyam yatra
4. /darshan - Temple darshan timings and info
5. /aarti - Daily aarti schedule (morning, evening, seasonal)
6. /festivals - Upcoming festivals, melas, special events ${currentYear}
7. /booking - My bookings page

Rules:
- Each title max 60 chars, must include primary keyword + "Khatu Shyam"
- Each description max 155 chars with CTA
- Keywords comma-separated, 10-15 per page
- H1 tag suggestion for each page
- Schema.org type for each page

Return ONLY valid JSON array:
[
  {
    "page": "/buses",
    "title": "Bus to Khatu Shyam - Book AC Volvo Bus Online | Shyam Yatra",
    "description": "Book bus tickets to Khatu Shyam temple from Jaipur, Delhi & Sikar. AC Volvo, sleeper & seater buses. Easy online booking with instant confirmation.",
    "keywords": "bus to Khatu Shyam, Jaipur to Khatu bus, ...",
    "h1": "Book Bus to Khatu Shyam Ji Temple",
    "schemaType": "Product"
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

export async function researchPageSeo(): Promise<PageSeoResult[]> {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: getPageSeoPrompt(),
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini");
  }

  const pages: PageSeoResult[] = JSON.parse(rawText);
  
  for (const page of pages) {
    await storage.setSetting(`seo_page_${page.page.replace(/\//g, '_')}`, JSON.stringify(page));
  }

  return pages;
}

export async function runSeoAgent(): Promise<{
  keywordsFound: number;
  metaUpdated: boolean;
  metaTitle: string;
  metaDescription: string;
  topKeywords: string;
  competitorInsights: string;
  rankingTips: string[];
  pagesOptimized: number;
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
        category: kw.category || "trending",
        priority: kw.priority || 8,
        isActive: true,
        source: "gemini_trending",
      });
    }
  } catch (err) {
    console.error("Error fetching trending keywords:", err);
  }

  let pagesOptimized = 0;
  try {
    const pageSeo = await researchPageSeo();
    pagesOptimized = pageSeo.length;
  } catch (err) {
    console.error("Error generating page SEO:", err);
  }

  await storage.setSetting("seo_meta_title", researchResult.metaTitle);
  await storage.setSetting("seo_meta_description", researchResult.metaDescription);
  await storage.setSetting("seo_top_keywords", researchResult.topKeywordsString);
  await storage.setSetting("seo_competitor_insights", researchResult.competitorInsights || "");
  await storage.setSetting("seo_ranking_tips", JSON.stringify(researchResult.rankingTips || []));
  await storage.setSetting("seo_last_updated", new Date().toISOString());

  const totalKeywords = researchResult.keywords.length + trendingKeywords.length;

  await storage.createSeoAgentLog({
    action: "full_research",
    keywordsFound: totalKeywords,
    metaUpdated: true,
    details: `AI found ${researchResult.keywords.length} core + ${trendingKeywords.length} trending keywords. ${pagesOptimized} pages optimized. Meta tags auto-updated.`,
  });

  return {
    keywordsFound: totalKeywords,
    metaUpdated: true,
    metaTitle: researchResult.metaTitle,
    metaDescription: researchResult.metaDescription,
    topKeywords: researchResult.topKeywordsString,
    competitorInsights: researchResult.competitorInsights || "",
    rankingTips: researchResult.rankingTips || [],
    pagesOptimized,
    details: `AI found ${totalKeywords} top-ranking keywords, optimized ${pagesOptimized} pages, and updated all meta tags.`,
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

export async function getPageSeo(pagePath: string): Promise<PageSeoResult | null> {
  const key = `seo_page_${pagePath.replace(/\//g, '_')}`;
  const data = await storage.getSetting(key);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export async function getSeoScore(): Promise<{
  score: number;
  breakdown: { name: string; score: number; max: number; status: string }[];
}> {
  const keywords = await storage.getAllSeoKeywords();
  const metaTitle = await storage.getSetting("seo_meta_title");
  const metaDesc = await storage.getSetting("seo_meta_description");
  const topKeywords = await storage.getSetting("seo_top_keywords");
  const lastUpdated = await storage.getSetting("seo_last_updated");
  const competitorInsights = await storage.getSetting("seo_competitor_insights");

  const breakdown: { name: string; score: number; max: number; status: string }[] = [];

  const kwCount = keywords.length;
  const kwScore = Math.min(kwCount >= 40 ? 20 : Math.floor((kwCount / 40) * 20), 20);
  breakdown.push({ name: "Keywords Discovered", score: kwScore, max: 20, status: kwCount >= 40 ? "excellent" : kwCount >= 20 ? "good" : "needs_work" });

  const titleScore = metaTitle && metaTitle.length > 10 && metaTitle.length <= 60 ? 15 : metaTitle ? 8 : 0;
  breakdown.push({ name: "Meta Title Optimized", score: titleScore, max: 15, status: titleScore >= 15 ? "excellent" : titleScore > 0 ? "good" : "missing" });

  const descScore = metaDesc && metaDesc.length > 50 && metaDesc.length <= 160 ? 15 : metaDesc ? 8 : 0;
  breakdown.push({ name: "Meta Description", score: descScore, max: 15, status: descScore >= 15 ? "excellent" : descScore > 0 ? "good" : "missing" });

  const trendingCount = keywords.filter(k => k.source === "gemini_trending" || k.category === "trending").length;
  const trendScore = Math.min(trendingCount >= 10 ? 15 : Math.floor((trendingCount / 10) * 15), 15);
  breakdown.push({ name: "Trending Keywords", score: trendScore, max: 15, status: trendingCount >= 10 ? "excellent" : trendingCount >= 5 ? "good" : "needs_work" });

  const hindiCount = keywords.filter(k => k.keywordHindi).length;
  const hindiScore = hindiCount >= 20 ? 10 : Math.floor((hindiCount / 20) * 10);
  breakdown.push({ name: "Hindi Keywords", score: hindiScore, max: 10, status: hindiCount >= 20 ? "excellent" : hindiCount >= 10 ? "good" : "needs_work" });

  const freshness = lastUpdated ? (Date.now() - new Date(lastUpdated).getTime()) / (1000 * 60 * 60 * 24) : 999;
  const freshScore = freshness <= 1 ? 15 : freshness <= 7 ? 10 : freshness <= 30 ? 5 : 0;
  breakdown.push({ name: "Data Freshness", score: freshScore, max: 15, status: freshScore >= 15 ? "excellent" : freshScore >= 10 ? "good" : "stale" });

  const compScore = competitorInsights && competitorInsights.length > 20 ? 10 : 0;
  breakdown.push({ name: "Competitor Analysis", score: compScore, max: 10, status: compScore > 0 ? "excellent" : "missing" });

  const totalScore = breakdown.reduce((sum, b) => sum + b.score, 0);

  return { score: totalScore, breakdown };
}

export function startAutoSchedule(intervalHours: number = 24) {
  stopAutoSchedule();
  isAutoScheduleEnabled = true;
  
  const intervalMs = intervalHours * 60 * 60 * 1000;
  
  autoScheduleTimer = setInterval(async () => {
    try {
      console.log("[SEO Agent] Auto-scheduled research starting...");
      const result = await runSeoAgent();
      console.log(`[SEO Agent] Auto-research complete: ${result.keywordsFound} keywords found`);
      
      await storage.createSeoAgentLog({
        action: "auto_scheduled",
        keywordsFound: result.keywordsFound,
        metaUpdated: true,
        details: `Auto-scheduled: Found ${result.keywordsFound} keywords, ${result.pagesOptimized} pages optimized.`,
      });
    } catch (err) {
      console.error("[SEO Agent] Auto-scheduled research failed:", err);
      await storage.createSeoAgentLog({
        action: "auto_scheduled_failed",
        keywordsFound: 0,
        metaUpdated: false,
        details: `Auto-scheduled research failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      });
    }
  }, intervalMs);

  console.log(`[SEO Agent] Auto-schedule enabled: runs every ${intervalHours} hours`);
}

export function stopAutoSchedule() {
  if (autoScheduleTimer) {
    clearInterval(autoScheduleTimer);
    autoScheduleTimer = null;
  }
  isAutoScheduleEnabled = false;
}

export function getAutoScheduleStatus(): { enabled: boolean; intervalHours: number } {
  return { enabled: isAutoScheduleEnabled, intervalHours: 24 };
}
