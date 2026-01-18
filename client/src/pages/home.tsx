import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bus, 
  Hotel, 
  Clock, 
  Star, 
  Calendar, 
  Phone,
  MapPin,
  ArrowRight,
  Sparkles,
  Users,
  Building2
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { SiWhatsapp } from "react-icons/si";
import heroImage from "@assets/generated_images/Temple_hero_entrance_sunset_af364189.png";

export default function Home() {
  const { data: festivals = [] } = useQuery({
    queryKey: ['/api/festivals']
  });

  const { data: buses = [] } = useQuery({
    queryKey: ['/api/buses']
  });

  const { data: hotels = [] } = useQuery({
    queryKey: ['/api/hotels']
  });

  const upcomingFestival = festivals.find((f: any) => f.isUpcoming);

  return (
    <div className="p-6 space-y-6">
      <SEO 
        title="Khatu Shyam Ji Mandir - Dashboard"
        description="Complete spiritual travel platform for Khatu Shyam Ji Temple devotees."
      />

      <div 
        className="relative rounded-lg overflow-hidden h-48 md:h-56"
        style={{ backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>
        <div className="relative z-10 h-full flex flex-col justify-center px-6 md:px-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2" data-testid="text-hero-title">
            Jai Shri Shyam
          </h1>
          <p className="text-white/80 text-sm md:text-base mb-4 max-w-md">
            Plan your sacred journey to Khatu Shyam Ji Mandir with complete travel arrangements
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" asChild data-testid="button-book-bus">
              <Link href="/buses">
                <Bus className="h-4 w-4 mr-2" />
                Book Bus
              </Link>
            </Button>
            <Button size="sm" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white" asChild data-testid="button-book-hotel">
              <Link href="/hotels">
                <Hotel className="h-4 w-4 mr-2" />
                Book Hotel
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate" data-testid="card-stat-buses">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available Buses</p>
                <p className="text-2xl font-bold">{buses.length}</p>
              </div>
              <div className="p-3 rounded-md bg-primary/10">
                <Bus className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-stat-hotels">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Hotels Near Temple</p>
                <p className="text-2xl font-bold">{hotels.length}</p>
              </div>
              <div className="p-3 rounded-md bg-blue-500/10">
                <Hotel className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-stat-darshan">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Morning Darshan</p>
                <p className="text-lg font-bold">5:30 AM - 12:00 PM</p>
              </div>
              <div className="p-3 rounded-md bg-amber-500/10">
                <Clock className="h-6 w-6 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-stat-evening">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Evening Darshan</p>
                <p className="text-lg font-bold">4:00 PM - 9:00 PM</p>
              </div>
              <div className="p-3 rounded-md bg-indigo-500/10">
                <Clock className="h-6 w-6 text-indigo-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card data-testid="card-quick-actions">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
              <CardDescription>Book your travel and stay</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link href="/buses">
                  <div className="flex items-center gap-4 p-4 rounded-md border hover-elevate cursor-pointer" data-testid="action-bus-booking">
                    <div className="p-3 rounded-md bg-primary/10">
                      <Bus className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Bus Booking</h3>
                      <p className="text-sm text-muted-foreground">Delhi, Jaipur & more</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>

                <Link href="/hotels">
                  <div className="flex items-center gap-4 p-4 rounded-md border hover-elevate cursor-pointer" data-testid="action-hotel-booking">
                    <div className="p-3 rounded-md bg-blue-500/10">
                      <Hotel className="h-5 w-5 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Hotel Booking</h3>
                      <p className="text-sm text-muted-foreground">Near temple stay</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>

                <Link href="/darshan">
                  <div className="flex items-center gap-4 p-4 rounded-md border hover-elevate cursor-pointer" data-testid="action-darshan">
                    <div className="p-3 rounded-md bg-amber-500/10">
                      <Clock className="h-5 w-5 text-amber-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Darshan Timings</h3>
                      <p className="text-sm text-muted-foreground">Daily schedule</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>

                <Link href="/aarti">
                  <div className="flex items-center gap-4 p-4 rounded-md border hover-elevate cursor-pointer" data-testid="action-aarti">
                    <div className="p-3 rounded-md bg-purple-500/10">
                      <Star className="h-5 w-5 text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Aarti Schedule</h3>
                      <p className="text-sm text-muted-foreground">5 daily aartis</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-temple-info">
            <CardHeader>
              <CardTitle className="text-lg">Temple Information</CardTitle>
              <CardDescription>About Khatu Shyam Ji Mandir</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Khatu Shyam Ji Temple is one of the most sacred pilgrimage sites dedicated to Barbarika, 
                the grandson of Bhima from the Mahabharata. Located in Khatu village of Sikar district in Rajasthan, 
                the temple attracts millions of devotees every year.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>Khatu, Sikar, Rajasthan</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Millions of visitors annually</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {upcomingFestival && (
            <Card className="border-primary/20 bg-primary/5" data-testid="card-upcoming-festival">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <CardTitle className="text-base">Upcoming Festival</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold text-lg mb-1">{upcomingFestival.name}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                  <Calendar className="h-3 w-3" />
                  {upcomingFestival.date}
                </p>
                <p className="text-sm text-muted-foreground">{upcomingFestival.description}</p>
                <Button size="sm" variant="outline" className="mt-4 w-full" asChild>
                  <Link href="/festivals">
                    View All Festivals
                    <ArrowRight className="h-3 w-3 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <Card data-testid="card-contact">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact & Support</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <a 
                href="tel:9649098116" 
                className="flex items-center gap-3 p-3 rounded-md bg-primary/10 hover-elevate"
                data-testid="link-call"
              >
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Call for bookings</p>
                  <p className="font-semibold">9649098116</p>
                </div>
              </a>
              <a 
                href="https://wa.me/919649098116"
                target="_blank"
                rel="noopener noreferrer" 
                className="flex items-center gap-3 p-3 rounded-md bg-green-500/10 hover-elevate"
                data-testid="link-whatsapp"
              >
                <SiWhatsapp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Chat on WhatsApp</p>
                  <p className="font-semibold">+91 9649098116</p>
                </div>
              </a>
            </CardContent>
          </Card>

          <Card data-testid="card-become-partner">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Become a Partner</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Register your hotel or bus service with us to reach more pilgrims.
              </p>
              <Button size="sm" className="w-full" asChild>
                <Link href="/partner-registration">
                  <Building2 className="h-4 w-4 mr-2" />
                  Register Now
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
