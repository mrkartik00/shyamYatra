import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Search, RefreshCw, TrendingUp, Globe, Zap, Trash2, Clock, Target, Trophy, BarChart3, Eye, Lightbulb, Shield, Timer } from "lucide-react";
import type { SeoKeyword, SeoAgentLog } from "@shared/schema";

interface ScoreBreakdown {
  name: string;
  score: number;
  max: number;
  status: string;
}

interface SeoStatus {
  totalKeywords: number;
  activeKeywords: number;
  categories: Record<string, number>;
  lastUpdated: string | null;
  meta: { title: string; description: string; keywords: string };
  seoScore: number;
  scoreBreakdown: ScoreBreakdown[];
  competitorInsights: string;
  rankingTips: string[];
  autoSchedule: { enabled: boolean; intervalHours: number };
}

export default function AdminSeoAgent() {
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading } = useQuery<SeoStatus>({
    queryKey: ["/api/admin/seo/status"],
  });

  const { data: keywords = [], isLoading: keywordsLoading } = useQuery<SeoKeyword[]>({
    queryKey: ["/api/admin/seo/keywords"],
  });

  const { data: logs = [] } = useQuery<SeoAgentLog[]>({
    queryKey: ["/api/admin/seo/logs"],
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/status"] });
    queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/keywords"] });
    queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/logs"] });
  };

  const researchMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/seo/research");
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "SEO Agent Complete",
        description: `Found ${data.keywordsFound} keywords, optimized ${data.pagesOptimized} pages!`,
      });
      invalidateAll();
    },
    onError: (error: Error) => {
      toast({
        title: "SEO Agent Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/seo/keywords/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/keywords"] });
    },
  });

  const scheduleMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const res = await apiRequest("POST", "/api/admin/seo/auto-schedule", { enabled, intervalHours: 24 });
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "Auto-Schedule Updated", description: data.message });
      invalidateAll();
    },
  });

  const volumeColor = (volume: string) => {
    switch (volume) {
      case "very_high": return "default";
      case "high": return "default";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "secondary";
    }
  };

  const categoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      temple: "Temple",
      travel: "Travel",
      booking: "Booking",
      spiritual: "Spiritual",
      location: "Location",
      trending: "Trending",
      long_tail: "Long Tail",
      seasonal: "Seasonal",
      voice_search: "Voice Search",
      question: "Question",
      festival: "Festival",
      general: "General",
    };
    return labels[cat] || cat;
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    if (score >= 40) return "text-orange-600";
    return "text-red-600";
  };

  const statusIcon = (s: string) => {
    switch (s) {
      case "excellent": return "text-green-600";
      case "good": return "text-yellow-600";
      default: return "text-red-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-seo-agent-title">AI SEO Agent</h1>
          <p className="text-muted-foreground">Automatic keyword research, competitor analysis & meta optimization to rank #1 on Google</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Auto (24h)</span>
            <Switch
              checked={status?.autoSchedule?.enabled || false}
              onCheckedChange={(checked) => scheduleMutation.mutate(checked)}
              disabled={scheduleMutation.isPending}
              data-testid="switch-auto-schedule"
            />
          </div>
          <Button
            onClick={() => researchMutation.mutate()}
            disabled={researchMutation.isPending}
            data-testid="button-run-seo-agent"
          >
            {researchMutation.isPending ? (
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Zap className="mr-2 h-4 w-4" />
            )}
            {researchMutation.isPending ? "AI Researching..." : "Run SEO Agent Now"}
          </Button>
        </div>
      </div>

      {statusLoading ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map(i => (
            <Card key={i}><CardContent className="p-6"><div className="h-16 bg-muted animate-pulse rounded" /></CardContent></Card>
          ))}
        </div>
      ) : status && (
        <>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Trophy className={`h-8 w-8 ${scoreColor(status.seoScore)}`} />
                  <div>
                    <p className={`text-2xl font-bold ${scoreColor(status.seoScore)}`} data-testid="text-seo-score">{status.seoScore}/100</p>
                    <p className="text-xs text-muted-foreground">SEO Score</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Search className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold" data-testid="text-total-keywords">{status.totalKeywords}</p>
                    <p className="text-xs text-muted-foreground">Keywords</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold" data-testid="text-trending-count">{status.categories.trending || 0}</p>
                    <p className="text-xs text-muted-foreground">Trending</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Globe className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{Object.keys(status.categories).filter(k => (status.categories[k] || 0) > 0).length}</p>
                    <p className="text-xs text-muted-foreground">Categories</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="text-sm font-bold" data-testid="text-last-updated">
                      {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : "Not run"}
                    </p>
                    <p className="text-xs text-muted-foreground">Updated</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {status.scoreBreakdown && status.scoreBreakdown.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  SEO Score Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {status.scoreBreakdown.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 border rounded-md">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${item.status === 'excellent' ? 'bg-green-500' : item.status === 'good' ? 'bg-yellow-500' : 'bg-red-400'}`}
                              style={{ width: `${(item.score / item.max) * 100}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${statusIcon(item.status)}`}>{item.score}/{item.max}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {status?.meta && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Auto-Updated Meta Tags (Google Preview)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border rounded-md p-4 bg-muted/30">
              <p className="text-blue-700 dark:text-blue-400 text-lg font-medium truncate" data-testid="text-meta-title">
                {status.meta.title}
              </p>
              <p className="text-green-700 dark:text-green-400 text-sm">
                shrikhatushyamyatra.com
              </p>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-meta-desc">
                {status.meta.description}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground mb-1">Top Keywords</p>
              <div className="flex flex-wrap gap-1">
                {(status.meta.keywords || "").split(",").filter(Boolean).slice(0, 20).map((kw, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{kw.trim()}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {status?.competitorInsights && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Competitor Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground" data-testid="text-competitor-insights">{status.competitorInsights}</p>
          </CardContent>
        </Card>
      )}

      {status?.rankingTips && status.rankingTips.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              AI Ranking Tips to Reach #1
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {status.rankingTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 p-2 border-b last:border-0">
                  <Badge variant="outline" className="mt-0.5 shrink-0">{i + 1}</Badge>
                  <p className="text-sm" data-testid={`text-ranking-tip-${i}`}>{tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            AI-Discovered Keywords ({keywords.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {keywordsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-10 bg-muted animate-pulse rounded" />)}
            </div>
          ) : keywords.length === 0 ? (
            <div className="text-center py-8">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No keywords discovered yet</p>
              <p className="text-sm text-muted-foreground">Click "Run SEO Agent Now" to start AI keyword research</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Keyword</th>
                    <th className="text-left p-2">Hindi</th>
                    <th className="text-left p-2">Volume</th>
                    <th className="text-left p-2">Category</th>
                    <th className="text-left p-2">Priority</th>
                    <th className="text-left p-2">Source</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {keywords.map((kw) => (
                    <tr key={kw.id} className="border-b" data-testid={`row-keyword-${kw.id}`}>
                      <td className="p-2 font-medium">{kw.keyword}</td>
                      <td className="p-2 text-muted-foreground text-xs">{kw.keywordHindi || "-"}</td>
                      <td className="p-2">
                        <Badge variant={volumeColor(kw.searchVolume)}>
                          {kw.searchVolume.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Badge variant="outline">{categoryLabel(kw.category)}</Badge>
                      </td>
                      <td className="p-2">
                        <div className="flex items-center gap-1">
                          <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${kw.priority * 10}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground">{kw.priority}</span>
                        </div>
                      </td>
                      <td className="p-2">
                        <Badge variant={kw.source === "gemini_trending" ? "default" : "secondary"} className="text-xs">
                          {kw.source === "gemini_trending" ? "Trending" : "Core"}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteMutation.mutate(kw.id)}
                          data-testid={`button-delete-keyword-${kw.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {logs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Agent Activity Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {logs.slice(0, 15).map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-2 border-b last:border-0" data-testid={`row-log-${log.id}`}>
                  <div className="mt-1">
                    {log.action === "auto_scheduled" ? (
                      <Badge variant="default"><Timer className="h-3 w-3 mr-1" />Auto</Badge>
                    ) : log.action === "auto_scheduled_failed" ? (
                      <Badge variant="destructive">Failed</Badge>
                    ) : log.metaUpdated ? (
                      <Badge variant="default">Updated</Badge>
                    ) : (
                      <Badge variant="secondary">Info</Badge>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{log.action.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</p>
                    <p className="text-xs text-muted-foreground truncate">{log.details}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold">{log.keywordsFound}</p>
                    <p className="text-xs text-muted-foreground">keywords</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
