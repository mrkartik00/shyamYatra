import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { MapPin, Building2, Bus, Car, Loader2, Video, CheckCircle, LogIn, FileText } from "lucide-react";
import { Link } from "wouter";
import { SiGoogle } from "react-icons/si";

const partnerFormSchema = z.object({
  businessType: z.enum(["hotel", "bus", "car_rental"], { required_error: "Business type select karein" }),
  businessName: z.string().min(2, "Business name kam se kam 2 characters hona chahiye"),
  ownerName: z.string().min(2, "Owner name kam se kam 2 characters hona chahiye"),
  ownerPhone: z.string().regex(/^[6-9]\d{9}$/, "Valid 10-digit mobile number enter karein"),
  ownerEmail: z.string().email("Valid email address enter karein"),
  gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Valid 15-character GST number enter karein (e.g., 27AAPFU0939F1ZV)"),
  businessAddress: z.string().min(10, "Complete address enter karein"),
  city: z.string().min(2, "City name enter karein"),
  state: z.string().min(2, "State name enter karein"),
  pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit pincode enter karein"),
  latitude: z.string().min(1, "Location capture karein"),
  longitude: z.string().min(1, "Location capture karein"),
  videoUrl: z.string().url("Valid video URL enter karein").optional().or(z.literal("")),
});

type PartnerFormValues = z.infer<typeof partnerFormSchema>;

