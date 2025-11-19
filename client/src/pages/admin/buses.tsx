import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { Bus } from "@shared/schema";

export default function AdminBuses() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [formData, setFormData] = useState({
    operatorName: "",
    busType: "",
    fromCity: "",
    toCity: "",
    departureTime: "",
    arrivalTime: "",
    duration: "",
    fare: "",
    totalSeats: "",
    availableSeats: "",
    rating: "4"
  });

  const { data: buses = [], isLoading } = useQuery<Bus[]>({
    queryKey: ['/api/buses'],
    queryFn: async () => {
      const res = await fetch('/api/buses');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/buses", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/buses'] });
      toast({ title: "Success", description: "Bus added successfully" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => 
      apiRequest("PUT", `/api/admin/buses/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/buses'] });
      toast({ title: "Success", description: "Bus updated successfully" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/buses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/buses'] });
      toast({ title: "Success", description: "Bus deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData({
      operatorName: "",
      busType: "",
      fromCity: "",
      toCity: "",
      departureTime: "",
      arrivalTime: "",
      duration: "",
      fare: "",
      totalSeats: "",
      availableSeats: "",
      rating: "4"
    });
    setEditingBus(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      fare: parseInt(formData.fare),
      totalSeats: parseInt(formData.totalSeats),
      availableSeats: parseInt(formData.availableSeats),
      rating: parseInt(formData.rating),
      amenities: ["WiFi", "AC"]
    };

    if (editingBus) {
      updateMutation.mutate({ id: editingBus.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus);
    setFormData({
      operatorName: bus.operatorName,
      busType: bus.busType,
      fromCity: bus.fromCity,
      toCity: bus.toCity,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      duration: bus.duration,
      fare: bus.fare.toString(),
      totalSeats: bus.totalSeats.toString(),
      availableSeats: bus.availableSeats.toString(),
      rating: bus.rating.toString()
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this bus?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Bus Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-bus">
              <Plus className="mr-2 h-4 w-4" /> Add Bus
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBus ? "Edit Bus" : "Add New Bus"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="operatorName">Operator Name</Label>
                  <Input
                    id="operatorName"
                    data-testid="input-operator-name"
                    value={formData.operatorName}
                    onChange={(e) => setFormData({...formData, operatorName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="busType">Bus Type</Label>
                  <Input
                    id="busType"
                    data-testid="input-bus-type"
                    value={formData.busType}
                    onChange={(e) => setFormData({...formData, busType: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="fromCity">From City</Label>
                  <Input
                    id="fromCity"
                    data-testid="input-from-city"
                    value={formData.fromCity}
                    onChange={(e) => setFormData({...formData, fromCity: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="toCity">To City</Label>
                  <Input
                    id="toCity"
                    data-testid="input-to-city"
                    value={formData.toCity}
                    onChange={(e) => setFormData({...formData, toCity: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="departureTime">Departure Time</Label>
                  <Input
                    id="departureTime"
                    data-testid="input-departure-time"
                    value={formData.departureTime}
                    onChange={(e) => setFormData({...formData, departureTime: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="arrivalTime">Arrival Time</Label>
                  <Input
                    id="arrivalTime"
                    data-testid="input-arrival-time"
                    value={formData.arrivalTime}
                    onChange={(e) => setFormData({...formData, arrivalTime: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duration</Label>
                  <Input
                    id="duration"
                    data-testid="input-duration"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="fare">Fare (₹)</Label>
                  <Input
                    id="fare"
                    type="number"
                    data-testid="input-fare"
                    value={formData.fare}
                    onChange={(e) => setFormData({...formData, fare: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="totalSeats">Total Seats</Label>
                  <Input
                    id="totalSeats"
                    type="number"
                    data-testid="input-total-seats"
                    value={formData.totalSeats}
                    onChange={(e) => setFormData({...formData, totalSeats: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="availableSeats">Available Seats</Label>
                  <Input
                    id="availableSeats"
                    type="number"
                    data-testid="input-available-seats"
                    value={formData.availableSeats}
                    onChange={(e) => setFormData({...formData, availableSeats: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}>
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-bus" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingBus ? "Update" : "Add"} Bus
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid gap-4">
          {buses.map((bus) => (
            <Card key={bus.id} data-testid={`card-bus-${bus.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{bus.operatorName}</CardTitle>
                    <p className="text-sm text-muted-foreground">{bus.busType}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      data-testid={`button-edit-bus-${bus.id}`}
                      onClick={() => handleEdit(bus)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      data-testid={`button-delete-bus-${bus.id}`}
                      onClick={() => handleDelete(bus.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Route</p>
                    <p className="font-medium">{bus.fromCity} → {bus.toCity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Departure</p>
                    <p className="font-medium">{bus.departureTime}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Fare</p>
                    <p className="font-medium">₹{bus.fare}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Available Seats</p>
                    <p className="font-medium">{bus.availableSeats}/{bus.totalSeats}</p>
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
