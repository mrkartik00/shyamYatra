import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, RefreshCw, TrendingUp, Globe, Zap, Trash2, Clock, Target } from "lucide-react";
import type { SeoKeyword, SeoAgentLog } from "@shared/schema";

export default function AdminSeoAgent() {
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading } = useQuery<{
    totalKeywords: number;
    activeKeywords: number;
    categories: Record<string, number>;
    lastUpdated: string | null;
    meta: { title: string; description: string; keywords: string };
  }>({
    queryKey: ["/api/admin/seo/status"],
  });

  const { data: keywords = [], isLoading: keywordsLoading } = useQuery<SeoKeyword[]>({
    queryKey: ["/api/admin/seo/keywords"],
  });

  const { data: logs = [] } = useQuery<SeoAgentLog[]>({
    queryKey: ["/api/admin/seo/logs"],
  });

  const researchMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/seo/research");
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "SEO Agent Complete",
        description: `Found ${data.keywordsFound} top keywords and updated meta tags!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/keywords"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seo/logs"] });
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
      general: "General",
    };
    return labels[cat] || cat;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-seo-agent-title">SEO Keyword Agent</h1>
          <p className="text-muted-foreground">AI-powered keyword research to rank your site on top of Google</p>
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
          {researchMutation.isPending ? "AI Researching..." : "Run SEO Agent"}
        </Button>
      </div>

      {statusLoading ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}><CardContent className="p-6"><div className="h-16 bg-muted animate-pulse rounded" /></CardContent></Card>
          ))}
        </div>
      ) : status && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Search className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold" data-testid="text-total-keywords">{status.totalKeywords}</p>
                  <p className="text-sm text-muted-foreground">Total Keywords</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold" data-testid="text-trending-count">{status.categories.trending || 0}</p>
                  <p className="text-sm text-muted-foreground">Trending Now</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Globe className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{Object.keys(status.categories).filter(k => (status.categories[k] || 0) > 0).length}</p>
                  <p className="text-sm text-muted-foreground">Categories</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-bold" data-testid="text-last-updated">
                    {status.lastUpdated ? new Date(status.lastUpdated).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "Not run yet"}
                  </p>
                  <p className="text-sm text-muted-foreground">Last Updated</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {status?.meta && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Current Meta Tags (Auto-Updated by AI)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Meta Title</p>
              <p className="text-sm" data-testid="text-meta-title">{status.meta.title}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Meta Description</p>
              <p className="text-sm" data-testid="text-meta-desc">{status.meta.description}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Top Keywords</p>
              <p className="text-xs text-muted-foreground" data-testid="text-top-keywords">{status.meta.keywords || "Run the SEO Agent to generate keywords"}</p>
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
              <p className="text-sm text-muted-foreground">Click "Run SEO Agent" to find top-ranking keywords with AI</p>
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
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {keywords.map((kw) => (
                    <tr key={kw.id} className="border-b" data-testid={`row-keyword-${kw.id}`}>
                      <td className="p-2 font-medium">{kw.keyword}</td>
                      <td className="p-2 text-muted-foreground">{kw.keywordHindi || "-"}</td>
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
                          <div className="h-2 rounded-full bg-primary" style={{ width: `${kw.priority * 10}%`, maxWidth: '100%' }} />
                          <span className="text-xs text-muted-foreground">{kw.priority}/10</span>
                        </div>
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
              {logs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-2 border-b last:border-0" data-testid={`row-log-${log.id}`}>
                  <div className="mt-1">
                    {log.metaUpdated ? (
                      <Badge variant="default">Updated</Badge>
                    ) : (
                      <Badge variant="secondary">Info</Badge>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{log.action.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase())}</p>
                    <p className="text-xs text-muted-foreground">{log.details}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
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
