import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Car, CheckCircle2, User, Mail, Phone as PhoneIcon, MapPin, Calendar, Users, Fuel, Snowflake } from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Car as CarType } from "@shared/schema";

export default function BookCar() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tripType, setTripType] = useState<"one_way" | "round_trip">("one_way");
  const [estimatedKm, setEstimatedKm] = useState(100);
  const [passengerDetails, setPassengerDetails] = useState({
    name: "",
    email: "",
    phone: "",
    pickupLocation: "",
    dropLocation: "Khatu Shyam Ji Temple",
    pickupDate: new Date().toISOString().split('T')[0],
    returnDate: ""
  });

  const { data: car, isLoading } = useQuery<CarType>({
    queryKey: ['/api/cars', id],
    enabled: !!id,
    queryFn: async ({ queryKey }) => {
      const [, carId] = queryKey as [string, string];
      if (!carId) throw new Error('Car ID is required');
      const response = await fetch(`/api/cars/${carId}`);
      if (!response.ok) throw new Error('Failed to fetch car');
      return response.json();
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const res = await apiRequest("POST", "/api/car-bookings", bookingData);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({
        title: "Booking Created!",
        description: "Redirecting to payment page...",
      });
      const paymentUrl = `/payment?type=car&id=${data.id}&amount=${data.totalAmount}&ref=${data.bookingReference}&name=${encodeURIComponent(data.passengerName)}`;
      setTimeout(() => {
        setLocation(paymentUrl);
      }, 1000);
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Something went wrong",
        variant: "destructive"
      });
    }
  });

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerDetails.pickupLocation) {
      toast({
        title: "Enter Pickup Location",
        description: "Please enter your pickup location",
        variant: "destructive"
      });
      return;
    }

    if (!car) return;

    const baseFare = car.baseFare;
    const kmCharge = estimatedKm * car.pricePerKm;
    const subtotal = baseFare + kmCharge;
    const gst = Math.floor(subtotal * 0.05);
    const totalAmount = subtotal + gst;

    const bookingData = {
      carId: car.id,
      passengerName: passengerDetails.name,
      passengerEmail: passengerDetails.email,
      passengerPhone: passengerDetails.phone,
      pickupLocation: passengerDetails.pickupLocation,
      dropLocation: passengerDetails.dropLocation,
      pickupDate: passengerDetails.pickupDate,
      returnDate: tripType === "round_trip" ? passengerDetails.returnDate : null,
      tripType,
      estimatedKm,
      totalAmount,
      status: "pending",
      paymentStatus: "pending"
    };

    createBookingMutation.mutate(bookingData);
  };

  const calculateTotal = () => {
    if (!car) return { baseFare: 0, kmCharge: 0, gst: 0, total: 0 };
    const baseFare = car.baseFare;
    const kmCharge = estimatedKm * car.pricePerKm;
    const subtotal = baseFare + kmCharge;
    const gst = Math.floor(subtotal * 0.05);
    return { baseFare, kmCharge, gst, total: subtotal + gst };
  };

  const pricing = calculateTotal();

  if (!id || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-64 w-96" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Car Not Found</h2>
          <Button asChild>
            <Link href="/cars">Back to Cars</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
            asChild
            data-testid="button-back"
          >
            <Link href="/cars">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cars
            </Link>
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold font-serif" data-testid="text-page-title">
            Complete Your Car Booking
          </h1>
        </div>
      </div>

      <div className="py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="w-5 h-5" />
                  {car.carModel}
                </CardTitle>
                <CardDescription>{car.operatorName} • {car.carType.replace('_', ' ')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{car.seatingCapacity} Seats</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Snowflake className="w-4 h-4 text-muted-foreground" />
                    <span>{car.acType}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Fuel className="w-4 h-4 text-muted-foreground" />
                    <span>{car.fuelType}</span>
                  </div>
                  {car.driverIncluded && (
                    <Badge variant="secondary">Driver Included</Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trip Details</CardTitle>
                <CardDescription>Select your trip type and enter locations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="mb-3 block">Trip Type</Label>
                  <RadioGroup value={tripType} onValueChange={(v) => setTripType(v as "one_way" | "round_trip")} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="one_way" id="one_way" data-testid="radio-one-way" />
                      <Label htmlFor="one_way">One Way</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="round_trip" id="round_trip" data-testid="radio-round-trip" />
                      <Label htmlFor="round_trip">Round Trip</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pickup">Pickup Location</Label>
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="pickup"
                        placeholder="Enter pickup city/location"
                        className="pl-10"
                        value={passengerDetails.pickupLocation}
                        onChange={(e) => setPassengerDetails({...passengerDetails, pickupLocation: e.target.value})}
                        required
                        data-testid="input-pickup-location"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="drop">Drop Location</Label>
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="drop"
                        placeholder="Enter drop location"
                        className="pl-10"
                        value={passengerDetails.dropLocation}
                        onChange={(e) => setPassengerDetails({...passengerDetails, dropLocation: e.target.value})}
                        required
                        data-testid="input-drop-location"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pickupDate">Pickup Date</Label>
                    <div className="relative mt-1">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="pickupDate"
                        type="date"
                        className="pl-10"
                        value={passengerDetails.pickupDate}
                        onChange={(e) => setPassengerDetails({...passengerDetails, pickupDate: e.target.value})}
                        required
                        data-testid="input-pickup-date"
                      />
                    </div>
                  </div>
                  {tripType === "round_trip" && (
                    <div>
                      <Label htmlFor="returnDate">Return Date</Label>
                      <div className="relative mt-1">
                        <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="returnDate"
                          type="date"
                          className="pl-10"
                          value={passengerDetails.returnDate}
                          onChange={(e) => setPassengerDetails({...passengerDetails, returnDate: e.target.value})}
                          required
                          data-testid="input-return-date"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="estimatedKm">Estimated Distance (km)</Label>
                  <Select value={estimatedKm.toString()} onValueChange={(v) => setEstimatedKm(parseInt(v))}>
                    <SelectTrigger className="mt-1" data-testid="select-estimated-km">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="50">~50 km</SelectItem>
                      <SelectItem value="100">~100 km</SelectItem>
                      <SelectItem value="150">~150 km</SelectItem>
                      <SelectItem value="200">~200 km</SelectItem>
                      <SelectItem value="250">~250 km</SelectItem>
                      <SelectItem value="300">~300 km</SelectItem>
                      <SelectItem value="400">~400 km</SelectItem>
                      <SelectItem value="500">~500 km</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">Final amount may vary based on actual distance traveled</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Passenger Details</CardTitle>
                <CardDescription>Provide contact information for the booking</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="name"
                        placeholder="Enter your full name"
                        className="pl-10"
                        value={passengerDetails.name}
                        onChange={(e) => setPassengerDetails({...passengerDetails, name: e.target.value})}
                        required
                        data-testid="input-passenger-name"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-10"
                        value={passengerDetails.email}
                        onChange={(e) => setPassengerDetails({...passengerDetails, email: e.target.value})}
                        required
                        data-testid="input-passenger-email"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <PhoneIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="10-digit mobile number"
                        className="pl-10"
                        value={passengerDetails.phone}
                        onChange={(e) => setPassengerDetails({...passengerDetails, phone: e.target.value})}
                        required
                        data-testid="input-passenger-phone"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full" 
                    disabled={createBookingMutation.isPending}
                    data-testid="button-confirm-booking"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    {createBookingMutation.isPending ? "Processing..." : "Confirm Booking"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Trip Details</p>
                  <div className="space-y-1">
                    <p className="text-sm"><span className="font-semibold">Vehicle:</span> {car.carModel}</p>
                    <p className="text-sm"><span className="font-semibold">Type:</span> {tripType === "one_way" ? "One Way" : "Round Trip"}</p>
                    <p className="text-sm"><span className="font-semibold">Est. Distance:</span> {estimatedKm} km</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Fare Breakup</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Base Fare</span>
                      <span>₹{pricing.baseFare}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Distance Charge ({estimatedKm} km × ₹{car.pricePerKm})</span>
                      <span>₹{pricing.kmCharge}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>GST (5%)</span>
                      <span>₹{pricing.gst}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <span className="font-bold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary" data-testid="text-total-amount">
                    ₹{pricing.total}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  * Toll, parking & night charges extra if applicable
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
