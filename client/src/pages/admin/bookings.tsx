import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function AdminBookings() {
  const { data: allBookings, isLoading } = useQuery({
    queryKey: ['/api/admin/all-bookings'],
    queryFn: async () => {
      const res = await fetch('/api/admin/all-bookings');
      return res.json();
    },
  });

  const busBookings = allBookings?.busBookings || [];
  const hotelBookings = allBookings?.hotelBookings || [];

  if (isLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Bookings Management</h1>
      
      <Tabs defaultValue="bus" className="w-full">
        <TabsList>
          <TabsTrigger value="bus" data-testid="tab-bus-bookings">
            Bus Bookings ({busBookings.length})
          </TabsTrigger>
          <TabsTrigger value="hotel" data-testid="tab-hotel-bookings">
            Hotel Bookings ({hotelBookings.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="bus" className="space-y-4 mt-4">
          <div className="grid gap-4">
            {busBookings.map((booking: any) => (
              <Card key={booking.id} data-testid={`card-bus-booking-${booking.id}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{booking.passengerName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{booking.passengerEmail}</p>
                    </div>
                    <Badge data-testid={`badge-status-${booking.id}`}>{booking.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Booking Ref</p>
                      <p className="font-medium">{booking.bookingReference}</p>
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
                      <p className="font-medium">₹{booking.totalAmount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="hotel" className="space-y-4 mt-4">
          <div className="grid gap-4">
            {hotelBookings.map((booking: any) => (
              <Card key={booking.id} data-testid={`card-hotel-booking-${booking.id}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{booking.guestName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{booking.guestEmail}</p>
                    </div>
                    <Badge data-testid={`badge-status-${booking.id}`}>{booking.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Booking Ref</p>
                      <p className="font-medium">{booking.bookingReference}</p>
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
                      <p className="font-medium">₹{booking.totalAmount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
