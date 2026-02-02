import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Star, 
  MessageSquare, 
  Sparkles, 
  Send, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  ExternalLink
} from "lucide-react";
import { SiGoogle } from "react-icons/si";

interface Review {
  reviewId: string;
  reviewer: {
    displayName: string;
    profilePhotoUrl?: string;
  };
  starRating: string;
  comment?: string;
  createTime: string;
  updateTime: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
}

interface ReviewsResponse {
  reviews: Review[];
  nextPageToken?: string;
  totalReviewCount?: number;
  averageRating?: number;
}

export default function AdminGoogleReviews() {
  const { toast } = useToast();
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [customReply, setCustomReply] = useState("");
  const [generatingReply, setGeneratingReply] = useState<string | null>(null);
  const [generatedReply, setGeneratedReply] = useState<{ [key: string]: string }>({});

  const { data: reviewsData, isLoading, error, refetch } = useQuery<ReviewsResponse>({
    queryKey: ['/api/admin/google-reviews'],
    queryFn: async () => {
      const res = await fetch('/api/admin/google-reviews', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('firebase_token')}` }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to fetch reviews');
      }
      return res.json();
    },
    retry: false
  });

  const generateAIReply = useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await fetch(`/api/admin/google-reviews/${reviewId}/generate-reply`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('firebase_token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to generate reply');
      }
      return res.json();
    },
    onSuccess: (data, reviewId) => {
      setGeneratedReply(prev => ({ ...prev, [reviewId]: data.reply }));
      toast({ title: "AI Reply Generated", description: "Review the suggested reply and post it" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const postReply = useMutation({
    mutationFn: async ({ reviewId, reply }: { reviewId: string; reply: string }) => {
      const res = await fetch(`/api/admin/google-reviews/${reviewId}/reply`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${localStorage.getItem('firebase_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reply })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to post reply');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/google-reviews'] });
      setGeneratedReply({});
      setCustomReply("");
      setSelectedReview(null);
      toast({ title: "Reply Posted", description: "Your reply has been posted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteReply = useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await fetch(`/api/admin/google-reviews/${reviewId}/reply`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('firebase_token')}` }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to delete reply');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/google-reviews'] });
      toast({ title: "Reply Deleted", description: "Your reply has been removed" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const batchAutoReply = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/admin/google-reviews/batch-auto-reply', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('firebase_token')}` }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to auto-reply');
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/google-reviews'] });
      toast({ 
        title: "Auto-Reply Complete", 
        description: `Replied to ${data.repliedCount} reviews` 
      });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const getStarRating = (rating: string): number => {
    const ratingMap: { [key: string]: number } = {
      'ONE': 1, 'TWO': 2, 'THREE': 3, 'FOUR': 4, 'FIVE': 5
    };
    return ratingMap[rating] || 0;
  };

  const renderStars = (rating: string) => {
    const stars = getStarRating(rating);
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= stars ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  const isNegativeReview = (rating: string) => getStarRating(rating) <= 2;

  if (error) {
    return (
      <div className="p-8">
        <Card className="border-destructive">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-bold mb-2">Google Business API Not Connected</h2>
            <p className="text-muted-foreground mb-4">
              {(error as Error).message}
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              You need to set up Google OAuth credentials and connect your Google Business Profile to use this feature.
            </p>
            <div className="bg-muted p-4 rounded-lg text-left text-sm">
              <p className="font-medium mb-2">Required Environment Variables:</p>
              <ul className="space-y-1 text-muted-foreground">
                <li>GOOGLE_OAUTH_CLIENT_ID</li>
                <li>GOOGLE_OAUTH_CLIENT_SECRET</li>
                <li>GOOGLE_OAUTH_REFRESH_TOKEN</li>
                <li>GOOGLE_BUSINESS_ACCOUNT_ID</li>
                <li>GOOGLE_BUSINESS_LOCATION_ID</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <SiGoogle className="h-8 w-8" />
            Google Reviews
          </h1>
          <p className="text-muted-foreground">Manage and reply to Google Business Profile reviews with AI</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => refetch()}
            disabled={isLoading}
            data-testid="button-refresh-reviews"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={() => batchAutoReply.mutate()}
            disabled={batchAutoReply.isPending}
            data-testid="button-batch-auto-reply"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {batchAutoReply.isPending ? 'Processing...' : 'Auto-Reply All'}
          </Button>
        </div>
      </div>

      {reviewsData && (
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/10">
                  <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{reviewsData.averageRating?.toFixed(1) || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground">Average Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                  <MessageSquare className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{reviewsData.totalReviewCount || reviewsData.reviews?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Total Reviews</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {reviewsData.reviews?.filter(r => r.reviewReply).length || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Replied</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading reviews...</span>
        </div>
      ) : reviewsData?.reviews?.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Reviews Yet</h3>
          <p className="text-muted-foreground">
            Reviews from your Google Business Profile will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviewsData?.reviews?.map((review) => (
            <Card 
              key={review.reviewId} 
              className={`${isNegativeReview(review.starRating) ? 'border-red-500/50 bg-red-500/5' : ''}`}
              data-testid={`card-review-${review.reviewId}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      {review.reviewer.profilePhotoUrl ? (
                        <img 
                          src={review.reviewer.profilePhotoUrl} 
                          alt={review.reviewer.displayName}
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <span className="text-lg font-semibold">
                          {review.reviewer.displayName?.[0]?.toUpperCase() || '?'}
                        </span>
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-base">{review.reviewer.displayName}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(review.starRating)}
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createTime).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isNegativeReview(review.starRating) && (
                      <Badge variant="destructive" className="flex items-center gap-1">
                        <ThumbsDown className="h-3 w-3" />
                        Negative
                      </Badge>
                    )}
                    {getStarRating(review.starRating) >= 4 && (
                      <Badge className="flex items-center gap-1 bg-green-500">
                        <ThumbsUp className="h-3 w-3" />
                        Positive
                      </Badge>
                    )}
                    {review.reviewReply && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Replied
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {review.comment && (
                  <p className="text-sm mb-4">{review.comment}</p>
                )}

                {review.reviewReply && (
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">Your Reply</Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.reviewReply.updateTime).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm">{review.reviewReply.comment}</p>
                  </div>
                )}

                {generatedReply[review.reviewId] && (
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">AI Generated Reply</span>
                    </div>
                    <Textarea
                      value={generatedReply[review.reviewId]}
                      onChange={(e) => setGeneratedReply(prev => ({ 
                        ...prev, 
                        [review.reviewId]: e.target.value 
                      }))}
                      className="mb-3"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => postReply.mutate({ 
                          reviewId: review.reviewId, 
                          reply: generatedReply[review.reviewId] 
                        })}
                        disabled={postReply.isPending}
                      >
                        <Send className="h-4 w-4 mr-1" />
                        Post Reply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setGeneratedReply(prev => {
                          const updated = { ...prev };
                          delete updated[review.reviewId];
                          return updated;
                        })}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {!review.reviewReply && !generatedReply[review.reviewId] && (
                    <Button
                      size="sm"
                      onClick={() => generateAIReply.mutate(review.reviewId)}
                      disabled={generateAIReply.isPending}
                      data-testid={`button-generate-reply-${review.reviewId}`}
                    >
                      <Sparkles className="h-4 w-4 mr-1" />
                      {generateAIReply.isPending ? 'Generating...' : 'Generate AI Reply'}
                    </Button>
                  )}
                  {review.reviewReply && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => confirm("Delete this reply?") && deleteReply.mutate(review.reviewId)}
                      disabled={deleteReply.isPending}
                      data-testid={`button-delete-reply-${review.reviewId}`}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete Reply
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Important Notes
        </h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>AI-generated replies are based on the review content and your business context</li>
          <li>Always review AI replies before posting to ensure accuracy and tone</li>
          <li>Negative reviews cannot be deleted - only your replies can be managed</li>
          <li>Responding professionally to negative reviews can improve your reputation</li>
        </ul>
      </div>
    </div>
  );
}
