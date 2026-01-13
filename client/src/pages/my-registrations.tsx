import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Building2, Bus, Plus, Clock, CheckCircle, XCircle, ArrowLeft, LogIn } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface PartnerRegistration {
  id: string;
  userId: string;
  businessType: string;
  businessName: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string | null;
  gstNumber: string;
  businessAddress: string;
  city: string;
  state: string;
  pincode: string;
  latitude: string | null;
  longitude: string | null;
  videoUrl: string | null;
  status: string;
  adminNotes: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

function StatusBadge({ status, testId }: { status: string; testId?: string }) {
  switch (status) {
    case "approved":
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200" data-testid={testId}>
          <CheckCircle className="w-3 h-3 mr-1" />
          Approved
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="destructive" data-testid={testId}>
          <XCircle className="w-3 h-3 mr-1" />
          Rejected
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" data-testid={testId}>
          <Clock className="w-3 h-3 mr-1" />
          Pending Review
        </Badge>
      );
  }
}

export default function MyRegistrations() {
  const { user, loading, signInWithGoogle, signInWithOTP, verifyOTP } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isPhoneLoading, setIsPhoneLoading] = useState(false);

  const { data: registrations, isLoading } = useQuery<PartnerRegistration[]>({
    queryKey: ["/api/partner-registrations/my"],
    enabled: !!user,
  });

  const handleSendOTP = async () => {
    if (!phoneNumber.match(/^[6-9]\d{9}$/)) {
      toast({
        title: "Error",
        description: "Valid 10-digit mobile number enter karein",
        variant: "destructive",
      });
      return;
    }
    
    setIsPhoneLoading(true);
    try {
      const { error } = await signInWithOTP(`+91${phoneNumber}`);
      if (error) throw error;
      setShowOtpInput(true);
      toast({
        title: "OTP Sent",
        description: "Aapke phone par OTP bheja gaya hai",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "OTP bhejne mein error hua",
        variant: "destructive",
      });
    } finally {
      setIsPhoneLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast({
        title: "Error",
        description: "6-digit OTP enter karein",
        variant: "destructive",
      });
      return;
    }
    
    setIsPhoneLoading(true);
    try {
      const { error } = await verifyOTP(`+91${phoneNumber}`, otp);
      if (error) throw error;
      setOtp("");
      setShowOtpInput(false);
      toast({
        title: "Success",
        description: "Login successful!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "OTP verify nahi ho paya",
        variant: "destructive",
      });
    } finally {
      setIsPhoneLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Helmet>
          <title>Login Required - Khatu Shyam Ji Mandir</title>
        </Helmet>
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2" data-testid="text-login-title">
              <LogIn className="w-5 h-5 text-primary" />
              Login Required
            </CardTitle>
            <CardDescription>
              Apni registrations dekhne ke liye login karein
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={signInWithGoogle}
              className="w-full"
              data-testid="button-google-login"
            >
              <SiGoogle className="w-4 h-4 mr-2" />
              Google se Login Karein
            </Button>
            
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-card px-2 text-muted-foreground">Ya</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex gap-2">
                <span className="inline-flex items-center px-3 border rounded-md bg-muted text-sm">+91</span>
                <Input
                  type="tel"
                  placeholder="Mobile Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  disabled={showOtpInput}
                  data-testid="input-phone"
                />
              </div>
              
              {!showOtpInput ? (
                <Button 
                  onClick={handleSendOTP}
                  variant="outline"
                  className="w-full"
                  disabled={isPhoneLoading || phoneNumber.length !== 10}
                  data-testid="button-send-otp"
                >
                  {isPhoneLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  OTP Bhejein
                </Button>
              ) : (
                <>
                  <Input
                    type="text"
                    placeholder="6-digit OTP enter karein"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    data-testid="input-otp"
                  />
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        setShowOtpInput(false);
                        setOtp("");
                      }}
                      variant="outline"
                      className="flex-1"
                      data-testid="button-change-number"
                    >
                      Number Badlein
                    </Button>
                    <Button 
                      onClick={handleVerifyOTP}
                      className="flex-1"
                      disabled={isPhoneLoading || otp.length !== 6}
                      data-testid="button-verify-otp"
                    >
                      {isPhoneLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Verify OTP
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Helmet>
        <title>My Registrations - Khatu Shyam Ji Mandir</title>
        <meta name="description" content="View your partner registration submissions and their approval status" />
      </Helmet>

      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate("/")}
              data-testid="button-back-home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-page-title">Meri Registrations</h1>
              <p className="text-muted-foreground text-sm">
                Logged in as: {user.email || user.phone}
              </p>
            </div>
          </div>
          <Link href="/partner-registration">
            <Button data-testid="button-new-registration">
              <Plus className="w-4 h-4 mr-2" />
              Nayi Registration
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !registrations || registrations.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Koi Registration Nahi Hai</h3>
                <p className="text-muted-foreground mb-6">
                  Aapne abhi tak koi business registration nahi ki hai.
                </p>
                <Link href="/partner-registration">
                  <Button data-testid="button-start-registration">
                    <Plus className="w-4 h-4 mr-2" />
                    Abhi Register Karein
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card className="bg-muted/50">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Approval Process</p>
                    <p className="text-sm text-muted-foreground">
                      Registration submit hone ke baad hamari team 2-3 working days mein review karegi. 
                      Approval ke baad aapki property portal par list ho jayegi.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {registrations.map((reg) => (
              <Card key={reg.id} data-testid={`card-registration-${reg.id}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-primary/10">
                        {reg.businessType === "hotel" ? (
                          <Building2 className="w-6 h-6 text-primary" />
                        ) : (
                          <Bus className="w-6 h-6 text-primary" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg" data-testid={`text-business-name-${reg.id}`}>
                          {reg.businessName}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {reg.businessType === "hotel" ? "Hotel / Dharamshala" : "Bus Service"}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {reg.city} | GST: {reg.gstNumber}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2" data-testid={`text-submitted-date-${reg.id}`}>
                          Submitted: {new Date(reg.submittedAt).toLocaleDateString('hi-IN', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={reg.status} testId={`badge-status-${reg.id}`} />
                  </div>
                  
                  {reg.adminNotes && (
                    <div className="mt-4 p-3 bg-muted rounded-lg" data-testid={`div-admin-notes-${reg.id}`}>
                      <p className="text-sm font-medium">Admin Notes:</p>
                      <p className="text-sm text-muted-foreground" data-testid={`text-admin-notes-${reg.id}`}>{reg.adminNotes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            <div className="text-center pt-4">
              <p className="text-sm text-muted-foreground">
                Questions? Contact us at <span className="font-medium">support@shrikhatushyamyatra.com</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
