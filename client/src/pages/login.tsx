import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Phone, ArrowLeft, Shield } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function Login() {
  const [, setLocation] = useLocation();
  const { sendOTP, verifyOTP, user } = useAuth();
  const { toast } = useToast();
  
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const digits = phoneDigits.replace(/\D/g, '');
    if (digits.length !== 10) {
      toast({
        title: "Invalid Phone",
        description: "Please enter a valid 10-digit phone number",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      await sendOTP(digits);
      setOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "Check your phone for the 6-digit code"
      });
    } catch (error: any) {
      console.error('OTP send error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter a 6-digit code",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      await verifyOTP(otp);
      toast({
        title: "Success",
        description: "Login successful!"
      });
      setLocation("/");
    } catch (error: any) {
      console.error('OTP verify error:', error);
      toast({
        title: "Error",
        description: error.message || "Invalid OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    const digits = phoneDigits.replace(/\D/g, '');
    try {
      setLoading(true);
      await sendOTP(digits);
      toast({
        title: "OTP Sent",
        description: "A new OTP has been sent to your phone"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to resend OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEO 
        title="Login - Khatu Shyam Ji Mandir"
        description="Sign in to your Khatu Shyam Ji Mandir account to book bus and hotel, view darshan information."
        keywords="Khatu Shyam Ji login, devotee login, temple booking account"
      />
      
      {/* reCAPTCHA container - invisible */}
      <div id="recaptcha-container"></div>
      
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            data-testid="button-back-home"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-serif">Welcome</CardTitle>
            <CardDescription>Sign in with your phone number</CardDescription>
          </CardHeader>
          <CardContent>
            {!otpSent ? (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex gap-2 mt-1">
                    <div className="flex items-center px-3 py-2 border border-input rounded-md bg-muted">
                      <span className="text-sm font-medium">+91</span>
                    </div>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="9876543210"
                      value={phoneDigits}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhoneDigits(digits);
                      }}
                      maxLength={10}
                      required
                      data-testid="input-phone"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter your 10-digit mobile number
                  </p>
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading || phoneDigits.length !== 10}
                  data-testid="button-send-otp"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {loading ? "Sending OTP..." : "Send OTP"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground">
                    OTP sent to <span className="font-medium text-foreground">+91 {phoneDigits}</span>
                  </p>
                </div>
                <div>
                  <Label htmlFor="otp">Enter 6-Digit OTP</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    data-testid="input-otp"
                    className="text-center text-2xl tracking-widest mt-1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    data-testid="button-change-number"
                  >
                    Change
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={loading || otp.length !== 6}
                    data-testid="button-verify-otp"
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResendOTP}
                  disabled={loading}
                  className="w-full"
                  data-testid="button-resend-otp"
                >
                  Resend OTP
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
