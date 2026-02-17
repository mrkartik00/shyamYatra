import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Bus, Clock, Users, Star, Wifi, Tv, MapPin, ArrowRight, Search, Filter } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/SEO";
import type { Bus as BusType } from "@shared/schema";

export default function Buses() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({
    from: "",
    to: "",
    date: "",
    passengers: "1"
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: buses = [], isLoading } = useQuery<BusType[]>({
    queryKey: ['/api/buses'],
  });

  const filteredBuses = buses.filter(bus => {
    if (searchParams.from && !bus.fromCity.toLowerCase().includes(searchParams.from.toLowerCase())) return false;
    if (searchParams.to && !bus.toCity.toLowerCase().includes(searchParams.to.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <SEO 
        title="Bus Booking to Khatu Shyam Ji Temple - Shyam Yatra Bus"
        description="Book bus tickets for Shyam Yatra to Khatu Shyam Ji Temple from Jaipur, Delhi, Ahmedabad & more cities. AC/Non-AC buses, online booking, best prices. खातू श्याम बस बुकिंग"
        keywords="Khatu Shyam bus booking, Shyam Yatra bus, bus to Khatu Shyam, खातू श्याम बस, Jaipur to Khatu bus, Delhi to Khatu Shyam bus, Shyam Baba bus tickets, temple bus booking online"
        pagePath="/buses"
      />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <Button 
            variant="ghost" 
            size="sm"
            className="mb-4 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
            asChild
            data-testid="button-back-home"
          >
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-page-title">
            Bus Tickets to Khatu Shyam Ji
          </h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            {buses.length} operators available
          </p>
        </div>
      </div>

      {/* Quick Filter Bar */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-lg border-b px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by city..."
              className="pl-9 h-10"
              value={searchParams.from}
              onChange={(e) => setSearchParams({...searchParams, from: e.target.value})}
              data-testid="input-search-city"
            />
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            data-testid="button-toggle-filters"
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        
        {showFilters && (
          <div className="max-w-6xl mx-auto mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">From</Label>
              <Select value={searchParams.from || "any"} onValueChange={(value) => setSearchParams({...searchParams, from: value === "any" ? "" : value})}>
                <SelectTrigger data-testid="select-from-city">
                  <SelectValue placeholder="Any city" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="delhi">Delhi</SelectItem>
                  <SelectItem value="jaipur">Jaipur</SelectItem>
                  <SelectItem value="agra">Agra</SelectItem>
                  <SelectItem value="ahmedabad">Ahmedabad</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Date</Label>
              <Input 
                type="date" 
                value={searchParams.date}
                onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                data-testid="input-travel-date"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Passengers</Label>
              <Select value={searchParams.passengers} onValueChange={(value) => setSearchParams({...searchParams, passengers: value})}>
                <SelectTrigger data-testid="select-passengers">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1,2,3,4,5,6].map(num => (
                    <SelectItem key={num} value={num.toString()}>{num} passenger{num > 1 ? 's' : ''}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={() => setSearchParams({ from: "", to: "", date: "", passengers: "1" })}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Bus Listings */}
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-0">
                    <div className="flex gap-4 p-4">
                      <Skeleton className="w-32 h-24 rounded-lg shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredBuses.length === 0 ? (
            <div className="text-center py-16">
              <Bus className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h2 className="text-xl font-semibold mb-2">No Buses Found</h2>
              <p className="text-muted-foreground text-sm">
                Try changing your search criteria
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Showing {filteredBuses.length} bus{filteredBuses.length !== 1 ? 'es' : ''}
              </p>
              
              {filteredBuses.map((bus) => (
                <Card 
                  key={bus.id} 
                  className="overflow-hidden hover-elevate cursor-pointer"
                  onClick={() => setLocation(`/book-bus/${bus.id}`)}
                  data-testid={`card-bus-${bus.id}`}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      {/* Bus Image */}
                      <div className="sm:w-48 h-40 sm:h-auto shrink-0 bg-muted relative">
                        {bus.images && bus.images.length > 0 ? (
                          <img 
                            src={bus.images[0]} 
                            alt={bus.operatorName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10">
                            <Bus className="w-12 h-12 text-primary/40" />
                          </div>
                        )}
                        <Badge className="absolute top-2 left-2 text-xs">
                          {bus.busType}
                        </Badge>
                      </div>
                      
                      {/* Bus Details */}
                      <div className="flex-1 p-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-lg">{bus.operatorName}</h3>
                              <div className="flex items-center gap-1 text-sm">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span className="font-medium">{bus.rating}.0</span>
                              </div>
                            </div>
                            
                            {/* Route */}
                            <div className="flex items-center gap-2 text-sm mb-3">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="font-medium">{bus.fromCity}</span>
                              </div>
                              <ArrowRight className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">{bus.toCity}</span>
                            </div>
                            
                            {/* Time & Duration */}
                            <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>{bus.departureTime} - {bus.arrivalTime}</span>
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {bus.duration}
                              </Badge>
                            </div>
                            
                            {/* Amenities */}
                            <div className="flex flex-wrap gap-1.5">
                              {bus.amenities.slice(0, 4).map((amenity, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs font-normal">
                                  {amenity === "WiFi" && <Wifi className="w-3 h-3 mr-1" />}
                                  {amenity === "TV" && <Tv className="w-3 h-3 mr-1" />}
                                  {amenity}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          {/* Price & CTA */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 border-t sm:border-0">
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary">₹{bus.fare}</p>
                              <p className="text-xs text-muted-foreground">per seat</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs whitespace-nowrap">
                                <Users className="w-3 h-3 mr-1" />
                                {bus.availableSeats} left
                              </Badge>
                              <Button size="sm" data-testid={`button-book-bus-${bus.id}`}>
                                Book
                              </Button>
                            </div>
                          </div>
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
