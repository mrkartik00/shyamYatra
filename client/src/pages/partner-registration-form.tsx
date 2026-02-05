import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { MapPin, Building2, Bus, Car, Loader2, Video, CheckCircle, FileText, ArrowLeft } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { SiGoogle } from "react-icons/si";

const businessTypeConfig = {
  hotel: {
    title: "Hotel / Dharamshala Registration",
    titleHindi: "होटल / धर्मशाला रजिस्ट्रेशन",
    icon: Building2,
    color: "text-blue-500",
    bgColor: "bg-blue-500",
    placeholder: "e.g., Shyam Palace Hotel",
  },
  bus: {
    title: "Bus Service Registration",
    titleHindi: "बस सेवा रजिस्ट्रेशन",
    icon: Bus,
    color: "text-orange-500",
    bgColor: "bg-orange-500",
    placeholder: "e.g., Shyam Travels",
  },
  car_rental: {
    title: "Car Rental Registration",
    titleHindi: "कार रेंटल रजिस्ट्रेशन",
    icon: Car,
    color: "text-green-500",
    bgColor: "bg-green-500",
    placeholder: "e.g., Khatu Car Rentals",
  },
};

const partnerFormSchema = z.object({
  businessName: z.string().min(2, "Business name kam se kam 2 characters hona chahiye"),
  ownerName: z.string().min(2, "Owner name kam se kam 2 characters hona chahiye"),
  ownerPhone: z.string().regex(/^[6-9]\d{9}$/, "Valid 10-digit mobile number enter karein"),
  ownerEmail: z.string().email("Valid email address enter karein").optional().or(z.literal("")),
  gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Valid 15-character GST number enter karein (e.g., 27AAPFU0939F1ZV)").optional().or(z.literal("")),
  businessAddress: z.string().min(10, "Complete address enter karein"),
  city: z.string().min(2, "City name enter karein"),
  state: z.string().min(2, "State name enter karein"),
  pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit pincode enter karein"),
  latitude: z.string().min(1, "Location capture karein"),
  longitude: z.string().min(1, "Location capture karein"),
  videoUrl: z.string().url("Valid video URL enter karein").optional().or(z.literal("")),
});

type PartnerFormValues = z.infer<typeof partnerFormSchema>;

export default function PartnerRegistrationForm() {
  const { type } = useParams<{ type: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, loading, signInWithGoogle } = useAuth();
  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const businessType = type as keyof typeof businessTypeConfig;
  const config = businessTypeConfig[businessType];

  if (!config) {
    navigate("/partner-registration");
    return null;
  }

  const IconComponent = config.icon;

  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerFormSchema),
    defaultValues: {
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
        businessType: businessType,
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <SEO 
          title={`${config.title} | Khatu Shyam Ji Mandir`}
          description={`Register your ${businessType.replace('_', ' ')} on Khatu Shyam Ji Mandir platform`}
        />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground mt-4">Loading...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <SEO 
          title={`${config.title} | Khatu Shyam Ji Mandir`}
          description={`Register your ${businessType.replace('_', ' ')} on Khatu Shyam Ji Mandir platform`}
        />
        <div className="max-w-2xl mx-auto">
          <Link href="/partner-registration">
            <Button variant="ghost" className="mb-4" data-testid="button-back-to-selection">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Selection
            </Button>
          </Link>
          
          <Card>
            <CardHeader>
              <div className={`w-16 h-16 ${config.bgColor} rounded-2xl flex items-center justify-center mb-4`}>
                <IconComponent className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold" data-testid="text-login-required-title">
                Login Required
              </CardTitle>
              <CardDescription>
                {config.title} ke liye pehle login karein
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-muted-foreground mb-6">
                  Apna business register karne ke liye Google se login karein
                </p>
                
                <Button 
                  onClick={signInWithGoogle}
                  className="w-full max-w-sm"
                  data-testid="button-google-login"
                >
                  <SiGoogle className="w-4 h-4 mr-2" />
                  Google se Login Karein
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <SEO 
          title="Registration Submitted | Khatu Shyam Ji Mandir"
          description="Your partner registration has been submitted successfully"
        />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Registration Submitted!</h3>
              <p className="text-muted-foreground mb-4">
                Aapki {config.title.toLowerCase()} successfully submit ho gayi hai. Hamari team 2-3 working days mein review karegi.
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
                <Link href="/partner-registration">
                  <Button variant="outline" data-testid="button-register-another">
                    Ek Aur Registration Karein
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <SEO 
        title={`${config.title} | Khatu Shyam Ji Mandir`}
        description={`Register your ${businessType.replace('_', ' ')} on Khatu Shyam Ji Mandir platform`}
      />
      
      <div className="max-w-2xl mx-auto">
        <Link href="/partner-registration">
          <Button variant="ghost" className="mb-4" data-testid="button-back-to-selection">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Selection
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 ${config.bgColor} rounded-2xl flex items-center justify-center shadow-lg`}>
                <IconComponent className="w-7 h-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold" data-testid="text-partner-form-title">
                  {config.title}
                </CardTitle>
                <CardDescription className="text-primary font-medium">
                  {config.titleHindi}
                </CardDescription>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Logged in as: <span className="font-medium">{user.email}</span>
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name *</FormLabel>
                        <FormControl>
                          <Input placeholder={config.placeholder} {...field} data-testid="input-business-name" />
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
                        <FormLabel>GST Number (Optional)</FormLabel>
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
                      <FormLabel>Email Address (Optional)</FormLabel>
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
                  <div className="flex gap-4 items-center flex-wrap">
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
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Submit Registration
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
