import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Jai Shyam! How can I help you with your pilgrimage to Khatu Shyam Ji Mandir?"
    }
  ]);
  const [input, setInput] = useState("");
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Debug: Log to confirm component is rendering
  console.log('Chatbot component rendered');

  // Auto-scroll to bottom when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus textarea when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      const data = await response.json();
      return data as { response: string };
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.response
      }]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive"
      });
    }
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage = input.trim();
    setInput("");
    
    // Add user message
    setMessages(prev => [...prev, {
      role: "user",
      content: userMessage
    }]);

    // Send to API
    await chatMutation.mutateAsync(userMessage);
  };

  return (
    <>
      {/* Floating Chat Button - Mobile Responsive */}
      <button
        onClick={() => {
          console.log('Chatbot button clicked!');
          setIsOpen(true);
        }}
        className="fixed h-14 w-14 sm:h-16 sm:w-16 rounded-full shadow-2xl hover:shadow-xl transition-all active:scale-95"
        style={{ 
          zIndex: 9999,
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          backgroundColor: '#FF6B35',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        data-testid="button-open-chatbot"
        aria-label="Open Chat"
        type="button"
      >
        <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8" />
      </button>

      {/* Chat Dialog - Full Screen on Mobile, Fixed Size on Desktop */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="p-0 gap-0 w-full h-full sm:h-[600px] sm:max-w-[500px] max-w-full sm:rounded-lg rounded-none flex flex-col">
          {/* Header - Compact on Mobile */}
          <DialogHeader className="p-4 sm:p-6 pb-3 sm:pb-4 border-b shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <DialogTitle className="font-serif text-lg sm:text-xl truncate">Khatu Shyam Ji Assistant</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm truncate">Ask about temple or visit</DialogDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                data-testid="button-close-chatbot"
                className="shrink-0 ml-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          {/* Messages Area - Scrollable with Touch-Friendly Padding */}
          <ScrollArea className="flex-1 px-3 sm:px-6 py-3 sm:py-4 overflow-y-auto">
            <div className="space-y-3 sm:space-y-4 pb-2">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${message.role}-${index}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[80%] rounded-lg px-3 py-2 sm:px-4 sm:py-2 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm sm:text-sm whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                </div>
              ))}
              
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg px-3 py-2 sm:px-4 sm:py-2 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <p className="text-sm">Thinking...</p>
                  </div>
                </div>
              )}
              
              {/* Auto-scroll anchor */}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area - Touch-Friendly on Mobile */}
          <form onSubmit={handleSendMessage} className="p-3 sm:p-4 border-t shrink-0 bg-background">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="resize-none text-base min-h-[80px] sm:min-h-[60px]"
                rows={2}
                maxLength={500}
                data-testid="input-chat-message"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !chatMutation.isPending) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || chatMutation.isPending}
                data-testid="button-send-message"
                className="shrink-0 h-10 w-10 sm:h-10 sm:w-10"
              >
                {chatMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <p className="text-xs text-muted-foreground hidden sm:block">
                Press Enter to send, Shift+Enter for new line
              </p>
              <p className="text-xs text-muted-foreground ml-auto">
                {input.length}/500
              </p>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
