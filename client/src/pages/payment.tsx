import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  QrCode, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle,
  Copy,
  Phone,
  ArrowLeft,
  Loader2,
  Upload,
  Image as ImageIcon,
  X
} from "lucide-react";
import { SEO } from "@/components/SEO";

interface PaymentPageProps {
  bookingType: "bus" | "hotel" | "car";
  bookingId: string;
  amount: number;
  bookingReference: string;
}

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [utrNumber, setUtrNumber] = useState("");
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const bookingType = searchParams.get("type") as "bus" | "hotel" | "car";
  const bookingId = searchParams.get("id") || "";
  const amount = parseInt(searchParams.get("amount") || "0");
  const bookingReference = searchParams.get("ref") || "";
  const passengerName = searchParams.get("name") || "";

  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/settings/payment'],
    queryFn: async () => {
      const res = await fetch('/api/settings/payment');
      return res.json();
    },
  });

  const UPI_ID = paymentSettings?.upiId || "ajaysamota500@oksbi";
  const UPI_QR_CODE = paymentSettings?.upiQrCode || null;
  const UPI_NAME = "Khatu Shyam Travel";

  const generateUPILink = () => {
    return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Booking: ${bookingReference}`)}`;
  };

  const copyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    toast({
      title: "UPI ID Copied",
      description: "Paste in any UPI app to pay",
    });
  };

  const submitUTRMutation = useMutation({
    mutationFn: async (data: { utrNumber: string; paymentScreenshot?: string }) => {
      let endpoint: string;
      if (bookingType === "bus") {
        endpoint = `/api/bus-bookings/${bookingId}/payment`;
      } else if (bookingType === "hotel") {
        endpoint = `/api/hotel-bookings/${bookingId}/payment`;
      } else {
        endpoint = `/api/car-bookings/${bookingId}/payment`;
      }
      const res = await apiRequest("POST", endpoint, data);
      return res.json();
    },
    onSuccess: () => {
      setPaymentSubmitted(true);
      toast({
        title: "Payment Details Submitted",
        description: "Admin will verify and confirm your booking shortly.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit payment details",
        variant: "destructive",
      });
    },
  });

  const handleScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: "Invalid File", description: "Please upload an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File Too Large", description: "Maximum file size is 5MB", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const urlResponse = await fetch('/api/payment-screenshot/request-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: `payment-screenshot-${bookingId}-${Date.now()}.${file.name.split('.').pop()}`,
          size: file.size,
          contentType: file.type,
          bookingId: bookingId,
          bookingType: bookingType,
        }),
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL, objectPath } = await urlResponse.json();

      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      setScreenshotUrl(objectPath);
      toast({ title: "Screenshot Uploaded", description: "Payment screenshot uploaded successfully" });
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmitUTR = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!utrNumber || utrNumber.length < 10) {
      toast({
        title: "Invalid UTR",
        description: "Please enter a valid 12-digit UTR number",
        variant: "destructive",
      });
      return;
    }

    submitUTRMutation.mutate({ utrNumber, paymentScreenshot: screenshotUrl || undefined });
  };

  if (!bookingId || !amount) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-6">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-bold mb-2">Invalid Payment Link</h2>
            <p className="text-muted-foreground mb-4">This payment link is invalid or expired.</p>
            <Button onClick={() => setLocation("/")}>Go to Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paymentSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-green-50 to-background">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2 text-green-800">Payment Submitted!</h2>
            <p className="text-muted-foreground mb-4">
              Your UTR: <span className="font-mono font-bold">{utrNumber}</span>
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <p className="text-amber-800 text-sm">
                Admin will verify your payment and confirm booking within 30 minutes.
                You will receive confirmation on WhatsApp/Email.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Booking Reference</p>
              <Badge variant="outline" className="text-lg px-4 py-2">{bookingReference}</Badge>
            </div>
            <Button className="mt-6 w-full" onClick={() => setLocation("/")}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background p-4">
      <SEO 
        title="Complete Payment - Khatu Shyam Ji"
        description="Complete your booking payment via UPI"
      />

      <div className="max-w-lg mx-auto">
        <Button 
          variant="ghost" 
          className="mb-4"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <Card className="mb-4">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Complete Payment</CardTitle>
            <CardDescription>
              {bookingType === "bus" ? "Bus Booking" : bookingType === "hotel" ? "Hotel Booking" : "Car Booking"} for {passengerName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <p className="text-sm text-muted-foreground">Amount to Pay</p>
              <p className="text-4xl font-bold text-primary">₹{amount.toLocaleString()}</p>
              <Badge variant="outline" className="mt-2">Ref: {bookingReference}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Pay via UPI
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-6 rounded-xl border-2 border-dashed flex flex-col items-center">
              <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                <img 
                  src={UPI_QR_CODE || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(generateUPILink())}`}
                  alt="UPI QR Code"
                  className="w-full h-full object-contain"
                  data-testid="img-upi-qr"
                />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Scan QR code with any UPI app (GPay, PhonePe, Paytm)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 border-t"></div>
              <span className="text-xs text-muted-foreground">OR</span>
              <div className="flex-1 border-t"></div>
            </div>

            <div className="space-y-2">
              <Label>UPI ID</Label>
              <div className="flex gap-2">
                <Input value={UPI_ID} readOnly className="font-mono" />
                <Button variant="outline" size="icon" onClick={copyUPI} data-testid="button-copy-upi">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Copy and pay in any UPI app</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Enter Payment Details
            </CardTitle>
            <CardDescription>
              Enter UTR number and upload payment screenshot for verification
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitUTR} className="space-y-4">
              <div>
                <Label htmlFor="utr">UTR / Transaction ID *</Label>
                <Input
                  id="utr"
                  data-testid="input-utr"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 22).toUpperCase())}
                  placeholder="Enter UTR/Transaction ID"
                  className="font-mono text-lg"
                  maxLength={22}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Find UTR in payment confirmation message or transaction history
                </p>
              </div>

              <div>
                <Label>Payment Screenshot</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleScreenshotUpload}
                  data-testid="input-screenshot-file"
                />
                
                {screenshotUrl ? (
                  <div className="mt-2 border rounded-lg p-3 bg-green-50">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white">
                        <img 
                          src={screenshotUrl} 
                          alt="Payment Screenshot" 
                          className="w-full h-full object-cover"
                          data-testid="img-screenshot-preview"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-800 flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" />
                          Screenshot Uploaded
                        </p>
                        <p className="text-xs text-green-600">Ready for verification</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setScreenshotUrl(null)}
                        data-testid="button-remove-screenshot"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="mt-2 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover-elevate transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="dropzone-screenshot"
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Uploading...</p>
                      </div>
                    ) : (
                      <>
                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                          <Upload className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium">Upload Payment Screenshot</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Take screenshot from UPI app after payment
                        </p>
                      </>
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Screenshot helps admin verify payment faster (recommended)
                </p>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={submitUTRMutation.isPending || utrNumber.length < 10}
                data-testid="button-submit-utr"
              >
                {submitUTRMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Payment Details"
                )}
              </Button>
            </form>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-800 flex items-start gap-2">
                <Phone className="h-4 w-4 shrink-0 mt-0.5" />
                Need help? Contact us on WhatsApp: +91 9876543210
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
