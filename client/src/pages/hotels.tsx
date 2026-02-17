import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Hotel, MapPin, Star, Wifi, Utensils, ParkingCircle, Search, Filter, Bed } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/SEO";
import type { Hotel as HotelType } from "@shared/schema";

export default function Hotels() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({
    checkIn: "",
    checkOut: "",
    rooms: "1",
    guests: "2",
    priceRange: ""
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: hotels = [], isLoading } = useQuery<HotelType[]>({
    queryKey: ['/api/hotels'],
  });

  const filteredHotels = hotels.filter(hotel => {
    if (searchParams.priceRange === "budget" && hotel.pricePerNight > 1500) return false;
    if (searchParams.priceRange === "mid" && (hotel.pricePerNight < 1500 || hotel.pricePerNight > 3000)) return false;
    if (searchParams.priceRange === "premium" && hotel.pricePerNight < 3000) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <SEO 
        title="Hotels Near Khatu Shyam Ji Temple - Shyam Yatra Stay"
        description="Book hotels near Khatu Shyam Ji Temple for your Shyam Yatra. Budget to luxury rooms, dharamshala, guest houses near Khatu Shyam Dham. Online booking available. खातू श्याम होटल बुकिंग"
        keywords="Khatu Shyam hotel, hotels near Khatu Shyam temple, Shyam Yatra hotel booking, खातू श्याम होटल, Khatu dharamshala, Khatu Shyam accommodation, stay near Khatu Shyam Dham"
        pagePath="/hotels"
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
            Hotels Near Khatu Shyam Ji
          </h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            {hotels.length} properties available
          </p>
        </div>
      </div>

      {/* Quick Filter Bar */}
      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-lg border-b px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search hotels..."
              className="pl-9 h-10"
              data-testid="input-search-hotel"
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
              <Label className="text-xs text-muted-foreground">Check-in</Label>
              <Input 
                type="date" 
                value={searchParams.checkIn}
                onChange={(e) => setSearchParams({...searchParams, checkIn: e.target.value})}
                data-testid="input-check-in"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Check-out</Label>
              <Input 
                type="date" 
                value={searchParams.checkOut}
                onChange={(e) => setSearchParams({...searchParams, checkOut: e.target.value})}
                data-testid="input-check-out"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Price Range</Label>
              <Select value={searchParams.priceRange || "any"} onValueChange={(value) => setSearchParams({...searchParams, priceRange: value === "any" ? "" : value})}>
                <SelectTrigger data-testid="select-price-range">
                  <SelectValue placeholder="Any price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any price</SelectItem>
                  <SelectItem value="budget">Budget (Under ₹1500)</SelectItem>
                  <SelectItem value="mid">Mid-range (₹1500-3000)</SelectItem>
                  <SelectItem value="premium">Premium (₹3000+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={() => setSearchParams({ checkIn: "", checkOut: "", rooms: "1", guests: "2", priceRange: "" })}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Hotel Listings */}
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-0">
                    <div className="flex gap-4 p-4">
                      <Skeleton className="w-40 h-32 rounded-lg shrink-0" />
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
          ) : filteredHotels.length === 0 ? (
            <div className="text-center py-16">
              <Hotel className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h2 className="text-xl font-semibold mb-2">No Hotels Found</h2>
              <p className="text-muted-foreground text-sm">
                Try changing your filters
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Showing {filteredHotels.length} hotel{filteredHotels.length !== 1 ? 's' : ''}
              </p>
              
              {filteredHotels.map((hotel) => (
                <Card 
                  key={hotel.id} 
                  className="overflow-hidden hover-elevate cursor-pointer"
                  onClick={() => setLocation(`/book-hotel/${hotel.id}`)}
                  data-testid={`card-hotel-${hotel.id}`}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      {/* Hotel Image */}
                      <div className="sm:w-56 h-48 sm:h-auto shrink-0 bg-muted relative">
                        {hotel.images && hotel.images.length > 0 ? (
                          <img 
                            src={hotel.images[0]} 
                            alt={hotel.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10">
                            <Hotel className="w-12 h-12 text-primary/40" />
                          </div>
                        )}
                        {/* Rating Badge */}
                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 text-white px-2 py-1 rounded-md text-sm">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold">{hotel.rating}.0</span>
                        </div>
                        {/* Multiple images indicator */}
                        {hotel.images && hotel.images.length > 1 && (
                          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-md text-xs">
                            +{hotel.images.length - 1} photos
                          </div>
                        )}
                      </div>
                      
                      {/* Hotel Details */}
                      <div className="flex-1 p-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg mb-1">{hotel.name}</h3>
                            
                            {/* Location */}
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{hotel.location}</span>
                              <span className="text-primary font-medium">• {hotel.distanceFromTemple}</span>
                            </div>
                            
                            {/* Description */}
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                              {hotel.description}
                            </p>
                            
                            {/* Room Types */}
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {hotel.roomTypes.slice(0, 3).map((type, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs font-normal">
                                  <Bed className="w-3 h-3 mr-1" />
                                  {type}
                                </Badge>
                              ))}
                            </div>
                            
                            {/* Amenities */}
                            <div className="flex flex-wrap gap-1.5">
                              {hotel.amenities.slice(0, 4).map((amenity, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs font-normal">
                                  {amenity === "Free WiFi" && <Wifi className="w-3 h-3 mr-1" />}
                                  {amenity === "Restaurant" && <Utensils className="w-3 h-3 mr-1" />}
                                  {amenity === "Parking" && <ParkingCircle className="w-3 h-3 mr-1" />}
                                  {amenity}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          {/* Price & CTA */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-3 sm:pt-0 border-t sm:border-0">
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Starting from</p>
                              <p className="text-2xl font-bold text-primary">₹{hotel.pricePerNight}</p>
                              <p className="text-xs text-muted-foreground">per night</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge variant="outline" className="text-xs whitespace-nowrap">
                                {hotel.availableRooms} rooms left
                              </Badge>
                              <Button size="sm" data-testid={`button-book-hotel-${hotel.id}`}>
                                View Details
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
