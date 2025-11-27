import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  MessageSquare, 
  Phone, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Trash2,
  Copy,
  Wifi,
  WifiOff,
  Bot,
  Settings
} from "lucide-react";

interface MessageLog {
  id: string;
  from: string;
  fromName: string;
  message: string;
  reply: string;
  timestamp: string;
  status: 'sent' | 'failed' | 'pending';
  error?: string;
}

interface WhatsAppStatus {
  totalMessages: number;
  sent: number;
  failed: number;
  pending: number;
  isEnabled: boolean;
  isConfigured: boolean;
  webhookUrl: string;
  verifyToken: string;
}

export default function WhatsAppAdmin() {
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading, refetch: refetchStatus } = useQuery<WhatsAppStatus>({
    queryKey: ['/api/admin/whatsapp/status'],
    refetchInterval: 10000,
  });

  const { data: messagesData, isLoading: messagesLoading, refetch: refetchMessages } = useQuery<{ messages: MessageLog[] }>({
    queryKey: ['/api/admin/whatsapp/messages'],
    refetchInterval: 5000,
  });

  const toggleMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return apiRequest('POST', '/api/admin/whatsapp/toggle', { enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/whatsapp/status'] });
      toast({
        title: "Success",
        description: `Auto-reply ${status?.isEnabled ? 'disabled' : 'enabled'}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('DELETE', '/api/admin/whatsapp/messages');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/whatsapp/messages'] });
      toast({
        title: "Success",
        description: "Message log cleared",
      });
    },
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const messages = messagesData?.messages || [];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-green-600" />
            WhatsApp Business Agent
          </h1>
          <p className="text-muted-foreground mt-1">
            Automatic AI-powered replies using Gemini
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => { refetchStatus(); refetchMessages(); }}
          data-testid="button-refresh-whatsapp"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card data-testid="card-whatsapp-status">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Agent Status</CardTitle>
            {status?.isConfigured ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold" data-testid="text-agent-status">
                  {status?.isEnabled ? 'Active' : 'Paused'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {status?.isConfigured ? 'Configured' : 'Not Configured'}
                </p>
              </div>
              <Switch
                checked={status?.isEnabled || false}
                onCheckedChange={(checked) => toggleMutation.mutate(checked)}
                disabled={toggleMutation.isPending || !status?.isConfigured}
                data-testid="switch-whatsapp-toggle"
              />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-messages-sent">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Messages Sent</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-messages-sent">
              {status?.sent || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Auto-replies sent successfully
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-messages-failed">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-messages-failed">
              {status?.failed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Failed to send
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Webhook Configuration
            </CardTitle>
            <CardDescription>
              Use these settings in Meta Developer Console
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Webhook URL</label>
              <div className="flex items-center gap-2 mt-1">
                <code className="flex-1 bg-muted px-3 py-2 rounded text-sm break-all">
                  {status?.webhookUrl || 'Loading...'}
                </code>
                <Button 
                  size="icon" 
                  variant="outline"
                  onClick={() => copyToClipboard(status?.webhookUrl || '', 'Webhook URL')}
                  data-testid="button-copy-webhook-url"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Verify Token</label>
              <div className="flex items-center gap-2 mt-1">
                <code className="flex-1 bg-muted px-3 py-2 rounded text-sm">
                  {status?.verifyToken || 'khatu_shyam_verify_token'}
                </code>
                <Button 
                  size="icon" 
                  variant="outline"
                  onClick={() => copyToClipboard(status?.verifyToken || 'khatu_shyam_verify_token', 'Verify Token')}
                  data-testid="button-copy-verify-token"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {!status?.isConfigured && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mt-4">
                <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">Setup Required</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-2">
                  Add these secrets in Replit:
                </p>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 list-disc pl-5 space-y-1">
                  <li>WHATSAPP_PHONE_NUMBER_ID</li>
                  <li>WHATSAPP_ACCESS_TOKEN</li>
                  <li>WHATSAPP_VERIFY_TOKEN (optional)</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Configuration
            </CardTitle>
            <CardDescription>
              Gemini AI powers automatic replies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">Model</p>
                  <p className="text-sm text-muted-foreground">gemini-2.5-flash</p>
                </div>
                <Badge variant="secondary">Active</Badge>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium mb-2">Reply Features</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Temple darshan timings</li>
                  <li>• Aarti schedules</li>
                  <li>• Travel information</li>
                  <li>• Accommodation help</li>
                  <li>• Festival dates</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Message Log
            </CardTitle>
            <CardDescription>
              Recent messages and auto-replies ({messages.length} messages)
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => clearLogsMutation.mutate()}
            disabled={clearLogsMutation.isPending || messages.length === 0}
            data-testid="button-clear-logs"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Log
          </Button>
        </CardHeader>
        <CardContent>
          {messagesLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No messages yet</p>
              <p className="text-sm">Messages will appear here when received</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <div key={msg.id || idx} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{msg.fromName}</span>
                        <span className="text-sm text-muted-foreground">({msg.from})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(msg.timestamp)}
                        </span>
                        {msg.status === 'sent' && (
                          <Badge variant="default" className="bg-green-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Sent
                          </Badge>
                        )}
                        {msg.status === 'failed' && (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Failed
                          </Badge>
                        )}
                        {msg.status === 'pending' && (
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">Incoming Message:</p>
                        <p className="text-sm">{msg.message}</p>
                      </div>
                      
                      {msg.reply && (
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                          <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">AI Reply:</p>
                          <p className="text-sm">{msg.reply}</p>
                        </div>
                      )}
                      
                      {msg.error && (
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                          <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">Error:</p>
                          <p className="text-sm">{msg.error}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
