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
import { ArrowLeft, Bus, CheckCircle2, User, Mail, Phone as PhoneIcon } from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Bus as BusType } from "@shared/schema";

export default function BookBus() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerDetails, setPassengerDetails] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const { data: bus, isLoading } = useQuery<BusType>({
    queryKey: ['/api/buses', id],
    enabled: !!id,
    queryFn: async ({ queryKey }) => {
      const [, busId] = queryKey as [string, string];
      if (!busId) throw new Error('Bus ID is required');
      const response = await fetch(`/api/buses/${busId}`);
      if (!response.ok) throw new Error('Failed to fetch bus');
      return response.json();
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const res = await apiRequest("POST", "/api/bus-bookings", bookingData);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/buses'] });
      toast({
        title: "Booking Created!",
        description: "Redirecting to payment page...",
      });
      // Redirect to payment page with booking details
      const paymentUrl = `/payment?type=bus&id=${data.id}&amount=${data.totalAmount}&ref=${data.bookingReference}&name=${encodeURIComponent(data.passengerName)}`;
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

  const seatLayout = bus ? Array.from({ length: bus.totalSeats }, (_, i) => ({
    number: i + 1,
    isBooked: i >= bus.availableSeats
  })) : [];

  const toggleSeat = (seatNumber: number) => {
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      toast({
        title: "Select Seats",
        description: "Please select at least one seat",
        variant: "destructive"
      });
      return;
    }

    if (!bus) return;

    const bookingData = {
      busId: bus.id,
      passengerName: passengerDetails.name,
      passengerEmail: passengerDetails.email,
      passengerPhone: passengerDetails.phone,
      numberOfSeats: selectedSeats.length,
      totalAmount: Math.floor(selectedSeats.length * bus.fare * 1.05),
      travelDate: new Date().toISOString().split('T')[0],
      status: "pending",
      paymentStatus: "pending"
    };

    createBookingMutation.mutate(bookingData);
  };

  const totalAmount = bus ? selectedSeats.length * bus.fare : 0;

  if (!id || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-64 w-96" />
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Bus className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Bus Not Found</h2>
          <Button asChild>
            <Link href="/buses">Back to Search</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
            asChild
            data-testid="button-back"
          >
            <Link href="/buses">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Search
            </Link>
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold font-serif" data-testid="text-page-title">
            Complete Your Bus Booking
          </h1>
        </div>
      </div>

      <div className="py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bus Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bus className="w-5 h-5" />
                  {bus.operatorName}
                </CardTitle>
                <CardDescription>{bus.busType}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-muted-foreground">From</p>
                    <p className="font-semibold">{bus.fromCity}</p>
                    <p className="text-sm">{bus.departureTime}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">{new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">To</p>
                    <p className="font-semibold">{bus.toCity}</p>
                    <p className="text-sm">{bus.arrivalTime}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Seat Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Your Seats</CardTitle>
                <CardDescription>Click on available seats to select them</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 border-2 border-input bg-background rounded"></div>
                    <span className="text-sm">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded"></div>
                    <span className="text-sm">Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-muted rounded opacity-50"></div>
                    <span className="text-sm">Booked</span>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-3">
                  {seatLayout.map((seat) => (
                    <button
                      key={seat.number}
                      onClick={() => !seat.isBooked && toggleSeat(seat.number)}
                      disabled={seat.isBooked}
                      className={`
                        w-full h-12 rounded-md border-2 font-semibold text-sm transition-all
                        ${seat.isBooked ? 'bg-muted border-muted opacity-50 cursor-not-allowed' : 
                          selectedSeats.includes(seat.number) ? 'bg-primary border-primary text-primary-foreground' : 
                          'border-input hover-elevate active-elevate-2'}
                      `}
                      data-testid={`seat-${seat.number}`}
                    >
                      {seat.number}
                    </button>
                  ))}
                </div>

                {selectedSeats.length > 0 && (
                  <div className="mt-6">
                    <p className="text-sm font-semibold mb-2">Selected Seats:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.sort((a, b) => a - b).map((seat) => (
                        <Badge key={seat} variant="default">
                          Seat {seat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Passenger Details */}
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

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Journey Details</p>
                  <div className="space-y-1">
                    <p className="text-sm"><span className="font-semibold">Route:</span> {bus.fromCity} → {bus.toCity}</p>
                    <p className="text-sm"><span className="font-semibold">Date:</span> {new Date().toLocaleDateString()}</p>
                    <p className="text-sm"><span className="font-semibold">Operator:</span> {bus.operatorName}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Fare Breakup</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Base Fare ({selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''})</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>GST (5%)</span>
                      <span>₹{Math.floor(totalAmount * 0.05)}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <span className="font-bold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary" data-testid="text-total-amount">
                    ₹{Math.floor(totalAmount * 1.05)}
                  </span>
                </div>

                {selectedSeats.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center">
                    Select seats to see the fare
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
