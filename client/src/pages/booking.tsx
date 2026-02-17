import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Bus, 
  Hotel, 
  Car,
  MapPin,
  Clock,
  Users,
  Star,
  ArrowRight,
  Search,
  Wifi,
  Tv,
  Bed,
  Fuel,
  Wind
} from "lucide-react";
import { SEO } from "@/components/SEO";
import type { Bus as BusType, Hotel as HotelType, Car as CarType } from "@shared/schema";

export default function Booking() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("hotels");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: buses = [], isLoading: busesLoading } = useQuery<BusType[]>({
    queryKey: ['/api/buses']
  });

  const { data: hotels = [], isLoading: hotelsLoading } = useQuery<HotelType[]>({
    queryKey: ['/api/hotels']
  });

  const { data: cars = [], isLoading: carsLoading } = useQuery<CarType[]>({
    queryKey: ['/api/cars']
  });

  const filteredBuses = buses.filter((bus) => 
    bus.operatorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.fromCity?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredHotels = hotels.filter((hotel) => 
    hotel.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hotel.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCars = cars.filter((car) => 
    car.operatorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    car.carModel?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    car.carType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCarTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      sedan: "Sedan",
      suv: "SUV",
      hatchback: "Hatchback",
      tempo_traveller: "Tempo Traveller"
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <SEO 
        title="Book Your Trip - Khatu Shyam Ji Mandir"
        description="Book buses and hotels for your pilgrimage to Khatu Shyam Ji Temple."
        pagePath="/booking"
      />

      {/* Header Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-6">
        <div className="max-w-4xl">
          <h1 className="text-2xl font-bold mb-1" data-testid="text-booking-title">
            Book Your Trip
          </h1>
          <p className="text-primary-foreground/80 text-sm">
            Hotels, buses & cars for Khatu Shyam Ji pilgrimage
          </p>
        </div>
      </div>

      <div className="p-4">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <TabsList className="grid w-full sm:w-auto grid-cols-3">
              <TabsTrigger value="hotels" className="gap-1.5" data-testid="tab-hotels">
                <Hotel className="h-4 w-4" />
                <span className="hidden sm:inline">Hotel</span>
              </TabsTrigger>
              <TabsTrigger value="buses" className="gap-1.5" data-testid="tab-buses">
                <Bus className="h-4 w-4" />
                <span className="hidden sm:inline">Bus</span>
              </TabsTrigger>
              <TabsTrigger value="cars" className="gap-1.5" data-testid="tab-cars">
                <Car className="h-4 w-4" />
                <span className="hidden sm:inline">Car</span>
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
          <TabsContent value="buses" className="space-y-4 mt-4">
            {busesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-0">
                      <div className="flex gap-4 p-4">
                        <Skeleton className="w-24 h-20 rounded-lg shrink-0" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredBuses.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Bus className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No buses found</h3>
                  <p className="text-muted-foreground text-center text-sm">
                    {searchQuery ? "Try a different search term" : "No bus routes available"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {filteredBuses.length} bus{filteredBuses.length !== 1 ? 'es' : ''} available
                </p>
                
                {filteredBuses.map((bus) => (
                  <Card 
                    key={bus.id} 
                    className="overflow-hidden hover-elevate cursor-pointer"
                    onClick={() => setLocation(`/book-bus/${bus.id}`)}
                    data-testid={`card-bus-${bus.id}`}
                  >
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Bus Image */}
                        <div className="w-28 sm:w-36 shrink-0 bg-muted relative">
                          {bus.images && bus.images.length > 0 ? (
                            <img 
                              src={bus.images[0]} 
                              alt={bus.operatorName}
                              className="w-full h-full object-cover min-h-[100px]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/10 min-h-[100px]">
                              <Bus className="w-8 h-8 text-primary/40" />
                            </div>
                          )}
                          <Badge className="absolute top-1.5 left-1.5 text-[10px] px-1.5 py-0.5">
                            {bus.busType}
                          </Badge>
                        </div>
                        
                        {/* Bus Details */}
                        <div className="flex-1 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <h3 className="font-bold text-sm truncate">{bus.operatorName}</h3>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  <span className="text-xs font-medium">{bus.rating}.0</span>
                                </div>
                              </div>
                              
                              {/* Route */}
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{bus.fromCity}</span>
                                <ArrowRight className="w-3 h-3 shrink-0" />
                                <span className="truncate">{bus.toCity}</span>
                              </div>
                              
                              {/* Time */}
                              <div className="flex items-center gap-3 text-xs mb-2">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-muted-foreground" />
                                  <span>{bus.departureTime}</span>
                                </div>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {bus.duration}
                                </Badge>
                              </div>
                              
                              {/* Amenities */}
                              <div className="flex flex-wrap gap-1">
                                {bus.amenities?.slice(0, 3).map((amenity, idx) => (
                                  <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                                    {amenity === "WiFi" && <Wifi className="w-2.5 h-2.5 mr-0.5" />}
                                    {amenity === "TV" && <Tv className="w-2.5 h-2.5 mr-0.5" />}
                                    {amenity}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            {/* Price */}
                            <div className="text-right shrink-0">
                              <p className="text-lg font-bold text-primary">₹{bus.fare}</p>
                              <p className="text-[10px] text-muted-foreground">per seat</p>
                              <Badge variant="outline" className="text-[10px] mt-1">
                                <Users className="w-2.5 h-2.5 mr-0.5" />
                                {bus.availableSeats} left
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setLocation('/buses')}
                  data-testid="button-view-all-buses"
                >
                  View All Buses
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Hotels Tab */}
          <TabsContent value="hotels" className="space-y-4 mt-4">
            {hotelsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-0">
                      <div className="flex gap-4 p-4">
                        <Skeleton className="w-28 h-24 rounded-lg shrink-0" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredHotels.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Hotel className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No hotels found</h3>
                  <p className="text-muted-foreground text-center text-sm">
                    {searchQuery ? "Try a different search term" : "No hotels available"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {filteredHotels.length} hotel{filteredHotels.length !== 1 ? 's' : ''} available
                </p>
                
                {filteredHotels.map((hotel) => (
                  <Card 
                    key={hotel.id} 
                    className="overflow-hidden hover-elevate cursor-pointer"
                    onClick={() => setLocation(`/book-hotel/${hotel.id}`)}
                    data-testid={`card-hotel-${hotel.id}`}
                  >
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Hotel Image */}
                        <div className="w-28 sm:w-36 shrink-0 bg-muted relative">
                          {hotel.images && hotel.images.length > 0 ? (
                            <img 
                              src={hotel.images[0]} 
                              alt={hotel.name}
                              className="w-full h-full object-cover min-h-[120px]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/10 min-h-[120px]">
                              <Hotel className="w-8 h-8 text-primary/40" />
                            </div>
                          )}
                          {/* Rating */}
                          <div className="absolute top-1.5 left-1.5 flex items-center gap-0.5 bg-black/70 text-white px-1.5 py-0.5 rounded text-[10px]">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            <span className="font-medium">{hotel.rating}.0</span>
                          </div>
                        </div>
                        
                        {/* Hotel Details */}
                        <div className="flex-1 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-sm mb-0.5 truncate">{hotel.name}</h3>
                              
                              {/* Location */}
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{hotel.location}</span>
                              </div>
                              
                              {/* Distance */}
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 mb-2">
                                {hotel.distanceFromTemple} from temple
                              </Badge>
                              
                              {/* Room Types */}
                              <div className="flex flex-wrap gap-1 mb-1.5">
                                {hotel.roomTypes?.slice(0, 2).map((type, idx) => (
                                  <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                                    <Bed className="w-2.5 h-2.5 mr-0.5" />
                                    {type}
                                  </Badge>
                                ))}
                              </div>
                              
                              {/* Amenities */}
                              <div className="flex flex-wrap gap-1">
                                {hotel.amenities?.slice(0, 2).map((amenity, idx) => (
                                  <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                                    {amenity}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            {/* Price */}
                            <div className="text-right shrink-0">
                              <p className="text-[10px] text-muted-foreground">from</p>
                              <p className="text-lg font-bold text-primary">₹{hotel.pricePerNight}</p>
                              <p className="text-[10px] text-muted-foreground">per night</p>
                              <Badge variant="outline" className="text-[10px] mt-1">
                                {hotel.availableRooms} rooms
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setLocation('/hotels')}
                  data-testid="button-view-all-hotels"
                >
                  View All Hotels
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Cars Tab */}
          <TabsContent value="cars" className="space-y-4 mt-4">
            {carsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-0">
                      <div className="flex gap-4 p-4">
                        <Skeleton className="w-28 h-24 rounded-lg shrink-0" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredCars.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Car className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No cars found</h3>
                  <p className="text-muted-foreground text-center text-sm">
                    {searchQuery ? "Try a different search term" : "No cars available for rental"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''} available
                </p>
                
                {filteredCars.map((car) => (
                  <Card 
                    key={car.id} 
                    className="overflow-hidden hover-elevate cursor-pointer"
                    onClick={() => setLocation(`/book-car/${car.id}`)}
                    data-testid={`card-car-${car.id}`}
                  >
                    <CardContent className="p-0">
                      <div className="flex">
                        {/* Car Image */}
                        <div className="w-28 sm:w-36 shrink-0 bg-muted relative">
                          {car.images && car.images.length > 0 ? (
                            <img 
                              src={car.images[0]} 
                              alt={car.carModel}
                              className="w-full h-full object-cover min-h-[120px]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-green-500/10 min-h-[120px]">
                              <Car className="w-8 h-8 text-green-500/40" />
                            </div>
                          )}
                          <Badge className="absolute top-1.5 left-1.5 text-[10px] px-1.5 py-0.5 bg-green-600">
                            {getCarTypeLabel(car.carType)}
                          </Badge>
                        </div>
                        
                        {/* Car Details */}
                        <div className="flex-1 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <h3 className="font-bold text-sm truncate">{car.carModel}</h3>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  <span className="text-xs font-medium">{car.rating}.0</span>
                                </div>
                              </div>
                              
                              {/* Operator */}
                              <p className="text-xs text-muted-foreground mb-1.5 truncate">
                                {car.operatorName}
                              </p>
                              
                              {/* Details Row */}
                              <div className="flex items-center gap-2 text-xs mb-2 flex-wrap">
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  <Users className="w-2.5 h-2.5 mr-0.5" />
                                  {car.seatingCapacity} Seats
                                </Badge>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  <Wind className="w-2.5 h-2.5 mr-0.5" />
                                  {car.acType}
                                </Badge>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  <Fuel className="w-2.5 h-2.5 mr-0.5" />
                                  {car.fuelType}
                                </Badge>
                              </div>
                              
                              {/* Features */}
                              <div className="flex flex-wrap gap-1">
                                {car.features?.slice(0, 3).map((feature, idx) => (
                                  <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                                    {feature}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            
                            {/* Price */}
                            <div className="text-right shrink-0">
                              <p className="text-[10px] text-muted-foreground">Base</p>
                              <p className="text-lg font-bold text-green-600">₹{car.baseFare}</p>
                              <p className="text-[10px] text-muted-foreground">+₹{car.pricePerKm}/km</p>
                              {car.driverIncluded && (
                                <Badge variant="outline" className="text-[10px] mt-1">
                                  Driver Incl.
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setLocation('/cars')}
                  data-testid="button-view-all-cars"
                >
                  View All Cars
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
