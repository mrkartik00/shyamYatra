import { GoogleGenAI } from "@google/genai";

interface GoogleReview {
  name: string;
  reviewId: string;
  reviewer: {
    profilePhotoUrl?: string;
    displayName: string;
    isAnonymous: boolean;
  };
  starRating: 'ONE' | 'TWO' | 'THREE' | 'FOUR' | 'FIVE';
  comment?: string;
  createTime: string;
  updateTime: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
}

interface ReviewsResponse {
  reviews: GoogleReview[];
  nextPageToken?: string;
  averageRating?: number;
  totalReviewCount?: number;
}

const STAR_RATING_MAP: Record<string, number> = {
  'ONE': 1,
  'TWO': 2,
  'THREE': 3,
  'FOUR': 4,
  'FIVE': 5
};

class GoogleBusinessService {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  private async getAccessToken(): Promise<string> {
    const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
      throw new Error('Google OAuth credentials not configured. Please set GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, and GOOGLE_OAUTH_REFRESH_TOKEN');
    }

    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to refresh access token: ${error}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;

    return this.accessToken!;
  }

  async listReviews(pageToken?: string): Promise<ReviewsResponse> {
    const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
    const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID;

    if (!accountId || !locationId) {
      throw new Error('Google Business Profile credentials not configured. Please set GOOGLE_BUSINESS_ACCOUNT_ID and GOOGLE_BUSINESS_LOCATION_ID');
    }

    const accessToken = await this.getAccessToken();
    
    let url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`;
    if (pageToken) {
      url += `?pageToken=${pageToken}`;
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to fetch reviews: ${error}`);
    }

    return response.json();
  }

  async getReview(reviewId: string): Promise<GoogleReview> {
    const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
    const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID;

    if (!accountId || !locationId) {
      throw new Error('Google Business Profile credentials not configured');
    }

    const accessToken = await this.getAccessToken();
    
    const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews/${reviewId}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to fetch review: ${error}`);
    }

    return response.json();
  }

  async replyToReview(reviewId: string, replyComment: string): Promise<any> {
    const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
    const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID;

    if (!accountId || !locationId) {
      throw new Error('Google Business Profile credentials not configured');
    }

    const accessToken = await this.getAccessToken();
    
    const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews/${reviewId}/reply`;

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        comment: replyComment,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to reply to review: ${error}`);
    }

    return response.json();
  }

  async deleteReply(reviewId: string): Promise<void> {
    const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
    const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID;

    if (!accountId || !locationId) {
      throw new Error('Google Business Profile credentials not configured');
    }

    const accessToken = await this.getAccessToken();
    
    const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews/${reviewId}/reply`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to delete reply: ${error}`);
    }
  }

  async generateAIReply(review: GoogleReview): Promise<string> {
    const apiKey = process.env.GOOGLE_API_KEY;
    
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY not configured for AI reply generation');
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const starRating = STAR_RATING_MAP[review.starRating] || 5;
    const reviewerName = review.reviewer.displayName || 'Valued Customer';
    const reviewComment = review.comment || '';

    const prompt = `You are a professional customer service representative for Khatu Shyam Ji Mandir (खातू श्याम जी मंदिर), a spiritual pilgrimage destination in Rajasthan, India. 

Generate a warm, respectful, and professional reply to this Google review.

Review Details:
- Reviewer Name: ${reviewerName}
- Star Rating: ${starRating}/5
- Review Comment: ${reviewComment || 'No comment provided'}

Guidelines:
1. Start with "Jai Shri Shyam!" (जय श्री श्याम!) as a greeting
2. Thank the reviewer for visiting and sharing their experience
3. If the review is positive (4-5 stars), express gratitude and invite them to visit again
4. If the review is negative (1-3 stars), apologize sincerely, acknowledge their concerns, and offer to improve
5. Keep the response professional, warm, and spiritual in tone
6. Mention our commitment to providing the best pilgrimage experience
7. Keep the reply between 50-150 words
8. End with an invitation to visit again and blessings
9. Include contact: +91 9649098116 if they have any concerns

Reply in English but you can include Hindi phrases like "Jai Shri Shyam" for spiritual touch.

Generate only the reply text, no additional formatting or explanations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const replyText = response.text?.trim();
    
    if (!replyText) {
      throw new Error('Failed to generate AI reply');
    }

    return replyText;
  }

  async autoReplyToUnrepliedReviews(): Promise<{ success: number; failed: number; skipped: number; details: any[] }> {
    const results = {
      success: 0,
      failed: 0,
      skipped: 0,
      details: [] as any[],
    };

    try {
      const reviewsResponse = await this.listReviews();
      const reviews = reviewsResponse.reviews || [];

      for (const review of reviews) {
        if (review.reviewReply) {
          results.skipped++;
          results.details.push({
            reviewId: review.reviewId,
            status: 'skipped',
            reason: 'Already has a reply',
          });
          continue;
        }

        try {
          const aiReply = await this.generateAIReply(review);
          await this.replyToReview(review.reviewId, aiReply);
          
          results.success++;
          results.details.push({
            reviewId: review.reviewId,
            reviewer: review.reviewer.displayName,
            rating: review.starRating,
            status: 'success',
            reply: aiReply,
          });
        } catch (error: any) {
          results.failed++;
          results.details.push({
            reviewId: review.reviewId,
            reviewer: review.reviewer.displayName,
            status: 'failed',
            error: error.message,
          });
        }

        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error: any) {
      throw new Error(`Failed to process reviews: ${error.message}`);
    }

    return results;
  }
}

export const googleBusinessService = new GoogleBusinessService();
export type { GoogleReview, ReviewsResponse };
