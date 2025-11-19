import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { Hotel } from "@shared/schema";

export default function AdminHotels() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    distanceFromTemple: "",
    rating: "4",
    pricePerNight: "",
    description: "",
    totalRooms: "",
    availableRooms: ""
  });

  const { data: hotels = [], isLoading } = useQuery<Hotel[]>({
    queryKey: ['/api/hotels'],
    queryFn: async () => {
      const res = await fetch('/api/hotels');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/hotels", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotels'] });
      toast({ title: "Success", description: "Hotel added successfully" });
      setIsDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => 
      apiRequest("PUT", `/api/admin/hotels/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotels'] });
      toast({ title: "Success", description: "Hotel updated successfully" });
      setIsDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/hotels/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotels'] });
      toast({ title: "Success", description: "Hotel deleted successfully" });
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      location: "",
      distanceFromTemple: "",
      rating: "4",
      pricePerNight: "",
      description: "",
      totalRooms: "",
      availableRooms: ""
    });
    setEditingHotel(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      rating: parseInt(formData.rating),
      pricePerNight: parseInt(formData.pricePerNight),
      totalRooms: parseInt(formData.totalRooms),
      availableRooms: parseInt(formData.availableRooms),
      roomTypes: ["Deluxe", "Suite"],
      amenities: ["WiFi", "AC", "Restaurant"],
      images: ["hotel.jpg"]
    };

    if (editingHotel) {
      updateMutation.mutate({ id: editingHotel.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setFormData({
      name: hotel.name,
      location: hotel.location,
      distanceFromTemple: hotel.distanceFromTemple,
      rating: hotel.rating.toString(),
      pricePerNight: hotel.pricePerNight.toString(),
      description: hotel.description,
      totalRooms: hotel.totalRooms.toString(),
      availableRooms: hotel.availableRooms.toString()
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Hotel Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-hotel">
              <Plus className="mr-2 h-4 w-4" /> Add Hotel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingHotel ? "Edit Hotel" : "Add New Hotel"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="name">Hotel Name</Label>
                  <Input id="name" data-testid="input-hotel-name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" data-testid="input-location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="distanceFromTemple">Distance from Temple</Label>
                  <Input id="distanceFromTemple" data-testid="input-distance" value={formData.distanceFromTemple} onChange={(e) => setFormData({...formData, distanceFromTemple: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="pricePerNight">Price Per Night (₹)</Label>
                  <Input id="pricePerNight" type="number" data-testid="input-price" value={formData.pricePerNight} onChange={(e) => setFormData({...formData, pricePerNight: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="rating">Rating</Label>
                  <Input id="rating" type="number" min="1" max="5" data-testid="input-rating" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="totalRooms">Total Rooms</Label>
                  <Input id="totalRooms" type="number" data-testid="input-total-rooms" value={formData.totalRooms} onChange={(e) => setFormData({...formData, totalRooms: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="availableRooms">Available Rooms</Label>
                  <Input id="availableRooms" type="number" data-testid="input-available-rooms" value={formData.availableRooms} onChange={(e) => setFormData({...formData, availableRooms: e.target.value})} required />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" data-testid="input-description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>Cancel</Button>
                <Button type="submit" data-testid="button-submit-hotel">{editingHotel ? "Update" : "Add"} Hotel</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? <div>Loading...</div> : (
        <div className="grid gap-4">
          {hotels.map((hotel) => (
            <Card key={hotel.id} data-testid={`card-hotel-${hotel.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{hotel.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{hotel.location}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-hotel-${hotel.id}`} onClick={() => handleEdit(hotel)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-hotel-${hotel.id}`} onClick={() => {
                      if (confirm("Delete this hotel?")) deleteMutation.mutate(hotel.id);
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Distance</p>
                    <p className="font-medium">{hotel.distanceFromTemple}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Price/Night</p>
                    <p className="font-medium">₹{hotel.pricePerNight}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Rating</p>
                    <p className="font-medium">{hotel.rating}/5</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Available</p>
                    <p className="font-medium">{hotel.availableRooms}/{hotel.totalRooms}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
