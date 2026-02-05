import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, X, Loader2, Sparkles, MessageSquare } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FloatingActionsProps {
  hidden?: boolean;
}

export default function FloatingActions({ hidden = false }: FloatingActionsProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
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
  const menuRef = useRef<HTMLDivElement>(null);

  const phoneNumber = "919649098116";
  const whatsappMessage = encodeURIComponent("Jai Shyam! I want to know about Khatu Shyam Ji Mandir visit.");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [isChatOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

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
    
    setMessages(prev => [...prev, {
      role: "user",
      content: userMessage
    }]);

    await chatMutation.mutateAsync(userMessage);
  };

  const openChat = () => {
    setIsMenuOpen(false);
    setIsChatOpen(true);
  };

  return (
    <>
      {/* Floating Action Button Container */}
      <div 
        ref={menuRef}
        className={`fixed z-[9999] bottom-24 right-5 sm:bottom-5 transition-opacity duration-200 ${hidden ? 'opacity-0 pointer-events-none sm:opacity-100 sm:pointer-events-auto' : ''}`}
      >
        {/* Expanded Menu Options */}
        {isMenuOpen && (
          <div 
            className="absolute bottom-16 right-0 flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200"
          >
          {/* WhatsApp Option */}
          <a
            href={`https://wa.me/${phoneNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-12 h-12 bg-green-500 text-white rounded-full shadow-lg hover-elevate active-elevate-2"
            aria-label="Contact us on WhatsApp"
            data-testid="button-whatsapp"
          >
            <SiWhatsapp className="w-5 h-5" />
          </a>

          {/* AI Chat Option */}
          <button
            onClick={openChat}
            className="flex items-center justify-center w-12 h-12 bg-primary text-primary-foreground rounded-full shadow-lg hover-elevate active-elevate-2"
            data-testid="button-ai-chat"
            type="button"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          </div>
        )}

        {/* Main FAB Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg bg-primary text-primary-foreground hover-elevate active-elevate-2 transition-transform duration-200 ${
            isMenuOpen ? 'rotate-45' : ''
          }`}
          data-testid="button-floating-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open help menu"}
          type="button"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageSquare className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Chat Dialog */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="p-0 gap-0 w-full h-full sm:h-[600px] sm:max-w-[420px] max-w-full sm:rounded-2xl rounded-none flex flex-col border-0 shadow-2xl overflow-hidden">
          <DialogHeader className="bg-primary text-primary-foreground p-4 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className="font-semibold text-base text-primary-foreground">AI Assistant</DialogTitle>
                  <DialogDescription className="text-xs text-primary-foreground/80">Khatu Shyam Ji Mandir</DialogDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsChatOpen(false)}
                data-testid="button-close-chatbot"
                className="text-primary-foreground hover:bg-white/20 rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 px-4 py-4 bg-muted/30">
            <div className="space-y-4 pb-2">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${message.role}-${index}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-card shadow-sm border rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
                  </div>
                </div>
              ))}
              
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-card shadow-sm border rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <form onSubmit={handleSendMessage} className="p-4 border-t bg-background shrink-0">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about temple, timings, travel..."
                  className="resize-none text-sm min-h-[48px] max-h-[120px] rounded-xl bg-muted/50 border-0 focus-visible:ring-1"
                  rows={1}
                  maxLength={500}
                  data-testid="input-chat-message"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !chatMutation.isPending) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />
              </div>
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || chatMutation.isPending}
                data-testid="button-send-message"
                className="h-12 w-12 rounded-xl shrink-0"
              >
                {chatMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-2">
              Powered by AI
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
