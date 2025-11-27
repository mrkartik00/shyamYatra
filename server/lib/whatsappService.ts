import { GoogleGenAI } from "@google/genai";

interface WhatsAppMessage {
  from: string;
  id: string;
  timestamp: string;
  type: string;
  text?: {
    body: string;
  };
}

interface WhatsAppWebhookEntry {
  id: string;
  changes: {
    value: {
      messaging_product: string;
      metadata: {
        display_phone_number: string;
        phone_number_id: string;
      };
      contacts?: {
        profile: { name: string };
        wa_id: string;
      }[];
      messages?: WhatsAppMessage[];
      statuses?: any[];
    };
    field: string;
  }[];
}

interface MessageLog {
  id: string;
  from: string;
  fromName: string;
  message: string;
  reply: string;
  timestamp: Date;
  status: 'sent' | 'failed' | 'pending';
  error?: string;
}

class WhatsAppService {
  private messageLog: MessageLog[] = [];
  private isEnabled: boolean = true;
  private processedMessageIds: Set<string> = new Set();

  getConfig() {
    return {
      phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
      accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
      verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || '',
      webhookConfigured: !!(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN),
    };
  }

  isConfigured(): boolean {
    const config = this.getConfig();
    return !!(config.phoneNumberId && config.accessToken);
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  getEnabled(): boolean {
    return this.isEnabled;
  }

  getMessageLog(): MessageLog[] {
    return this.messageLog.slice(-100);
  }

  clearMessageLog() {
    this.messageLog = [];
  }

  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'khatu_shyam_verify_token';
    
    if (mode === 'subscribe' && token === verifyToken) {
      console.log('WhatsApp webhook verified successfully');
      return challenge;
    }
    
    console.log('WhatsApp webhook verification failed');
    return null;
  }

  async processWebhook(body: { object: string; entry: WhatsAppWebhookEntry[] }): Promise<void> {
    if (body.object !== 'whatsapp_business_account') {
      console.log('Not a WhatsApp Business webhook');
      return;
    }

    for (const entry of body.entry) {
      for (const change of entry.changes) {
        if (change.field === 'messages') {
          const value = change.value;
          const messages = value.messages || [];
          const contacts = value.contacts || [];

          for (const message of messages) {
            if (this.processedMessageIds.has(message.id)) {
              console.log(`Message ${message.id} already processed, skipping`);
              continue;
            }
            this.processedMessageIds.add(message.id);

            if (this.processedMessageIds.size > 1000) {
              const idsArray = Array.from(this.processedMessageIds);
              this.processedMessageIds = new Set(idsArray.slice(-500));
            }

            if (message.type === 'text' && message.text?.body) {
              const contact = contacts.find(c => c.wa_id === message.from);
              const senderName = contact?.profile?.name || 'Unknown';
              
              await this.handleIncomingMessage(
                message.from,
                senderName,
                message.text.body,
                message.id,
                value.metadata.phone_number_id
              );
            }
          }
        }
      }
    }
  }

  private async handleIncomingMessage(
    from: string,
    fromName: string,
    messageText: string,
    messageId: string,
    phoneNumberId: string
  ): Promise<void> {
    console.log(`Received WhatsApp message from ${fromName} (${from}): ${messageText}`);

    const logEntry: MessageLog = {
      id: messageId,
      from,
      fromName,
      message: messageText,
      reply: '',
      timestamp: new Date(),
      status: 'pending',
    };

    this.messageLog.unshift(logEntry);
    if (this.messageLog.length > 100) {
      this.messageLog = this.messageLog.slice(0, 100);
    }

    if (!this.isEnabled) {
      logEntry.status = 'failed';
      logEntry.error = 'Auto-reply is disabled';
      return;
    }

    try {
      const reply = await this.generateAIReply(messageText, fromName);
      logEntry.reply = reply;

      await this.sendMessage(from, reply, phoneNumberId);
      logEntry.status = 'sent';
      
      console.log(`Sent reply to ${from}: ${reply.substring(0, 100)}...`);
    } catch (error: any) {
      console.error(`Failed to process message from ${from}:`, error.message);
      logEntry.status = 'failed';
      logEntry.error = error.message;
    }
  }

  private async generateAIReply(userMessage: string, userName: string): Promise<string> {
    const apiKey = process.env.GOOGLE_API_KEY;
    
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY not configured');
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are a helpful customer service assistant for Khatu Shyam Ji Mandir (खातू श्याम जी मंदिर), a famous Hindu temple dedicated to Shyam Baba (Barbarik) located in Khatu, Sikar district, Rajasthan, India.

You are responding to WhatsApp messages from devotees and visitors.

User Name: ${userName}
User Message: ${userMessage}

Guidelines:
1. Always start with "Jai Shri Shyam! 🙏" greeting
2. Be warm, helpful, and respectful
3. Provide accurate information about:
   - Temple timings (Darshan: 5:30 AM - 12:30 PM & 4:00 PM - 9:00 PM)
   - Aarti timings (Mangala Aarti: 5:30 AM, Bhog Aarti: 8:00 AM, Sandhya Aarti: 7:00 PM in summer, 6:00 PM in winter)
   - How to reach (Nearest railway station: Ringas, Airport: Jaipur)
   - Accommodation options
   - Festival information (Phalguni Mela in Feb-March is most famous)
   - Temple rules and guidelines
4. If asked about bookings, mention our website: shrikhatushyamyatra.com
5. For urgent queries, provide contact: +91 9649098116
6. Keep responses concise but helpful (max 200 words)
7. Use simple Hindi-English mix that devotees understand
8. End with blessings like "Shyam Baba ki kripa aap par bani rahe"

If the question is not related to the temple, politely redirect them to temple-related queries or provide general spiritual guidance.

Generate only the reply text, no additional formatting.`;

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

  private async sendMessage(to: string, message: string, phoneNumberId?: string): Promise<void> {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const defaultPhoneNumberId = phoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!accessToken || !defaultPhoneNumberId) {
      throw new Error('WhatsApp credentials not configured');
    }

    const url = `https://graph.facebook.com/v18.0/${defaultPhoneNumberId}/messages`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          preview_url: false,
          body: message,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`WhatsApp API error: ${JSON.stringify(error)}`);
    }

    const result = await response.json();
    console.log('Message sent successfully:', result);
  }

  async sendTestMessage(to: string, message: string): Promise<any> {
    if (!this.isConfigured()) {
      throw new Error('WhatsApp is not configured');
    }
    
    await this.sendMessage(to, message);
    return { success: true, message: 'Test message sent' };
  }

  getStats() {
    const logs = this.messageLog;
    const sent = logs.filter(l => l.status === 'sent').length;
    const failed = logs.filter(l => l.status === 'failed').length;
    const pending = logs.filter(l => l.status === 'pending').length;

    return {
      totalMessages: logs.length,
      sent,
      failed,
      pending,
      isEnabled: this.isEnabled,
      isConfigured: this.isConfigured(),
    };
  }
}

export const whatsappService = new WhatsAppService();
export type { MessageLog, WhatsAppMessage };
