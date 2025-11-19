import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bus, Hotel, Calendar, ShoppingBag } from "lucide-react";

export default function AdminDashboard() {
  const { data: buses = [] } = useQuery({
    queryKey: ['/api/buses'],
    queryFn: async () => {
      const res = await fetch('/api/buses');
      return res.json();
    },
  });

  const { data: hotels = [] } = useQuery({
    queryKey: ['/api/hotels'],
    queryFn: async () => {
      const res = await fetch('/api/hotels');
      return res.json();
    },
  });

  const { data: allBookings } = useQuery({
    queryKey: ['/api/admin/all-bookings'],
    queryFn: async () => {
      const res = await fetch('/api/admin/all-bookings');
      return res.json();
    },
  });

  const totalBusBookings = allBookings?.busBookings?.length || 0;
  const totalHotelBookings = allBookings?.hotelBookings?.length || 0;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-buses-count">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Buses</CardTitle>
            <Bus className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-buses-count">{buses.length}</div>
          </CardContent>
        </Card>

        <Card data-testid="card-hotels-count">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Hotels</CardTitle>
            <Hotel className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-hotels-count">{hotels.length}</div>
          </CardContent>
        </Card>

        <Card data-testid="card-bus-bookings-count">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bus Bookings</CardTitle>
            <ShoppingBag className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-bus-bookings-count">{totalBusBookings}</div>
          </CardContent>
        </Card>

        <Card data-testid="card-hotel-bookings-count">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hotel Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-hotel-bookings-count">{totalHotelBookings}</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Welcome to Admin Panel</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Use the sidebar to manage buses, hotels, temple information, and view bookings.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