export function PartnerRegistrationForm() {
  const { toast } = useToast();
  const { user, loading, signInWithGoogle, signInWithOTP, verifyOTP } = useAuth();
  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isPhoneLoading, setIsPhoneLoading] = useState(false);

  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerFormSchema),
    defaultValues: {
      businessType: undefined,
      businessName: "",
      ownerName: "",
      ownerPhone: "",
      ownerEmail: "",
      gstNumber: "",
      businessAddress: "",
      city: "",
      state: "",
      pincode: "",
      latitude: "",
      longitude: "",
      videoUrl: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: PartnerFormValues) => {
      return apiRequest("POST", "/api/partner-registrations", {
        ...data,
        videoUrl: data.videoUrl || null,
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Registration Successful!",
        description: "Aapki registration submit ho gayi hai. Hum jaldi hi contact karenge.",
      });
      form.reset();
      setLocationCaptured(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Registration submit karne mein error hua. Please try again.",
        variant: "destructive",
      });
    },
  });

  const captureLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Aapka browser location support nahi karta",
        variant: "destructive",
      });
      return;
    }

    setIsCapturingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue("latitude", position.coords.latitude.toString());
        form.setValue("longitude", position.coords.longitude.toString());
        setLocationCaptured(true);
        setIsCapturingLocation(false);
        toast({
          title: "Location Captured!",
          description: `Lat: ${position.coords.latitude.toFixed(6)}, Long: ${position.coords.longitude.toFixed(6)}`,
        });
      },
      (error) => {
        setIsCapturingLocation(false);
        let message = "Location capture nahi ho paya";
        if (error.code === error.PERMISSION_DENIED) {
          message = "Please browser mein location permission allow karein";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Location information available nahi hai";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timeout ho gaya";
        }
        toast({
          title: "Location Error",
          description: message,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const onSubmit = (data: PartnerFormValues) => {
    submitMutation.mutate(data);
  };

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
      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground mt-4">Loading...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-bold flex items-center gap-2" data-testid="text-login-required-title">
            <LogIn className="w-6 h-6 text-primary" />
            Login Required
          </CardTitle>
          <CardDescription>
            Partner registration ke liye pehle login karein
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-6">
              Apna business register karne ke liye Google ya Phone se login karein
            </p>
            
            <Button 
              onClick={signInWithGoogle}
              className="w-full max-w-sm mb-4"
              data-testid="button-google-login"
            >
              <SiGoogle className="w-4 h-4 mr-2" />
              Google se Login Karein
            </Button>
            
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-card px-2 text-muted-foreground">Ya</span>
              </div>
            </div>
            
            <div className="max-w-sm mx-auto space-y-4">
              <div className="flex gap-2">
                <span className="inline-flex items-center px-3 border rounded-md bg-muted text-sm">+91</span>
                <Input
                  type="tel"
                  placeholder="Mobile Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  disabled={showOtpInput}
                  data-testid="input-phone-login"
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
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isSubmitted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">Registration Submitted!</h3>
            <p className="text-muted-foreground mb-4">
              Aapki registration successfully submit ho gayi hai. Hamari team 2-3 working days mein review karegi.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Approval ke baad aapki property portal par list ho jayegi.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/my-registrations">
                <Button data-testid="button-view-registrations">
                  <FileText className="w-4 h-4 mr-2" />
                  Meri Registrations Dekhein
                </Button>
              </Link>
              <Button onClick={() => setIsSubmitted(false)} variant="outline" data-testid="button-register-another">
                Ek Aur Registration Karein
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2" data-testid="text-partner-form-title">
          <Building2 className="w-6 h-6 text-primary" />
          Partner Registration
        </CardTitle>
        <CardDescription>
          Apna hotel, bus service ya car rental Khatu Shyam Ji Mandir portal par list karein
          <span className="block text-sm mt-1">
            Logged in as: <span className="font-medium">{user.email || user.phone}</span>
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="businessType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Type *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="hotel" id="hotel" data-testid="radio-hotel" />
                        <label htmlFor="hotel" className="flex items-center gap-2 cursor-pointer">
                          <Building2 className="w-4 h-4" />
                          Hotel / Dharamshala
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="bus" id="bus" data-testid="radio-bus" />
                        <label htmlFor="bus" className="flex items-center gap-2 cursor-pointer">
                          <Bus className="w-4 h-4" />
                          Bus Service
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="car_rental" id="car_rental" data-testid="radio-car-rental" />
                        <label htmlFor="car_rental" className="flex items-center gap-2 cursor-pointer">
                          <Car className="w-4 h-4" />
                          Car Rental
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Shyam Palace Hotel" {...field} data-testid="input-business-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gstNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GST Number *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 27AAPFU0939F1ZV" {...field} className="uppercase" data-testid="input-gst-number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="ownerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Owner Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Full name" {...field} data-testid="input-owner-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ownerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile Number *</FormLabel>
                    <FormControl>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-muted-foreground text-sm">
                          +91
                        </span>
                        <Input
                          placeholder="9876543210"
                          {...field}
                          className="rounded-l-none"
                          maxLength={10}
                          data-testid="input-owner-phone"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="ownerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address *</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="email@example.com" {...field} data-testid="input-owner-email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="businessAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Address *</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Complete address with landmark" {...field} data-testid="input-business-address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Khatu" {...field} data-testid="input-city" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Rajasthan" {...field} data-testid="input-state" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pincode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pincode *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 332602" {...field} maxLength={6} data-testid="input-pincode" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-2">
              <FormLabel>Current Location (GPS) *</FormLabel>
              <div className="flex gap-4 items-center">
                <Button
                  type="button"
                  variant={locationCaptured ? "secondary" : "outline"}
                  onClick={captureLocation}
                  disabled={isCapturingLocation}
                  className="flex items-center gap-2"
                  data-testid="button-capture-location"
                >
                  {isCapturingLocation ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Capturing...
                    </>
                  ) : locationCaptured ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Location Captured
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4" />
                      Capture Location
                    </>
                  )}
                </Button>
                {locationCaptured && (
                  <span className="text-sm text-muted-foreground" data-testid="text-location-coords">
                    Lat: {form.getValues("latitude")?.slice(0, 10)}, Long: {form.getValues("longitude")?.slice(0, 10)}
                  </span>
                )}
              </div>
              <FormDescription>
                Apni current location par rehkar GPS location capture karein for verification
              </FormDescription>
              {form.formState.errors.latitude && (
                <p className="text-sm text-destructive">{form.formState.errors.latitude.message}</p>
              )}
            </div>

            <FormField
              control={form.control}
              name="videoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    Verification Video URL (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="YouTube ya Google Drive video link paste karein" 
                      {...field} 
                      data-testid="input-video-url"
                    />
                  </FormControl>
                  <FormDescription>
                    Apni property ka video record karke YouTube ya Google Drive par upload karein aur link paste karein
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={submitMutation.isPending}
              data-testid="button-submit-registration"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Registration"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
