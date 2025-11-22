import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Bus, Clock, Users, Star, Wifi, Tv, Coffee } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/SEO";
import type { Bus as BusType } from "@shared/schema";
import busImage from "@assets/generated_images/Tourist_bus_travel_594971e0.png";

export default function Buses() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({
    from: "",
    to: "",
    date: "",
    passengers: "1"
  });
  const [searchPerformed, setSearchPerformed] = useState(false);

  const { data: buses = [], isLoading } = useQuery<BusType[]>({
    queryKey: ['/api/buses', searchParams],
    enabled: searchPerformed,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchParams.from) params.append('from', searchParams.from);
      if (searchParams.to) params.append('to', searchParams.to);
      if (searchParams.date) params.append('date', searchParams.date);
      const response = await fetch(`/api/buses?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch buses');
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
        title="Bus Booking to Khatu Shyam Ji Temple"
        description="Book comfortable bus tickets to Khatu Shyam Ji Temple from major cities. AC/Non-AC buses with online booking. Safe journey for devotees to Shyam Baba Temple, Rajasthan."
        keywords="Khatu Shyam Ji bus booking, bus to Khatu, Shyam Baba bus tickets, temple bus service, Rajasthan bus booking, Sikar bus"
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
            Book Bus Tickets to Khatu Shyam Ji
          </h1>
          <p className="text-primary-foreground/80 mt-2">Comfortable and safe journey for devotees</p>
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
                    <Label htmlFor="from">From</Label>
                    <Select value={searchParams.from} onValueChange={(value) => setSearchParams({...searchParams, from: value})}>
                      <SelectTrigger id="from" data-testid="select-from-city">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="jaipur">Jaipur</SelectItem>
                        <SelectItem value="agra">Agra</SelectItem>
                        <SelectItem value="ahmedabad">Ahmedabad</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="to">To</Label>
                    <Select value={searchParams.to} onValueChange={(value) => setSearchParams({...searchParams, to: value})}>
                      <SelectTrigger id="to" data-testid="select-to-city">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="khatu">Khatu Shyam Ji</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="date">Travel Date</Label>
                    <Input 
                      id="date" 
                      type="date" 
                      value={searchParams.date}
                      onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                      data-testid="input-travel-date"
                    />
                  </div>

                  <div>
                    <Label htmlFor="passengers">Passengers</Label>
                    <Select value={searchParams.passengers} onValueChange={(value) => setSearchParams({...searchParams, passengers: value})}>
                      <SelectTrigger id="passengers" data-testid="select-passengers">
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

                <Button type="submit" size="lg" className="w-full md:w-auto" data-testid="button-search-buses">
                  Search Buses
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
              <img src={busImage} alt="Bus Travel" className="w-64 h-auto mx-auto mb-6 rounded-md opacity-80" />
              <h2 className="text-2xl font-semibold mb-2">Search for Buses</h2>
              <p className="text-muted-foreground">
                Select your travel details above to find available buses
              </p>
            </div>
          ) : isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-48 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : buses.length === 0 ? (
            <div className="text-center py-16">
              <Bus className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h2 className="text-2xl font-semibold mb-2">No Buses Found</h2>
              <p className="text-muted-foreground">
                Try adjusting your search criteria
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold" data-testid="text-results-title">
                  Available Buses ({buses.length})
                </h2>
                <Select defaultValue="recommended">
                  <SelectTrigger className="w-48" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">Recommended</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="departure">Departure Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {buses.map((bus) => (
                <Card key={bus.id} className="hover-elevate" data-testid={`card-bus-${bus.id}`}>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-8">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold mb-1">{bus.operatorName}</h3>
                            <p className="text-sm text-muted-foreground">{bus.busType}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-accent text-accent" />
                            <span className="font-semibold">{bus.rating}.0</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-8 mb-4">
                          <div>
                            <p className="text-2xl font-bold">{bus.departureTime}</p>
                            <p className="text-sm text-muted-foreground">{bus.fromCity}</p>
                          </div>
                          <div className="flex-1 flex flex-col items-center">
                            <p className="text-xs text-muted-foreground mb-1">{bus.duration}</p>
                            <div className="w-full h-px bg-border relative">
                              <Bus className="w-4 h-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background text-primary" />
                            </div>
                          </div>
                          <div>
                            <p className="text-2xl font-bold">{bus.arrivalTime}</p>
                            <p className="text-sm text-muted-foreground">{bus.toCity}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {bus.amenities.map((amenity, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {amenity === "WiFi" && <Wifi className="w-3 h-3 mr-1" />}
                              {amenity === "TV" && <Tv className="w-3 h-3 mr-1" />}
                              {amenity}
                            </Badge>
                          ))}
                          <Badge variant="outline" className="text-xs">
                            <Users className="w-3 h-3 mr-1" />
                            {bus.availableSeats} seats left
                          </Badge>
                        </div>
                      </div>

                      <div className="md:col-span-4 flex flex-col justify-between items-end">
                        <div className="text-right mb-4">
                          <p className="text-sm text-muted-foreground line-through">₹{Math.floor(bus.fare * 1.2)}</p>
                          <p className="text-3xl font-bold text-primary">₹{bus.fare}</p>
                          <p className="text-xs text-muted-foreground">per person</p>
                        </div>
                        <Button 
                          size="lg" 
                          className="w-full md:w-auto"
                          onClick={() => setLocation(`/book-bus/${bus.id}`)}
                          data-testid={`button-select-bus-${bus.id}`}
                        >
                          Select Seats
                        </Button>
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
