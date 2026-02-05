import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Car } from "lucide-react";
import type { Car as CarType } from "@shared/schema";

export default function AdminCars() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<CarType | null>(null);
  const [formData, setFormData] = useState({
    operatorName: "",
    carModel: "",
    carType: "sedan",
    seatingCapacity: "4",
    pricePerKm: "",
    baseFare: "",
    acType: "AC",
    fuelType: "Petrol",
    driverIncluded: true,
    isAvailable: true,
    rating: "4"
  });

  const { data: cars = [], isLoading } = useQuery<CarType[]>({
    queryKey: ['/api/admin/cars'],
    queryFn: async () => {
      const res = await fetch('/api/admin/cars', {
        credentials: 'include'
      });
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/cars", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({ title: "Success", description: "Car added successfully" });
      setIsDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => 
      apiRequest("PUT", `/api/admin/cars/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({ title: "Success", description: "Car updated successfully" });
      setIsDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/cars/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({ title: "Success", description: "Car deleted successfully" });
    }
  });

  const resetForm = () => {
    setFormData({
      operatorName: "",
      carModel: "",
      carType: "sedan",
      seatingCapacity: "4",
      pricePerKm: "",
      baseFare: "",
      acType: "AC",
      fuelType: "Petrol",
      driverIncluded: true,
      isAvailable: true,
      rating: "4"
    });
    setEditingCar(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      operatorName: formData.operatorName,
      carModel: formData.carModel,
      carType: formData.carType,
      seatingCapacity: parseInt(formData.seatingCapacity),
      pricePerKm: parseInt(formData.pricePerKm),
      baseFare: parseInt(formData.baseFare),
      acType: formData.acType,
      fuelType: formData.fuelType,
      driverIncluded: formData.driverIncluded,
      isAvailable: formData.isAvailable,
      rating: parseInt(formData.rating),
      features: ["GPS", "Music System", "First Aid Kit"],
      images: []
    };

    if (editingCar) {
      updateMutation.mutate({ id: editingCar.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (car: CarType) => {
    setEditingCar(car);
    setFormData({
      operatorName: car.operatorName,
      carModel: car.carModel,
      carType: car.carType,
      seatingCapacity: car.seatingCapacity.toString(),
      pricePerKm: car.pricePerKm.toString(),
      baseFare: car.baseFare.toString(),
      acType: car.acType,
      fuelType: car.fuelType,
      driverIncluded: car.driverIncluded,
      isAvailable: car.isAvailable,
      rating: car.rating.toString()
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Car Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-car">
              <Plus className="mr-2 h-4 w-4" /> Add Car
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCar ? "Edit Car" : "Add New Car"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="operatorName">Operator Name</Label>
                  <Input id="operatorName" data-testid="input-operator-name" value={formData.operatorName} onChange={(e) => setFormData({...formData, operatorName: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="carModel">Car Model</Label>
                  <Input id="carModel" data-testid="input-car-model" value={formData.carModel} onChange={(e) => setFormData({...formData, carModel: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="carType">Car Type</Label>
                  <Select value={formData.carType} onValueChange={(v) => setFormData({...formData, carType: v})}>
                    <SelectTrigger data-testid="select-car-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedan">Sedan</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="hatchback">Hatchback</SelectItem>
                      <SelectItem value="tempo_traveller">Tempo Traveller</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="seatingCapacity">Seating Capacity</Label>
                  <Select value={formData.seatingCapacity} onValueChange={(v) => setFormData({...formData, seatingCapacity: v})}>
                    <SelectTrigger data-testid="select-seating">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4">4 Seats</SelectItem>
                      <SelectItem value="5">5 Seats</SelectItem>
                      <SelectItem value="6">6 Seats</SelectItem>
                      <SelectItem value="7">7 Seats</SelectItem>
                      <SelectItem value="8">8 Seats</SelectItem>
                      <SelectItem value="12">12 Seats</SelectItem>
                      <SelectItem value="16">16 Seats</SelectItem>
                      <SelectItem value="20">20 Seats</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="baseFare">Base Fare (₹)</Label>
                  <Input id="baseFare" type="number" data-testid="input-base-fare" value={formData.baseFare} onChange={(e) => setFormData({...formData, baseFare: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="pricePerKm">Price Per Km (₹)</Label>
                  <Input id="pricePerKm" type="number" data-testid="input-price-per-km" value={formData.pricePerKm} onChange={(e) => setFormData({...formData, pricePerKm: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="acType">AC Type</Label>
                  <Select value={formData.acType} onValueChange={(v) => setFormData({...formData, acType: v})}>
                    <SelectTrigger data-testid="select-ac-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AC">AC</SelectItem>
                      <SelectItem value="Non-AC">Non-AC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="fuelType">Fuel Type</Label>
                  <Select value={formData.fuelType} onValueChange={(v) => setFormData({...formData, fuelType: v})}>
                    <SelectTrigger data-testid="select-fuel-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Petrol">Petrol</SelectItem>
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="CNG">CNG</SelectItem>
                      <SelectItem value="Electric">Electric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="rating">Rating</Label>
                  <Input id="rating" type="number" min="1" max="5" data-testid="input-rating" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} required />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch id="driverIncluded" checked={formData.driverIncluded} onCheckedChange={(v) => setFormData({...formData, driverIncluded: v})} data-testid="switch-driver-included" />
                    <Label htmlFor="driverIncluded">Driver Included</Label>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="isAvailable" checked={formData.isAvailable} onCheckedChange={(v) => setFormData({...formData, isAvailable: v})} data-testid="switch-available" />
                  <Label htmlFor="isAvailable">Available</Label>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>Cancel</Button>
                <Button type="submit" data-testid="button-submit-car">{editingCar ? "Update" : "Add"} Car</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? <div>Loading...</div> : cars.length === 0 ? (
        <div className="text-center py-16">
          <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold mb-2">No Cars Added</h2>
          <p className="text-muted-foreground text-sm mb-4">
            Add your first car to start accepting bookings
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {cars.map((car) => (
            <Card key={car.id} data-testid={`card-car-${car.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{car.carModel}</CardTitle>
                    <p className="text-sm text-muted-foreground">{car.operatorName} • {car.carType.replace('_', ' ')}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-car-${car.id}`} onClick={() => handleEdit(car)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-car-${car.id}`} onClick={() => {
                      if (confirm("Delete this car?")) deleteMutation.mutate(car.id);
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Seats</p>
                    <p className="font-medium">{car.seatingCapacity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Base Fare</p>
                    <p className="font-medium">₹{car.baseFare}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Per Km</p>
                    <p className="font-medium">₹{car.pricePerKm}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Rating</p>
                    <p className="font-medium">{car.rating}/5</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <p className={`font-medium ${car.isAvailable ? 'text-green-600' : 'text-red-600'}`}>
                      {car.isAvailable ? 'Available' : 'Unavailable'}
                    </p>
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
