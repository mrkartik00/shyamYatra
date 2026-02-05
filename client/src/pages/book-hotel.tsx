import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Hotel, CheckCircle2, User, Mail, Phone as PhoneIcon, Calendar } from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Hotel as HotelType } from "@shared/schema";
import hotelImage from "@assets/generated_images/Hotel_room_accommodation_a2b379ed.png";

export default function BookHotel() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [bookingDetails, setBookingDetails] = useState({
    roomType: "Deluxe",
    numberOfRooms: "1",
    checkIn: "",
    checkOut: "",
    guestName: "",
    guestEmail: "",
    guestPhone: ""
  });

  const { data: hotel, isLoading } = useQuery<HotelType>({
    queryKey: ['/api/hotels', id],
    enabled: !!id,
    queryFn: async ({ queryKey }) => {
      const [, hotelId] = queryKey as [string, string];
      if (!hotelId) throw new Error('Hotel ID is required');
      const response = await fetch(`/api/hotels/${hotelId}`);
      if (!response.ok) throw new Error('Failed to fetch hotel');
      return response.json();
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const res = await apiRequest("POST", "/api/hotel-bookings", bookingData);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotels'] });
      toast({
        title: "Booking Created!",
        description: "Redirecting to payment page...",
      });
      // Redirect to payment page with booking details
      const paymentUrl = `/payment?type=hotel&id=${data.id}&amount=${data.totalAmount}&ref=${data.bookingReference}&name=${encodeURIComponent(data.guestName)}`;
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

  const numberOfNights = bookingDetails.checkIn && bookingDetails.checkOut ? 
    Math.ceil((new Date(bookingDetails.checkOut).getTime() - new Date(bookingDetails.checkIn).getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const roomTotal = hotel ? hotel.pricePerNight * parseInt(bookingDetails.numberOfRooms) * numberOfNights : 0;

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bookingDetails.checkIn || !bookingDetails.checkOut) {
      toast({
        title: "Select Dates",
        description: "Please select check-in and check-out dates",
        variant: "destructive"
      });
      return;
    }

    if (!hotel) return;

    const bookingData = {
      hotelId: hotel.id,
      guestName: bookingDetails.guestName,
      guestEmail: bookingDetails.guestEmail,
      guestPhone: bookingDetails.guestPhone,
      roomType: bookingDetails.roomType,
      numberOfRooms: parseInt(bookingDetails.numberOfRooms),
      checkInDate: bookingDetails.checkIn,
      checkOutDate: bookingDetails.checkOut,
      numberOfNights,
      totalAmount: Math.floor(roomTotal * 1.12),
      status: "pending",
      paymentStatus: "pending"
    };

    createBookingMutation.mutate(bookingData);
  };

  if (!id || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-64 w-96" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Hotel className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Hotel Not Found</h2>
          <Button asChild>
            <Link href="/hotels">Back to Search</Link>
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
            <Link href="/hotels">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Search
            </Link>
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold font-serif" data-testid="text-page-title">
            Complete Your Hotel Booking
          </h1>
        </div>
      </div>

      <div className="py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hotel Details */}
            <Card>
              <CardContent className="p-0">
                <img 
                  src={hotelImage} 
                  alt={hotel.name}
                  className="w-full h-64 object-cover rounded-t-md"
                />
                <div className="p-6">
                  <h2 className="text-2xl font-bold mb-2">{hotel.name}</h2>
                  <p className="text-muted-foreground">{hotel.location} • {hotel.distanceFromTemple} from temple</p>
                </div>
              </CardContent>
            </Card>

            {/* Room Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Room & Dates</CardTitle>
                <CardDescription>Choose your room type and stay duration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="roomType">Room Type</Label>
                    <Select 
                      value={bookingDetails.roomType} 
                      onValueChange={(value) => setBookingDetails({...bookingDetails, roomType: value})}
                    >
                      <SelectTrigger id="roomType" data-testid="select-room-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {hotel.roomTypes.map((rt) => (
                          <SelectItem key={rt} value={rt}>
                            {rt} - ₹{hotel.pricePerNight}/night
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="numberOfRooms">Number of Rooms</Label>
                    <Select 
                      value={bookingDetails.numberOfRooms} 
                      onValueChange={(value) => setBookingDetails({...bookingDetails, numberOfRooms: value})}
                    >
                      <SelectTrigger id="numberOfRooms" data-testid="select-number-rooms">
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
                    <Label htmlFor="checkIn">Check-in Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="checkIn"
                        type="date"
                        className="pl-10"
                        value={bookingDetails.checkIn}
                        onChange={(e) => setBookingDetails({...bookingDetails, checkIn: e.target.value})}
                        required
                        data-testid="input-check-in"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="checkOut">Check-out Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="checkOut"
                        type="date"
                        className="pl-10"
                        value={bookingDetails.checkOut}
                        onChange={(e) => setBookingDetails({...bookingDetails, checkOut: e.target.value})}
                        required
                        data-testid="input-check-out"
                      />
                    </div>
                  </div>
                </div>

                {numberOfNights > 0 && (
                  <div className="bg-muted p-4 rounded-md">
                    <p className="text-sm">
                      <span className="font-semibold">Total Stay:</span> {numberOfNights} night{numberOfNights !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Guest Details */}
            <Card>
              <CardHeader>
                <CardTitle>Guest Details</CardTitle>
                <CardDescription>Provide contact information for the booking</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBooking} className="space-y-4">
                  <div>
                    <Label htmlFor="guestName">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="guestName"
                        placeholder="Enter your full name"
                        className="pl-10"
                        value={bookingDetails.guestName}
                        onChange={(e) => setBookingDetails({...bookingDetails, guestName: e.target.value})}
                        required
                        data-testid="input-guest-name"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="guestEmail">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="guestEmail"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-10"
                        value={bookingDetails.guestEmail}
                        onChange={(e) => setBookingDetails({...bookingDetails, guestEmail: e.target.value})}
                        required
                        data-testid="input-guest-email"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="guestPhone">Phone Number</Label>
                    <div className="relative">
                      <PhoneIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="guestPhone"
                        type="tel"
                        placeholder="10-digit mobile number"
                        className="pl-10"
                        value={bookingDetails.guestPhone}
                        onChange={(e) => setBookingDetails({...bookingDetails, guestPhone: e.target.value})}
                        required
                        data-testid="input-guest-phone"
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
                  <p className="text-sm text-muted-foreground mb-2">Hotel Details</p>
                  <div className="space-y-1">
                    <p className="text-sm"><span className="font-semibold">Hotel:</span> {hotel.name}</p>
                    <p className="text-sm"><span className="font-semibold">Location:</span> {hotel.location}</p>
                    <p className="text-sm"><span className="font-semibold">Room:</span> {bookingDetails.roomType}</p>
                  </div>
                </div>

                {numberOfNights > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Stay Details</p>
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-semibold">Check-in:</span> {new Date(bookingDetails.checkIn).toLocaleDateString()}</p>
                        <p className="text-sm"><span className="font-semibold">Check-out:</span> {new Date(bookingDetails.checkOut).toLocaleDateString()}</p>
                        <p className="text-sm"><span className="font-semibold">Nights:</span> {numberOfNights}</p>
                        <p className="text-sm"><span className="font-semibold">Rooms:</span> {bookingDetails.numberOfRooms}</p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Price Breakup</p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Room Charges</span>
                          <span>₹{roomTotal}</span>
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>GST (12%)</span>
                          <span>₹{Math.floor(roomTotal * 0.12)}</span>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between items-center">
                      <span className="font-bold">Total Amount</span>
                      <span className="text-2xl font-bold text-primary" data-testid="text-total-amount">
                        ₹{Math.floor(roomTotal * 1.12)}
                      </span>
                    </div>
                  </>
                )}

                {numberOfNights === 0 && (
                  <p className="text-xs text-muted-foreground text-center">
                    Select dates to see the fare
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
