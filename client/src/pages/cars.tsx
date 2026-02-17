import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Car, Users, Star, MapPin, Search, Filter, Fuel, Snowflake, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { SEO } from "@/components/SEO";
import type { Car as CarType } from "@shared/schema";

export default function Cars() {
  const [, setLocation] = useLocation();
  const [searchParams, setSearchParams] = useState({
    carType: "",
    seating: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: cars = [], isLoading } = useQuery<CarType[]>({
    queryKey: ['/api/cars'],
  });

  const filteredCars = cars.filter(car => {
    if (searchParams.carType && car.carType !== searchParams.carType) return false;
    if (searchParams.seating && car.seatingCapacity < parseInt(searchParams.seating)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <SEO 
        title="Car Rental for Khatu Shyam Yatra"
        description="Book cars for your Khatu Shyam Yatra. Sedan, SUV & Tempo Traveller with experienced drivers for comfortable temple pilgrimage. खातू श्याम कार बुकिंग"
        keywords="Khatu Shyam car rental, cab to Khatu Shyam, Shyam Yatra car booking, खातू श्याम कार, taxi to Khatu Shyam temple, Khatu Shyam tempo traveller"
        pagePath="/cars"
      />
      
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
            Car Rentals for Khatu Shyam Ji
          </h1>
          <p className="text-primary-foreground/80 mt-1 text-sm">
            {cars.length} vehicles available
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-30 bg-background/95 backdrop-blur-lg border-b px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search cars..."
              className="pl-9 h-10"
              data-testid="input-search-car"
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
          <div className="max-w-6xl mx-auto mt-3 grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">Car Type</Label>
              <Select value={searchParams.carType || "any"} onValueChange={(value) => setSearchParams({...searchParams, carType: value === "any" ? "" : value})}>
                <SelectTrigger data-testid="select-car-type">
                  <SelectValue placeholder="Any type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="sedan">Sedan</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                  <SelectItem value="hatchback">Hatchback</SelectItem>
                  <SelectItem value="tempo_traveller">Tempo Traveller</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Min Seating</Label>
              <Select value={searchParams.seating || "any"} onValueChange={(value) => setSearchParams({...searchParams, seating: value === "any" ? "" : value})}>
                <SelectTrigger data-testid="select-seating">
                  <SelectValue placeholder="Any capacity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="4">4+ seats</SelectItem>
                  <SelectItem value="6">6+ seats</SelectItem>
                  <SelectItem value="8">8+ seats</SelectItem>
                  <SelectItem value="12">12+ seats</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={() => setSearchParams({ carType: "", seating: "" })}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>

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
          ) : filteredCars.length === 0 ? (
            <div className="text-center py-16">
              <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h2 className="text-xl font-semibold mb-2">No Cars Found</h2>
              <p className="text-muted-foreground text-sm">
                Try changing your search criteria
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Showing {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''}
              </p>
              
              {filteredCars.map((car) => (
                <Card 
                  key={car.id} 
                  className="overflow-hidden hover-elevate cursor-pointer"
                  onClick={() => setLocation(`/book-car/${car.id}`)}
                  data-testid={`card-car-${car.id}`}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-48 h-40 sm:h-auto shrink-0 bg-muted relative">
                        {car.images && car.images.length > 0 ? (
                          <img 
                            src={car.images[0]} 
                            alt={car.carModel}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10">
                            <Car className="w-12 h-12 text-primary/40" />
                          </div>
                        )}
                        <Badge className="absolute top-2 left-2 text-xs capitalize">
                          {car.carType.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="flex-1 p-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-lg">{car.carModel}</h3>
                              <div className="flex items-center gap-1 text-sm">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span className="font-medium">{car.rating}.0</span>
                              </div>
                            </div>
                            
                            <p className="text-sm text-muted-foreground mb-3">{car.operatorName}</p>
                            
                            <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
                              <div className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>{car.seatingCapacity} Seats</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Snowflake className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>{car.acType}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Fuel className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>{car.fuelType}</span>
                              </div>
                            </div>
                            
                            <div className="flex flex-wrap gap-1.5">
                              {car.driverIncluded && (
                                <Badge variant="outline" className="text-xs font-normal">
                                  <User className="w-3 h-3 mr-1" />
                                  Driver Included
                                </Badge>
                              )}
                              {car.features.slice(0, 3).map((feature, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs font-normal">
                                  {feature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 border-t sm:border-0">
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary">₹{car.pricePerKm}</p>
                              <p className="text-xs text-muted-foreground">per km</p>
                              <p className="text-sm text-muted-foreground">+₹{car.baseFare} base</p>
                            </div>
                            <Button size="sm" data-testid={`button-book-car-${car.id}`}>
                              Book Now
                            </Button>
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
