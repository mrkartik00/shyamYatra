import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bus, 
  Hotel, 
  Car,
  Clock, 
  Star, 
  Calendar, 
  Phone,
  MapPin,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Zap,
  Shield,
  HeartHandshake,
  Image
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { SiWhatsapp } from "react-icons/si";

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: festivals = [] } = useQuery<any[]>({
    queryKey: ['/api/festivals']
  });

  const { data: buses = [] } = useQuery<any[]>({
    queryKey: ['/api/buses']
  });

  const { data: hotels = [] } = useQuery<any[]>({
    queryKey: ['/api/hotels']
  });

  const { data: cars = [] } = useQuery<any[]>({
    queryKey: ['/api/cars']
  });

  const { data: dailyPhotos = [] } = useQuery<any[]>({
    queryKey: ['/api/daily-photos']
  });

  const { data: templeInfo = [] } = useQuery<any[]>({
    queryKey: ['/api/temple-info']
  });

  const upcomingFestival = festivals.find((f) => f.isUpcoming);

  useEffect(() => {
    if (dailyPhotos.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % dailyPhotos.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [dailyPhotos.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % dailyPhotos.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + dailyPhotos.length) % dailyPhotos.length);
  };

  return (
    <div className="min-h-screen">
      <SEO 
        title="Shyam Yatra - Home"
        description="Plan your Shyam Yatra to Khatu Shyam Ji Mandir. Book buses, hotels & cars for your pilgrimage. Darshan timings, aarti schedule, festivals & online booking. श्याम यात्रा - खातू श्याम जी मंदिर"
        keywords="Shyam Yatra home, Khatu Shyam booking, खातू श्याम यात्रा, Shyam Baba darshan online, Khatu Shyam trip planner"
        canonical="https://shrikhatushyamyatra.com"
      />

      {/* Daily Darshan Photos - Top Slider */}
      <div className="relative" data-testid="section-daily-darshan">
        {dailyPhotos.length > 0 ? (
          <div className="relative h-[320px] md:h-[420px] overflow-hidden bg-gradient-to-b from-amber-100 via-orange-50 to-amber-100">
            {dailyPhotos.map((photo: any, index: number) => (
              <div
                key={photo.id}
                className={`absolute inset-0 transition-opacity duration-700 flex items-center justify-center ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.caption || "Shyam Baba Daily Darshan"}
                  className="max-w-full max-h-full object-contain drop-shadow-2xl"
                  onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/800x400?text=Shyam+Baba+Darshan')}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>
            ))}
            
            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
              <Badge className="mb-2 bg-primary/90 text-white">
                <Sparkles className="h-3 w-3 mr-1" />
                {currentSlide === 0 ? "Latest Darshan" : "Daily Darshan"}
              </Badge>
              <p className="text-white text-lg md:text-2xl font-bold drop-shadow-lg">
                {dailyPhotos[currentSlide]?.caption || "Shyam Baba Ki Jai"}
              </p>
              <p className="text-white/80 text-sm mt-1">
                {dailyPhotos[currentSlide]?.uploadedAt 
                  ? new Date(dailyPhotos[currentSlide].uploadedAt).toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                  : new Date().toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            
            {/* Navigation Arrows */}
            {dailyPhotos.length > 1 && (
              <>
                <button
                  onClick={prevSlide}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                  data-testid="button-prev-slide"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextSlide}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                  data-testid="button-next-slide"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            
            {/* Dot Indicators */}
            {dailyPhotos.length > 1 && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2">
                {dailyPhotos.map((_: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      index === currentSlide 
                        ? 'bg-white w-6' 
                        : 'bg-white/50 hover:bg-white/70'
                    }`}
                    data-testid={`button-dot-${index}`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Placeholder when no photos uploaded */
          <div className="relative h-[200px] md:h-[280px] overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-background flex items-center justify-center">
            <div className="text-center p-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                <Image className="h-8 w-8 text-primary" />
              </div>
              <Badge className="mb-2 bg-primary/90 text-white">
                <Sparkles className="h-3 w-3 mr-1" />
                Daily Darshan
              </Badge>
              <p className="text-foreground/80 text-sm mt-2">
                Shyam Baba ki daily darshan photos yahan dikhenge
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                {new Date().toLocaleDateString('hi-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Action Buttons - Below Photo/Hero */}
      <div className="px-4 py-4 bg-background border-b">
        <div className="flex flex-wrap gap-3 justify-center">
          <Button size="lg" asChild data-testid="button-book-now">
            <Link href="/booking">
              Start Booking
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild data-testid="button-explore">
            <Link href="/darshan">
              View Timings
            </Link>
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="hover-elevate border-0 shadow-md" data-testid="card-stat-buses">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Bus className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{buses.length}+</p>
                  <p className="text-sm text-muted-foreground">Bus Routes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate border-0 shadow-md" data-testid="card-stat-hotels">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                  <Hotel className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{hotels.length}+</p>
                  <p className="text-sm text-muted-foreground">Hotels Available</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate border-0 shadow-md" data-testid="card-stat-darshan">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10">
                  <Clock className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">5:30 AM</p>
                  <p className="text-sm text-muted-foreground">Morning Darshan</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate border-0 shadow-md" data-testid="card-stat-aarti">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10">
                  <Star className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">5</p>
                  <p className="text-sm text-muted-foreground">Daily Aartis</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg" data-testid="card-quick-book">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Quick Booking
                </CardTitle>
                <CardDescription>Book your travel and stay in minutes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Link href="/buses">
                    <Card className="hover-elevate cursor-pointer group" data-testid="action-bus-booking">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70">
                          <Bus className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Bus Tickets</h3>
                          <p className="text-sm text-muted-foreground">Delhi, Jaipur & more cities</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/hotels">
                    <Card className="hover-elevate cursor-pointer group" data-testid="action-hotel-booking">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-500/70">
                          <Hotel className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Hotel Rooms</h3>
                          <p className="text-sm text-muted-foreground">Stay near the temple</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/cars">
                    <Card className="hover-elevate cursor-pointer group" data-testid="action-car-booking">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-green-500/70">
                          <Car className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Car Rental</h3>
                          <p className="text-sm text-muted-foreground">Comfortable temple travel</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-green-500 transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/darshan">
                    <Card className="hover-elevate cursor-pointer group" data-testid="action-darshan">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-500/70">
                          <Clock className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Darshan Timings</h3>
                          <p className="text-sm text-muted-foreground">Daily temple schedule</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-amber-500 transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/aarti">
                    <Card className="hover-elevate cursor-pointer group" data-testid="action-aarti">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-purple-500/70">
                          <Star className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Aarti Schedule</h3>
                          <p className="text-sm text-muted-foreground">All 5 daily aartis</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-purple-500 transition-colors" />
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {upcomingFestival && (
              <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/5 to-primary/10" data-testid="card-upcoming-festival">
                <CardHeader className="pb-3">
                  <Badge className="w-fit mb-2">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Upcoming
                  </Badge>
                  <CardTitle className="text-lg">{upcomingFestival.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-3">
                    <Calendar className="h-4 w-4" />
                    {upcomingFestival.date}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{upcomingFestival.description}</p>
                  <Button size="sm" variant="outline" className="mt-4 w-full" asChild>
                    <Link href="/festivals">
                      View All Festivals
                      <ArrowRight className="h-3 w-3 ml-2" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className="border-0 shadow-lg" data-testid="card-contact">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Need Help?</CardTitle>
                <CardDescription>Contact us for bookings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <a 
                  href="tel:9649098116" 
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted hover-elevate"
                  data-testid="link-call"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">9649098116</p>
                    <p className="text-xs text-muted-foreground">Call for bookings</p>
                  </div>
                </a>
                <a 
                  href="https://wa.me/919649098116"
                  target="_blank"
                  rel="noopener noreferrer" 
                  className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 hover-elevate"
                  data-testid="link-whatsapp"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
                    <SiWhatsapp className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">WhatsApp</p>
                    <p className="text-xs text-muted-foreground">Chat with us</p>
                  </div>
                </a>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-0 shadow-md hover-elevate" data-testid="card-trust-1">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10">
                <Shield className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">Verified Partners</h3>
                <p className="text-sm text-muted-foreground">All operators verified</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover-elevate" data-testid="card-trust-2">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                <Zap className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">Instant Confirmation</h3>
                <p className="text-sm text-muted-foreground">Quick booking process</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover-elevate" data-testid="card-trust-3">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <HeartHandshake className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">24/7 Support</h3>
                <p className="text-sm text-muted-foreground">Always here to help</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Temple Info */}
        <Card className="border-0 shadow-lg" data-testid="card-temple-info">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <Badge variant="secondary" className="mb-3">About the Temple</Badge>
                <h2 className="text-xl font-bold mb-2">Khatu Shyam Ji Mandir</h2>
                {templeInfo.length > 0 ? (
                  <div className="space-y-3 mb-4">
                    {[...templeInfo].sort((a: any, b: any) => a.order - b.order).map((info: any) => (
                      <div key={info.id}>
                        <h3 className="font-semibold text-sm">{info.title}</h3>
                        <p className="text-muted-foreground text-sm whitespace-pre-wrap">{info.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground mb-4">
                    One of the most sacred pilgrimage sites dedicated to Barbarika, the grandson of Bhima. 
                    Located in Khatu village of Sikar district in Rajasthan, the temple attracts millions 
                    of devotees every year.
                  </p>
                )}
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    Khatu, Sikar, Rajasthan
                  </span>
                </div>
              </div>
              <Button asChild>
                <Link href="/festivals">
                  View Festivals
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bhandara Land Rent Section */}
        <Card className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 border-orange-500/20">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-1" data-testid="text-bhandara-title">
                  Land Available for Rent - Bhandara Events
                </h3>
                <p className="text-muted-foreground text-sm">
                  Rent land near Khatu Shyam Ji Mandir for organizing Bhandara. Contact us now!
                </p>
              </div>
              <Button 
                asChild 
                className="bg-green-600 hover:bg-green-700 text-white flex-shrink-0"
                data-testid="button-bhandara-whatsapp"
              >
                <a 
                  href="https://wa.me/919649098116?text=Hello! I need land on rent near Khatu Shyam Ji Mandir for organizing Bhandara." 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Contact on WhatsApp
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
