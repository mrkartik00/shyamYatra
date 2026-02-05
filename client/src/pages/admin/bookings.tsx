import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Check, X, Clock, CreditCard, AlertCircle, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AdminBookings() {
  const { toast } = useToast();
  
  const { data: allBookings, isLoading } = useQuery({
    queryKey: ['/api/admin/all-bookings'],
    queryFn: async () => {
      const res = await fetch('/api/admin/all-bookings');
      return res.json();
    },
  });

  const updateBusStatusMutation = useMutation({
    mutationFn: async ({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) => {
      const res = await apiRequest("PATCH", `/api/bus-bookings/${id}/status`, { status, paymentStatus });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-bookings'] });
      toast({ title: "Booking Updated", description: "Booking status updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateHotelStatusMutation = useMutation({
    mutationFn: async ({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) => {
      const res = await apiRequest("PATCH", `/api/hotel-bookings/${id}/status`, { status, paymentStatus });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-bookings'] });
      toast({ title: "Booking Updated", description: "Booking status updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateCarStatusMutation = useMutation({
    mutationFn: async ({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) => {
      const res = await apiRequest("PATCH", `/api/car-bookings/${id}/status`, { status, paymentStatus });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/all-bookings'] });
      toast({ title: "Car Booking Updated", description: "Booking status updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const busBookings = allBookings?.busBookings || [];
  const hotelBookings = allBookings?.hotelBookings || [];
  const carBookings = allBookings?.carBookings || [];

  const pendingBusCount = busBookings.filter((b: any) => b.status === "pending" || b.paymentStatus === "paid").length;
  const pendingHotelCount = hotelBookings.filter((b: any) => b.status === "pending" || b.paymentStatus === "paid").length;
  const pendingCarCount = carBookings.filter((b: any) => b.status === "pending" || b.paymentStatus === "paid").length;

  const getPaymentBadge = (paymentStatus: string) => {
    switch (paymentStatus) {
      case "verified":
        return <Badge className="bg-green-500 text-white"><Check className="w-3 h-3 mr-1" />Verified</Badge>;
      case "paid":
        return <Badge className="bg-yellow-500 text-white"><Clock className="w-3 h-3 mr-1" />Awaiting Verification</Badge>;
      case "failed":
        return <Badge className="bg-red-500 text-white"><X className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge className="bg-gray-500 text-white"><CreditCard className="w-3 h-3 mr-1" />Pending Payment</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-600 text-white"><Check className="w-3 h-3 mr-1" />Confirmed</Badge>;
      case "rejected":
        return <Badge className="bg-red-600 text-white"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge className="bg-orange-500 text-white"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Bookings Management</h1>
      <p className="text-muted-foreground mb-6">
        Review payments and confirm bookings. Pending verifications: {pendingBusCount + pendingHotelCount + pendingCarCount}
      </p>
      
      <Tabs defaultValue="bus" className="w-full">
        <TabsList>
          <TabsTrigger value="bus" data-testid="tab-bus-bookings">
            Bus Bookings ({busBookings.length}) {pendingBusCount > 0 && <Badge className="ml-2 bg-red-500">{pendingBusCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="hotel" data-testid="tab-hotel-bookings">
            Hotel Bookings ({hotelBookings.length}) {pendingHotelCount > 0 && <Badge className="ml-2 bg-red-500">{pendingHotelCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="car" data-testid="tab-car-bookings">
            Car Bookings ({carBookings.length}) {pendingCarCount > 0 && <Badge className="ml-2 bg-red-500">{pendingCarCount}</Badge>}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="bus" className="space-y-4 mt-4">
          <div className="grid gap-4">
            {busBookings.map((booking: any) => (
              <Card key={booking.id} data-testid={`card-bus-booking-${booking.id}`} className={booking.paymentStatus === "paid" && booking.status === "pending" ? "border-yellow-500 border-2" : ""}>
                <CardHeader>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <CardTitle>{booking.passengerName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{booking.passengerEmail} | {booking.passengerPhone}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {getStatusBadge(booking.status)}
                      {getPaymentBadge(booking.paymentStatus)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Booking Ref</p>
                      <p className="font-medium font-mono">{booking.bookingReference}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Travel Date</p>
                      <p className="font-medium">{booking.travelDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Seats</p>
                      <p className="font-medium">{booking.numberOfSeats}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-medium text-green-600">₹{booking.totalAmount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">UTR Number</p>
                      <p className="font-medium font-mono">{booking.utrNumber || <span className="text-muted-foreground italic">Not submitted</span>}</p>
                    </div>
                  </div>
                  
                  {booking.paymentScreenshot && (
                    <div className="pt-4 border-t">
                      <p className="text-muted-foreground text-sm mb-2">Payment Screenshot</p>
                      <Dialog>
                        <DialogTrigger asChild>
                          <div className="inline-flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover-elevate">
                            <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white">
                              <img 
                                src={booking.paymentScreenshot} 
                                alt="Payment Screenshot" 
                                className="w-full h-full object-cover"
                                data-testid={`img-screenshot-bus-${booking.id}`}
                              />
                            </div>
                            <div className="flex items-center gap-1 text-sm text-primary">
                              <ExternalLink className="w-4 h-4" />
                              View Full Image
                            </div>
                          </div>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Payment Screenshot - {booking.bookingReference}</DialogTitle>
                          </DialogHeader>
                          <div className="flex items-center justify-center p-4">
                            <img 
                              src={booking.paymentScreenshot} 
                              alt="Payment Screenshot" 
                              className="max-w-full max-h-[70vh] object-contain rounded-lg"
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                  
                  {booking.paymentStatus === "paid" && booking.status === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-yellow-600 mr-auto">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Payment submitted - verify UTR and confirm</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 border-red-600"
                        onClick={() => updateBusStatusMutation.mutate({ id: booking.id, status: "rejected", paymentStatus: "failed" })}
                        disabled={updateBusStatusMutation.isPending}
                        data-testid={`button-reject-bus-${booking.id}`}
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-green-600"
                        onClick={() => updateBusStatusMutation.mutate({ id: booking.id, status: "confirmed", paymentStatus: "verified" })}
                        disabled={updateBusStatusMutation.isPending}
                        data-testid={`button-confirm-bus-${booking.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" /> Confirm Booking
                      </Button>
                    </div>
                  )}
                  
                  {booking.status === "pending" && booking.paymentStatus === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-muted-foreground mr-auto">
                        <CreditCard className="w-4 h-4" />
                        <span className="text-sm">Waiting for customer payment</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {busBookings.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No bus bookings yet</div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="hotel" className="space-y-4 mt-4">
          <div className="grid gap-4">
            {hotelBookings.map((booking: any) => (
              <Card key={booking.id} data-testid={`card-hotel-booking-${booking.id}`} className={booking.paymentStatus === "paid" && booking.status === "pending" ? "border-yellow-500 border-2" : ""}>
                <CardHeader>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <CardTitle>{booking.guestName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{booking.guestEmail} | {booking.guestPhone}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {getStatusBadge(booking.status)}
                      {getPaymentBadge(booking.paymentStatus)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Booking Ref</p>
                      <p className="font-medium font-mono">{booking.bookingReference}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Check-in</p>
                      <p className="font-medium">{booking.checkInDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Nights/Rooms</p>
                      <p className="font-medium">{booking.numberOfNights}N / {booking.numberOfRooms}R</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-medium text-green-600">₹{booking.totalAmount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">UTR Number</p>
                      <p className="font-medium font-mono">{booking.utrNumber || <span className="text-muted-foreground italic">Not submitted</span>}</p>
                    </div>
                  </div>
                  
                  {booking.paymentScreenshot && (
                    <div className="pt-4 border-t">
                      <p className="text-muted-foreground text-sm mb-2">Payment Screenshot</p>
                      <Dialog>
                        <DialogTrigger asChild>
                          <div className="inline-flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover-elevate">
                            <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white">
                              <img 
                                src={booking.paymentScreenshot} 
                                alt="Payment Screenshot" 
                                className="w-full h-full object-cover"
                                data-testid={`img-screenshot-hotel-${booking.id}`}
                              />
                            </div>
                            <div className="flex items-center gap-1 text-sm text-primary">
                              <ExternalLink className="w-4 h-4" />
                              View Full Image
                            </div>
                          </div>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Payment Screenshot - {booking.bookingReference}</DialogTitle>
                          </DialogHeader>
                          <div className="flex items-center justify-center p-4">
                            <img 
                              src={booking.paymentScreenshot} 
                              alt="Payment Screenshot" 
                              className="max-w-full max-h-[70vh] object-contain rounded-lg"
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                  
                  {booking.paymentStatus === "paid" && booking.status === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-yellow-600 mr-auto">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Payment submitted - verify UTR and confirm</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 border-red-600"
                        onClick={() => updateHotelStatusMutation.mutate({ id: booking.id, status: "rejected", paymentStatus: "failed" })}
                        disabled={updateHotelStatusMutation.isPending}
                        data-testid={`button-reject-hotel-${booking.id}`}
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-green-600"
                        onClick={() => updateHotelStatusMutation.mutate({ id: booking.id, status: "confirmed", paymentStatus: "verified" })}
                        disabled={updateHotelStatusMutation.isPending}
                        data-testid={`button-confirm-hotel-${booking.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" /> Confirm Booking
                      </Button>
                    </div>
                  )}
                  
                  {booking.status === "pending" && booking.paymentStatus === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-muted-foreground mr-auto">
                        <CreditCard className="w-4 h-4" />
                        <span className="text-sm">Waiting for customer payment</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {hotelBookings.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No hotel bookings yet</div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="car" className="space-y-4 mt-4">
          <div className="grid gap-4">
            {carBookings.map((booking: any) => (
              <Card key={booking.id} data-testid={`card-car-booking-${booking.id}`} className={booking.paymentStatus === "paid" && booking.status === "pending" ? "border-yellow-500 border-2" : ""}>
                <CardHeader>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <CardTitle>{booking.passengerName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{booking.passengerEmail} | {booking.passengerPhone}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {getStatusBadge(booking.status)}
                      {getPaymentBadge(booking.paymentStatus)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-muted-foreground">Booking Ref</p>
                      <p className="font-medium font-mono">{booking.bookingReference}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Pickup Date</p>
                      <p className="font-medium">{booking.pickupDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Route</p>
                      <p className="font-medium text-xs">{booking.pickupLocation} → {booking.dropLocation}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Trip Type</p>
                      <p className="font-medium capitalize">{booking.tripType?.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Amount</p>
                      <p className="font-medium text-green-600">₹{booking.totalAmount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">UTR Number</p>
                      <p className="font-medium font-mono">{booking.utrNumber || <span className="text-muted-foreground italic">Not submitted</span>}</p>
                    </div>
                  </div>
                  
                  {booking.paymentScreenshot && (
                    <div className="pt-4 border-t">
                      <p className="text-muted-foreground text-sm mb-2">Payment Screenshot</p>
                      <Dialog>
                        <DialogTrigger asChild>
                          <div className="inline-flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover-elevate">
                            <div className="w-16 h-16 rounded-lg overflow-hidden border bg-white">
                              <img 
                                src={booking.paymentScreenshot} 
                                alt="Payment Screenshot" 
                                className="w-full h-full object-cover"
                                data-testid={`img-screenshot-car-${booking.id}`}
                              />
                            </div>
                            <div className="flex items-center gap-1 text-sm text-primary">
                              <ExternalLink className="w-4 h-4" />
                              View Full Image
                            </div>
                          </div>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Payment Screenshot - {booking.bookingReference}</DialogTitle>
                          </DialogHeader>
                          <div className="flex items-center justify-center p-4">
                            <img 
                              src={booking.paymentScreenshot} 
                              alt="Payment Screenshot" 
                              className="max-w-full max-h-[70vh] object-contain rounded-lg"
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                  
                  {booking.paymentStatus === "paid" && booking.status === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-yellow-600 mr-auto">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">Payment submitted - verify UTR and confirm</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 border-red-600"
                        onClick={() => updateCarStatusMutation.mutate({ id: booking.id, status: "rejected", paymentStatus: "failed" })}
                        disabled={updateCarStatusMutation.isPending}
                        data-testid={`button-reject-car-${booking.id}`}
                      >
                        <X className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-green-600"
                        onClick={() => updateCarStatusMutation.mutate({ id: booking.id, status: "confirmed", paymentStatus: "verified" })}
                        disabled={updateCarStatusMutation.isPending}
                        data-testid={`button-confirm-car-${booking.id}`}
                      >
                        <Check className="w-4 h-4 mr-1" /> Confirm Booking
                      </Button>
                    </div>
                  )}
                  
                  {booking.status === "pending" && booking.paymentStatus === "pending" && (
                    <div className="flex gap-2 pt-4 border-t">
                      <div className="flex items-center gap-2 text-muted-foreground mr-auto">
                        <CreditCard className="w-4 h-4" />
                        <span className="text-sm">Waiting for customer payment</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {carBookings.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No car bookings yet</div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
