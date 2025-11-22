import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Hotel, MapPin, Star, Wifi, Coffee, Utensils, ParkingCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/SEO";
import type { Hotel as HotelType } from "@shared/schema";
import hotelImage from "@assets/generated_images/Hotel_room_accommodation_a2b379ed.png";

export default function Hotels() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({
    checkIn: "",
    checkOut: "",
    rooms: "1",
    guests: "2"
  });
  const [searchPerformed, setSearchPerformed] = useState(false);

  const { data: hotels = [], isLoading } = useQuery<HotelType[]>({
    queryKey: ['/api/hotels', searchParams],
    enabled: searchPerformed,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchParams.checkIn) params.append('checkIn', searchParams.checkIn);
      if (searchParams.checkOut) params.append('checkOut', searchParams.checkOut);
      const response = await fetch(`/api/hotels?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch hotels');
      return response.json();
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchPerformed(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Hotel Booking Near Khatu Shyam Ji Temple"
        description="Book hotels near Khatu Shyam Ji Temple, Sikar, Rajasthan. Budget to luxury rooms for devotees with WiFi, parking, and dining facilities. Online hotel booking near Shyam Baba Temple."
        keywords="Khatu Shyam Ji hotels, hotel booking Khatu, accommodation near temple, guest house Khatu, Sikar hotels, Shyam Baba hotel booking"
      />
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
            asChild
            data-testid="button-back-home"
          >
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold font-serif" data-testid="text-page-title">
            Book Hotels Near Khatu Shyam Ji
          </h1>
          <p className="text-primary-foreground/80 mt-2">Comfortable stays for devotees visiting the temple</p>
        </div>
      </div>

      {/* Search Form */}
      <div className="py-8 px-4 bg-card border-b">
        <div className="max-w-5xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="checkIn">Check-in Date</Label>
                    <Input 
                      id="checkIn" 
                      type="date" 
                      value={searchParams.checkIn}
                      onChange={(e) => setSearchParams({...searchParams, checkIn: e.target.value})}
                      data-testid="input-check-in"
                    />
                  </div>

                  <div>
                    <Label htmlFor="checkOut">Check-out Date</Label>
                    <Input 
                      id="checkOut" 
                      type="date" 
                      value={searchParams.checkOut}
                      onChange={(e) => setSearchParams({...searchParams, checkOut: e.target.value})}
                      data-testid="input-check-out"
                    />
                  </div>

                  <div>
                    <Label htmlFor="rooms">Rooms</Label>
                    <Select value={searchParams.rooms} onValueChange={(value) => setSearchParams({...searchParams, rooms: value})}>
                      <SelectTrigger id="rooms" data-testid="select-rooms">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5].map(num => (
                          <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="guests">Guests</Label>
                    <Select value={searchParams.guests} onValueChange={(value) => setSearchParams({...searchParams, guests: value})}>
                      <SelectTrigger id="guests" data-testid="select-guests">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5,6].map(num => (
                          <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full md:w-auto" data-testid="button-search-hotels">
                  Search Hotels
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Results */}
      <div className="py-8 px-4">
        <div className="max-w-5xl mx-auto">
          {!searchPerformed ? (
            <div className="text-center py-16">
              <img src={hotelImage} alt="Hotel Room" className="w-64 h-auto mx-auto mb-6 rounded-md opacity-80" />
              <h2 className="text-2xl font-semibold mb-2">Search for Hotels</h2>
              <p className="text-muted-foreground">
                Select your stay dates above to find available accommodations
              </p>
            </div>
          ) : isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-64 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : hotels.length === 0 ? (
            <div className="text-center py-16">
              <Hotel className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h2 className="text-2xl font-semibold mb-2">No Hotels Found</h2>
              <p className="text-muted-foreground">
                Try adjusting your search criteria
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold" data-testid="text-results-title">
                  Available Hotels ({hotels.length})
                </h2>
                <Select defaultValue="recommended">
                  <SelectTrigger className="w-48" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">Recommended</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="distance">Distance from Temple</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {hotels.map((hotel) => (
                <Card key={hotel.id} className="hover-elevate" data-testid={`card-hotel-${hotel.id}`}>
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                      <div className="md:col-span-4">
                        <img 
                          src={hotel.images[0]} 
                          alt={hotel.name}
                          className="w-full h-64 md:h-full object-cover rounded-l-md"
                        />
                      </div>
                      
                      <div className="md:col-span-8 p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold mb-1">{hotel.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                              <MapPin className="w-4 h-4" />
                              <span>{hotel.location} • {hotel.distanceFromTemple} from temple</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(hotel.rating)].map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                              ))}
                              <span className="ml-2 text-sm font-semibold">{hotel.rating}.0</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4">{hotel.description}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {hotel.amenities.map((amenity, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {amenity === "Free WiFi" && <Wifi className="w-3 h-3 mr-1" />}
                              {amenity === "Restaurant" && <Utensils className="w-3 h-3 mr-1" />}
                              {amenity === "Parking" && <ParkingCircle className="w-3 h-3 mr-1" />}
                              {amenity}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {hotel.roomTypes.map((type, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {type}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex justify-between items-end">
                          <div>
                            <p className="text-sm text-muted-foreground">Starting from</p>
                            <p className="text-3xl font-bold text-primary">₹{hotel.pricePerNight}</p>
                            <p className="text-xs text-muted-foreground">per night</p>
                            <Badge variant="outline" className="text-xs mt-2">
                              {hotel.availableRooms} rooms available
                            </Badge>
                          </div>
                          <Button 
                            size="lg"
                            onClick={() => setLocation(`/book-hotel/${hotel.id}`)}
                            data-testid={`button-book-hotel-${hotel.id}`}
                          >
                            Book Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
