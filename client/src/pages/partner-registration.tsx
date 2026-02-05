import { SEO } from "@/components/SEO";
import { PartnerRegistrationForm } from "@/components/PartnerRegistrationForm";
import { Handshake, Building2, Bus, Car, CheckCircle, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SiWhatsapp } from "react-icons/si";

export default function PartnerRegistration() {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Partner With Us - List Your Hotel, Bus or Car Rental Service | Khatu Shyam Ji Mandir"
        description="Register your hotel, bus service or car rental on Khatu Shyam Ji Mandir platform. Reach thousands of devotees visiting the temple. GST verified partners only."
        canonical="https://shrikhatushyamyatra.com/partner-registration"
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Handshake className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-serif" data-testid="text-partner-page-title">
            Partner With Us
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-2">
            Apna Hotel, Bus Service ya Car Rental hamare platform par list karein
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Join our trusted network of service providers and reach thousands of devotees visiting Khatu Shyam Ji Temple
          </p>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full mt-6"></div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 px-4 bg-card">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-card-foreground mb-8" data-testid="text-benefits-title">
            Why Partner With Khatu Shyam Ji Mandir?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate" data-testid="card-benefit-1">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Verified Platform</h3>
                <p className="text-sm text-muted-foreground">
                  GST verified partners only - builds trust with devotees
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-benefit-2">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-6 h-6 text-accent-foreground" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Wide Reach</h3>
                <p className="text-sm text-muted-foreground">
                  Connect with lakhs of devotees visiting the temple every year
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-benefit-3">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bus className="w-6 h-6 text-destructive" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Easy Management</h3>
                <p className="text-sm text-muted-foreground">
                  Simple dashboard to manage your listings and bookings
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-benefit-4">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Car className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Car Rentals Welcome</h3>
                <p className="text-sm text-muted-foreground">
                  Register your car rental business and serve temple visitors
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Registration Form Section */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4" data-testid="text-form-section-title">
              Register Your Business
            </h2>
            <p className="text-muted-foreground">
              Fill in the details below to apply as a partner
            </p>
          </div>
          
          <PartnerRegistrationForm />
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 px-4 bg-muted/30">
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
