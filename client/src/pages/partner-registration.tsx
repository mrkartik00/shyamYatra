import { SEO } from "@/components/SEO";
import { Building2, Bus, Car, CheckCircle, Phone, ArrowRight, Handshake, Star, Users, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SiWhatsapp } from "react-icons/si";
import { Link } from "wouter";

const businessTypes = [
  {
    id: "hotel",
    title: "Hotel / Dharamshala",
    titleHindi: "होटल / धर्मशाला",
    description: "List your hotel, lodge, or dharamshala for temple visitors",
    descriptionHindi: "अपना होटल, लॉज या धर्मशाला मंदिर यात्रियों के लिए लिस्ट करें",
    icon: Building2,
    color: "bg-blue-500",
    bgLight: "bg-blue-50 dark:bg-blue-950/30",
    borderColor: "border-blue-200 dark:border-blue-800",
    features: ["24x7 Booking Support", "Direct Customer Connect", "No Commission First Month"],
  },
  {
    id: "bus",
    title: "Bus Service",
    titleHindi: "बस सेवा",
    description: "Register your bus or tempo traveller service for pilgrims",
    descriptionHindi: "अपनी बस या टेम्पो ट्रैवलर सेवा तीर्थयात्रियों के लिए रजिस्टर करें",
    icon: Bus,
    color: "bg-orange-500",
    bgLight: "bg-orange-50 dark:bg-orange-950/30",
    borderColor: "border-orange-200 dark:border-orange-800",
    features: ["Route Management", "Seat Booking System", "Real-time Updates"],
  },
  {
    id: "car_rental",
    title: "Car Rental",
    titleHindi: "कार रेंटल",
    description: "Offer car rental services for temple visitors and tourists",
    descriptionHindi: "मंदिर आगंतुकों और पर्यटकों के लिए कार किराये की सेवाएं प्रदान करें",
    icon: Car,
    color: "bg-green-500",
    bgLight: "bg-green-50 dark:bg-green-950/30",
    borderColor: "border-green-200 dark:border-green-800",
    features: ["Flexible Pricing", "Multiple Vehicle Types", "Driver Management"],
  },
];

const benefits = [
  {
    icon: Users,
    title: "Lakhs of Devotees",
    description: "Connect with thousands of pilgrims visiting Khatu Shyam Ji Temple every month",
  },
  {
    icon: Star,
    title: "Verified Platform",
    description: "GST verified partners only - builds trust and credibility with customers",
  },
  {
    icon: TrendingUp,
    title: "Grow Your Business",
    description: "Increase your bookings with our digital platform and marketing support",
  },
];

export default function PartnerRegistration() {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Partner With Us - List Your Hotel, Bus or Car Rental Service | Khatu Shyam Ji Mandir"
        description="Register your hotel, bus service or car rental on Khatu Shyam Ji Mandir platform. Reach thousands of devotees visiting the temple. GST verified partners only."
        canonical="https://shrikhatushyamyatra.com/partner-registration"
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background py-12 md:py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Handshake className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-serif" data-testid="text-partner-page-title">
            Partner With Us
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-2">
            Apna Business Hamare Platform Par List Karein
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Join our trusted network of service providers and reach thousands of devotees visiting Khatu Shyam Ji Temple
          </p>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full mt-6"></div>
        </div>
      </section>

      {/* Business Type Selection */}
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3" data-testid="text-select-business-title">
              Apna Business Type Select Karein
            </h2>
            <p className="text-muted-foreground">
              Choose the type of business you want to register
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {businessTypes.map((type) => (
              <Link key={type.id} href={`/partner-registration/${type.id}`}>
                <Card 
                  className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 ${type.borderColor} ${type.bgLight}`}
                  data-testid={`card-business-${type.id}`}
                >
                  <CardContent className="pt-6 pb-6">
                    <div className={`w-16 h-16 ${type.color} rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-lg`}>
                      <type.icon className="w-8 h-8 text-white" />
                    </div>
                    
                    <h3 className="text-xl font-bold text-center mb-1" data-testid={`text-business-title-${type.id}`}>
                      {type.title}
                    </h3>
                    <p className="text-sm text-primary font-medium text-center mb-3">
                      {type.titleHindi}
                    </p>
                    
                    <p className="text-sm text-muted-foreground text-center mb-4">
                      {type.descriptionHindi}
                    </p>

                    <div className="space-y-2 mb-4">
                      {type.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Button className="w-full group" data-testid={`button-select-${type.id}`}>
                      Select {type.title.split('/')[0].trim()}
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-foreground mb-8" data-testid="text-benefits-title">
            Why Partner With Khatu Shyam Ji Mandir?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.map((benefit, idx) => (
              <Card key={idx} className="hover-elevate" data-testid={`card-benefit-${idx + 1}`}>
                <CardContent className="pt-6 text-center">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <benefit.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 px-4 bg-background">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-xl font-bold text-foreground mb-4">Need Help?</h2>
          <p className="text-muted-foreground mb-6">
            Contact us for any queries about partnership
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a 
              href="tel:9649098116"
              className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              data-testid="link-partner-phone"
            >
              <Phone className="w-5 h-5" />
              <span className="font-semibold">9649098116</span>
            </a>
            <a
              href="https://wa.me/919649098116?text=Hi%2C%20I%20want%20to%20register%20as%20a%20partner"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
              data-testid="link-partner-whatsapp"
            >
              <SiWhatsapp className="w-5 h-5" />
              <span className="font-semibold">WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
