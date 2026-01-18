import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Bus, 
  Hotel, 
  MapPin,
  Clock,
  Users,
  Star,
  Phone,
  ArrowRight,
  Search,
  Filter,
  Wifi,
  Car,
  Coffee,
  Utensils,
  Wind,
  Calendar
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { SiWhatsapp } from "react-icons/si";

export default function Booking() {
  const [activeTab, setActiveTab] = useState("buses");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: buses = [], isLoading: busesLoading } = useQuery<any[]>({
    queryKey: ['/api/buses']
  });

  const { data: hotels = [], isLoading: hotelsLoading } = useQuery<any[]>({
    queryKey: ['/api/hotels']
  });

  const filteredBuses = buses.filter((bus) => 
    bus.operatorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.departureCity?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredHotels = hotels.filter((hotel) => 
    hotel.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hotel.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getAmenityIcon = (amenity: string) => {
    const lower = amenity.toLowerCase();
    if (lower.includes('wifi')) return <Wifi className="h-3 w-3" />;
    if (lower.includes('parking')) return <Car className="h-3 w-3" />;
    if (lower.includes('breakfast') || lower.includes('food')) return <Coffee className="h-3 w-3" />;
    if (lower.includes('restaurant')) return <Utensils className="h-3 w-3" />;
    if (lower.includes('ac') || lower.includes('air')) return <Wind className="h-3 w-3" />;
    return null;
  };

  return (
    <div className="min-h-screen">
      <SEO 
        title="Book Your Trip - Khatu Shyam Ji Mandir"
        description="Book buses and hotels for your pilgrimage to Khatu Shyam Ji Temple."
      />

      {/* Header Section */}
      <div className="bg-gradient-to-r from-primary/10 via-background to-primary/5 px-6 py-8">
        <div className="max-w-4xl">
          <h1 className="text-2xl md:text-3xl font-bold mb-2" data-testid="text-booking-title">
            Book Your Trip
          </h1>
          <p className="text-muted-foreground">
            Find the best buses and hotels for your pilgrimage to Khatu Shyam Ji Mandir
          </p>
        </div>
      </div>

      <div className="p-6">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <TabsList className="grid w-full sm:w-auto grid-cols-2">
              <TabsTrigger value="buses" className="gap-2" data-testid="tab-buses">
                <Bus className="h-4 w-4" />
                Buses
              </TabsTrigger>
              <TabsTrigger value="hotels" className="gap-2" data-testid="tab-hotels">
                <Hotel className="h-4 w-4" />
                Hotels
              </TabsTrigger>
            </TabsList>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-full sm:w-64"
                data-testid="input-search"
              />
            </div>
          </div>

          {/* Buses Tab */}
          <TabsContent value="buses" className="space-y-4">
            {busesLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredBuses.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Bus className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No buses found</h3>
                  <p className="text-muted-foreground text-center">
                    {searchQuery ? "Try a different search term" : "No bus routes available at the moment"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredBuses.map((bus: any, index: number) => (
                  <Card key={index} className="hover-elevate border-0 shadow-md" data-testid={`card-bus-${index}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                            <Bus className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{bus.operatorName}</h3>
                            <Badge variant="secondary">{bus.busType}</Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">₹{bus.price}</p>
                          <p className="text-xs text-muted-foreground">per seat</p>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{bus.departureCity} → Khatu Shyam Ji</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{bus.departureTime} - {bus.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{bus.seatsAvailable} seats available</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {bus.amenities?.slice(0, 4).map((amenity: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {getAmenityIcon(amenity)}
                            <span className="ml-1">{amenity}</span>
                          </Badge>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button className="flex-1" asChild data-testid={`button-book-bus-${index}`}>
                          <a href={`tel:9649098116`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Book Now
                          </a>
                        </Button>
                        <Button variant="outline" size="icon" asChild>
                          <a href="https://wa.me/919649098116" target="_blank" rel="noopener noreferrer">
                            <SiWhatsapp className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Hotels Tab */}
          <TabsContent value="hotels" className="space-y-4">
            {hotelsLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 bg-muted rounded w-1/2 mb-4"></div>
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredHotels.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Hotel className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No hotels found</h3>
                  <p className="text-muted-foreground text-center">
                    {searchQuery ? "Try a different search term" : "No hotels available at the moment"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredHotels.map((hotel: any, index: number) => (
                  <Card key={index} className="hover-elevate border-0 shadow-md" data-testid={`card-hotel-${index}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                            <Hotel className="h-6 w-6 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{hotel.name}</h3>
                            <div className="flex items-center gap-1">
                              {[...Array(hotel.rating || 3)].map((_, i) => (
                                <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-500">₹{hotel.pricePerNight}</p>
                          <p className="text-xs text-muted-foreground">per night</p>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{hotel.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{hotel.roomsAvailable} rooms available</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {hotel.amenities?.slice(0, 4).map((amenity: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {getAmenityIcon(amenity)}
                            <span className="ml-1">{amenity}</span>
                          </Badge>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Button className="flex-1" asChild data-testid={`button-book-hotel-${index}`}>
                          <a href={`tel:9649098116`}>
                            <Phone className="h-4 w-4 mr-2" />
                            Book Now
                          </a>
                        </Button>
                        <Button variant="outline" size="icon" asChild>
                          <a href="https://wa.me/919649098116" target="_blank" rel="noopener noreferrer">
                            <SiWhatsapp className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Help Section */}
        <Card className="mt-8 border-0 shadow-lg bg-gradient-to-r from-primary/5 to-primary/10" data-testid="card-help">
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6">
            <div>
              <h3 className="font-semibold text-lg mb-1">Need help with booking?</h3>
              <p className="text-muted-foreground">Our team is available 24/7 to assist you</p>
            </div>
            <div className="flex gap-3">
              <Button asChild>
                <a href="tel:9649098116">
                  <Phone className="h-4 w-4 mr-2" />
                  Call Now
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://wa.me/919649098116" target="_blank" rel="noopener noreferrer">
                  <SiWhatsapp className="h-4 w-4 mr-2" />
                  WhatsApp
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
