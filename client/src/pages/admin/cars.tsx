import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Car, Users, Star, Fuel, Wind, MapPin, IndianRupee, CheckCircle, XCircle, Loader2 } from "lucide-react";
import type { Car as CarType } from "@shared/schema";

export default function AdminCars() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<CarType | null>(null);
  const [formData, setFormData] = useState({
    operatorName: "",
    operatorPhone: "",
    carModel: "",
    carNumber: "",
    carType: "sedan",
    seatingCapacity: "4",
    pricePerKm: "",
    baseFare: "",
    acType: "AC",
    fuelType: "Petrol",
    driverIncluded: true,
    isAvailable: true,
    rating: "4",
    features: "GPS, Music System, First Aid Kit"
  });

  const { data: cars = [], isLoading } = useQuery<CarType[]>({
    queryKey: ['/api/admin/cars'],
    queryFn: async () => {
      const res = await fetch('/api/admin/cars', {
        credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to fetch cars');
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
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to add car", variant: "destructive" });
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
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update car", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/cars/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      toast({ title: "Success", description: "Car deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete car", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData({
      operatorName: "",
      operatorPhone: "",
      carModel: "",
      carNumber: "",
      carType: "sedan",
      seatingCapacity: "4",
      pricePerKm: "",
      baseFare: "",
      acType: "AC",
      fuelType: "Petrol",
      driverIncluded: true,
      isAvailable: true,
      rating: "4",
      features: "GPS, Music System, First Aid Kit"
    });
    setEditingCar(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.operatorName || !formData.carModel || !formData.baseFare || !formData.pricePerKm) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    const featuresArray = formData.features.split(',').map(f => f.trim()).filter(f => f);
    
    const data = {
      operatorName: formData.operatorName,
      operatorPhone: formData.operatorPhone || undefined,
      carModel: formData.carModel,
      carNumber: formData.carNumber || undefined,
      carType: formData.carType,
      seatingCapacity: parseInt(formData.seatingCapacity),
      pricePerKm: parseInt(formData.pricePerKm),
      baseFare: parseInt(formData.baseFare),
      acType: formData.acType,
      fuelType: formData.fuelType,
      driverIncluded: formData.driverIncluded,
      isAvailable: formData.isAvailable,
      rating: parseInt(formData.rating),
      features: featuresArray,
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
      operatorPhone: (car as any).operatorPhone || "",
      carModel: car.carModel,
      carNumber: (car as any).carNumber || "",
      carType: car.carType,
      seatingCapacity: car.seatingCapacity.toString(),
      pricePerKm: car.pricePerKm.toString(),
      baseFare: car.baseFare.toString(),
      acType: car.acType,
      fuelType: car.fuelType,
      driverIncluded: car.driverIncluded,
      isAvailable: car.isAvailable,
      rating: car.rating.toString(),
      features: car.features?.join(', ') || ""
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const getCarTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      sedan: "Sedan",
      suv: "SUV",
      hatchback: "Hatchback",
      tempo_traveller: "Tempo Traveller"
    };
    return labels[type] || type;
  };

  const totalCars = cars.length;
  const availableCars = cars.filter(c => c.isAvailable).length;
  const unavailableCars = totalCars - availableCars;
  const avgRating = totalCars > 0 ? (cars.reduce((acc, c) => acc + c.rating, 0) / totalCars).toFixed(1) : "0";

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Car Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your rental car fleet</p>
        </div>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="operatorName">Operator Name *</Label>
                  <Input 
                    id="operatorName" 
                    data-testid="input-operator-name" 
                    value={formData.operatorName} 
                    onChange={(e) => setFormData({...formData, operatorName: e.target.value})} 
                    placeholder="Enter operator name"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="operatorPhone">Operator Phone</Label>
                  <Input 
                    id="operatorPhone" 
                    data-testid="input-operator-phone" 
                    value={formData.operatorPhone} 
                    onChange={(e) => setFormData({...formData, operatorPhone: e.target.value})} 
                    placeholder="9876543210"
                  />
                </div>
                <div>
                  <Label htmlFor="carModel">Car Model *</Label>
                  <Input 
                    id="carModel" 
                    data-testid="input-car-model" 
                    value={formData.carModel} 
                    onChange={(e) => setFormData({...formData, carModel: e.target.value})} 
                    placeholder="Swift Dzire, Innova, etc."
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="carNumber">Car Number</Label>
                  <Input 
                    id="carNumber" 
                    data-testid="input-car-number" 
                    value={formData.carNumber} 
                    onChange={(e) => setFormData({...formData, carNumber: e.target.value})} 
                    placeholder="RJ 14 AB 1234"
                  />
                </div>
                <div>
                  <Label htmlFor="carType">Car Type *</Label>
                  <Select value={formData.carType} onValueChange={(v) => setFormData({...formData, carType: v})}>
                    <SelectTrigger data-testid="select-car-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hatchback">Hatchback</SelectItem>
                      <SelectItem value="sedan">Sedan</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="tempo_traveller">Tempo Traveller</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="seatingCapacity">Seating Capacity *</Label>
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
                  <Label htmlFor="baseFare">Base Fare (₹) *</Label>
                  <Input 
                    id="baseFare" 
                    type="number" 
                    data-testid="input-base-fare" 
                    value={formData.baseFare} 
                    onChange={(e) => setFormData({...formData, baseFare: e.target.value})} 
                    placeholder="500"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="pricePerKm">Price Per Km (₹) *</Label>
                  <Input 
                    id="pricePerKm" 
                    type="number" 
                    data-testid="input-price-per-km" 
                    value={formData.pricePerKm} 
                    onChange={(e) => setFormData({...formData, pricePerKm: e.target.value})} 
                    placeholder="12"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="acType">AC Type *</Label>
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
                  <Label htmlFor="fuelType">Fuel Type *</Label>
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
                  <Label htmlFor="rating">Rating (1-5) *</Label>
                  <Select value={formData.rating} onValueChange={(v) => setFormData({...formData, rating: v})}>
                    <SelectTrigger data-testid="select-rating">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Star</SelectItem>
                      <SelectItem value="2">2 Stars</SelectItem>
                      <SelectItem value="3">3 Stars</SelectItem>
                      <SelectItem value="4">4 Stars</SelectItem>
                      <SelectItem value="5">5 Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <Switch 
                      id="driverIncluded" 
                      checked={formData.driverIncluded} 
                      onCheckedChange={(v) => setFormData({...formData, driverIncluded: v})} 
                      data-testid="switch-driver-included" 
                    />
                    <Label htmlFor="driverIncluded">Driver Included</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch 
                      id="isAvailable" 
                      checked={formData.isAvailable} 
                      onCheckedChange={(v) => setFormData({...formData, isAvailable: v})} 
                      data-testid="switch-available" 
                    />
                    <Label htmlFor="isAvailable">Available for Booking</Label>
                  </div>
                </div>
              </div>
              
              <div>
                <Label htmlFor="features">Features (comma separated)</Label>
                <Textarea 
                  id="features"
                  data-testid="input-features"
                  value={formData.features}
                  onChange={(e) => setFormData({...formData, features: e.target.value})}
                  placeholder="GPS, Music System, First Aid Kit, USB Charger, Bluetooth"
                  className="min-h-[80px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => { setIsDialogOpen(false); resetForm(); }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  data-testid="button-submit-car"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {editingCar ? "Update" : "Add"} Car
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Cars</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" />
              {totalCars}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Available</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              {availableCars}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Unavailable</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-500" />
              {unavailableCars}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Rating</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              {avgRating}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : cars.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="text-center py-16">
            <Car className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">No Cars Added</h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Add your first car to start accepting rental bookings. You can add sedans, SUVs, hatchbacks, or tempo travellers.
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Your First Car
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {cars.map((car) => (
            <Card key={car.id} data-testid={`card-car-${car.id}`} className={!car.isAvailable ? "opacity-60" : ""}>
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-lg">{car.carModel}</CardTitle>
                      <Badge variant={car.isAvailable ? "default" : "secondary"} className={car.isAvailable ? "bg-green-500" : ""}>
                        {car.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      {car.operatorName} • {getCarTypeLabel(car.carType)}
                      {(car as any).carNumber && ` • ${(car as any).carNumber}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      data-testid={`button-edit-car-${car.id}`} 
                      onClick={() => handleEdit(car)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      data-testid={`button-delete-car-${car.id}`} 
                      onClick={() => handleDelete(car.id, car.carModel)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Seats</p>
                      <p className="font-medium">{car.seatingCapacity}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Base Fare</p>
                      <p className="font-medium">₹{car.baseFare}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Per Km</p>
                      <p className="font-medium">₹{car.pricePerKm}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wind className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">AC Type</p>
                      <p className="font-medium">{car.acType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Fuel className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Fuel</p>
                      <p className="font-medium">{car.fuelType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <div>
                      <p className="text-muted-foreground text-xs">Rating</p>
                      <p className="font-medium">{car.rating}/5</p>
                    </div>
                  </div>
                </div>

                {/* Features */}
                {car.features && car.features.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Features</p>
                    <div className="flex flex-wrap gap-1">
                      {car.features.map((feature, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Driver info */}
                {car.driverIncluded && (
                  <div className="mt-3">
                    <Badge variant="secondary" className="text-xs">
                      <Users className="h-3 w-3 mr-1" />
                      Driver Included
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
