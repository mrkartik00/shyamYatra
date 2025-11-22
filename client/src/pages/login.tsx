import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Phone, Mail, ArrowLeft } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { SEO } from "@/components/SEO";

export default function Login() {
  const [, setLocation] = useLocation();
  const { signInWithGoogle, signInWithOTP, verifyOTP } = useAuth();
  const { toast } = useToast();
  
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
      setLoading(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate 10-digit phone number
    const digits = phoneDigits.replace(/\D/g, '');
    if (digits.length !== 10) {
      toast({
        title: "Invalid Phone",
        description: "Please enter a valid 10-digit phone number",
        variant: "destructive"
      });
      return;
    }

    const normalizedPhone = `+91${digits}`;
    setPhoneNumber(normalizedPhone);

    try {
      setLoading(true);
      const { error } = await signInWithOTP(normalizedPhone);
      
      if (error) throw error;
      
      setOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "Check your phone for the 6-digit code"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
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
      const { error } = await verifyOTP(phoneNumber, otp);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Login successful!"
      });
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Invalid OTP",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEO 
        title="Login - Devotee Account Access"
        description="Sign in to your Khatu Shyam Ji Mandir account to book bus and hotel, view darshan information, and manage your spiritual journey bookings."
        keywords="Khatu Shyam Ji login, devotee login, temple booking account, Shyam Baba login"
      />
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
            <CardTitle className="text-2xl font-serif">Welcome Back</CardTitle>
            <CardDescription>Sign in to continue to Khatu Shyam Ji Mandir</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="phone" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="phone" data-testid="tab-phone">
                  <Phone className="w-4 h-4 mr-2" />
                  Phone
                </TabsTrigger>
                <TabsTrigger value="google" data-testid="tab-google">
                  <Mail className="w-4 h-4 mr-2" />
                  Google
                </TabsTrigger>
              </TabsList>

              <TabsContent value="phone" className="space-y-4 mt-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOTP} className="space-y-4">
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="flex gap-2">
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
                      disabled={loading}
                      data-testid="button-send-otp"
                    >
                      {loading ? "Sending..." : "Send OTP"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <div>
                      <Label htmlFor="otp">6-Digit OTP</Label>
                      <Input
                        id="otp"
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        required
                        data-testid="input-otp"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Enter the OTP sent to {phoneNumber}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setOtpSent(false);
                          setOtp("");
                          setPhoneDigits("");
                          setPhoneNumber("");
                        }}
                        data-testid="button-change-number"
                      >
                        Change Number
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1"
                        disabled={loading}
                        data-testid="button-verify-otp"
                      >
                        {loading ? "Verifying..." : "Verify OTP"}
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleSendOTP}
                      disabled={loading}
                      className="w-full mt-2"
                      data-testid="button-resend-otp"
                    >
                      Resend OTP
                    </Button>
                  </form>
                )}
              </TabsContent>

              <TabsContent value="google" className="space-y-4 mt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  data-testid="button-google-signin"
                >
                  <SiGoogle className="mr-2 h-4 w-4" />
                  Sign in with Google
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Quick and secure authentication with your Google account
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
