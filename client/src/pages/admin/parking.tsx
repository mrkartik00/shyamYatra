import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, MapPin, Navigation, QrCode, Loader2, Upload, ArrowUp, ArrowDown } from "lucide-react";
import type { ParkingArea } from "@shared/schema";

const BG_COLOR_OPTIONS = [
  { value: "yellow", label: "Yellow", class: "bg-yellow-100" },
  { value: "green", label: "Green", class: "bg-green-100" },
  { value: "pink", label: "Pink", class: "bg-pink-100" },
  { value: "blue", label: "Blue", class: "bg-blue-100" },
  { value: "orange", label: "Orange", class: "bg-orange-100" },
  { value: "purple", label: "Purple", class: "bg-purple-100" },
];

const defaultForm = {
  name: "",
  nameHi: "",
  route: "",
  routeHi: "",
  status: "active",
  spotsLeft: 0,
  qrImageUrl: "",
  mapUrl: "",
  bgColor: "yellow",
  sortOrder: 0,
};

export default function AdminParking() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ParkingArea | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: parkingAreas = [], isLoading } = useQuery<ParkingArea[]>({
    queryKey: ["/api/admin/parking"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof defaultForm) => apiRequest("POST", "/api/admin/parking", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/parking"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parking"] });
      toast({ title: "Parking area added successfully" });
      resetForm();
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof defaultForm> }) =>
      apiRequest("PUT", `/api/admin/parking/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/parking"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parking"] });
      toast({ title: "Parking area updated successfully" });
      resetForm();
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/parking/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/parking"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parking"] });
      toast({ title: "Parking area deleted" });
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const resetForm = () => {
    setDialogOpen(false);
    setEditing(null);
    setForm(defaultForm);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...defaultForm, sortOrder: parkingAreas.length });
    setDialogOpen(true);
  };

  const openEdit = (area: ParkingArea) => {
    setEditing(area);
    setForm({
      name: area.name,
      nameHi: area.nameHi,
      route: area.route,
      routeHi: area.routeHi,
      status: area.status,
      spotsLeft: area.spotsLeft,
      qrImageUrl: area.qrImageUrl || "",
      mapUrl: area.mapUrl,
      bgColor: area.bgColor,
      sortOrder: area.sortOrder,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setForm((prev) => ({ ...prev, qrImageUrl: data.url }));
      toast({ title: "QR image uploaded" });
    } catch (error: any) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const moveOrder = async (area: ParkingArea, direction: "up" | "down") => {
    const sorted = [...parkingAreas].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((a) => a.id === area.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    await apiRequest("PUT", `/api/admin/parking/${area.id}`, { sortOrder: sorted[swapIdx].sortOrder });
    await apiRequest("PUT", `/api/admin/parking/${sorted[swapIdx].id}`, { sortOrder: area.sortOrder });
    queryClient.invalidateQueries({ queryKey: ["/api/admin/parking"] });
    queryClient.invalidateQueries({ queryKey: ["/api/parking"] });
  };

  const getBgPreview = (color: string) => {
    const map: Record<string, string> = {
      yellow: "bg-yellow-100 dark:bg-yellow-950/30",
      green: "bg-green-100 dark:bg-green-950/30",
      pink: "bg-pink-100 dark:bg-pink-950/30",
      blue: "bg-blue-100 dark:bg-blue-950/30",
      orange: "bg-orange-100 dark:bg-orange-950/30",
      purple: "bg-purple-100 dark:bg-purple-950/30",
    };
    return map[color] || map.yellow;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-admin-parking-title">
            <MapPin className="h-6 w-6 text-primary" />
            Parking Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add and manage parking areas with QR codes and Google Maps navigation links
          </p>
        </div>
        <Button onClick={openCreate} data-testid="button-add-parking">
          <Plus className="h-4 w-4 mr-1" />
          Add Parking Area
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-dashed">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-2xl font-bold" data-testid="text-total-parking">{parkingAreas.length}</p>
            <p className="text-sm text-muted-foreground">Total Areas</p>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-2xl font-bold text-green-600" data-testid="text-active-parking">
              {parkingAreas.filter((a) => a.status === "active").length}
            </p>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-2xl font-bold" data-testid="text-total-spots">
              {parkingAreas.reduce((sum, a) => sum + a.spotsLeft, 0).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Total Spots</p>
          </CardContent>
        </Card>
      </div>

      {parkingAreas.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Parking Areas Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add parking areas with navigation QR codes for pilgrims
            </p>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" />
              Add First Parking Area
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {[...parkingAreas].sort((a, b) => a.sortOrder - b.sortOrder).map((area, idx) => (
            <Card key={area.id} className={getBgPreview(area.bgColor)} data-testid={`card-admin-parking-${area.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-2 sm:w-10 flex-shrink-0">
                    <div className="flex flex-col gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => moveOrder(area, "up")}
                        disabled={idx === 0}
                        data-testid={`button-move-up-${area.id}`}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => moveOrder(area, "down")}
                        disabled={idx === parkingAreas.length - 1}
                        data-testid={`button-move-down-${area.id}`}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {area.qrImageUrl && (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-md overflow-hidden border bg-white flex-shrink-0">
                      <img src={area.qrImageUrl} alt="QR" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base">{area.name}</h3>
                      <Badge
                        variant={area.status === "active" ? "default" : "secondary"}
                        className={area.status === "active" ? "bg-green-600 text-white" : ""}
                      >
                        {area.status === "active" ? "ACTIVE" : "FULL"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{area.nameHi}</p>
                    <p className="text-sm">{area.route}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      <span>{area.spotsLeft.toLocaleString()} spots</span>
                      {area.mapUrl && (
                        <a
                          href={area.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:underline"
                        >
                          <Navigation className="h-3 w-3" />
                          Maps
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button size="icon" variant="outline" onClick={() => openEdit(area)} data-testid={`button-edit-parking-${area.id}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="text-destructive"
                      onClick={() => {
                        if (confirm(`Delete "${area.name}"?`)) deleteMutation.mutate(area.id);
                      }}
                      data-testid={`button-delete-parking-${area.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Parking Area" : "Add Parking Area"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name (English)</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="52 Bigha Parking"
                  required
                  data-testid="input-parking-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nameHi">Name (Hindi)</Label>
                <Input
                  id="nameHi"
                  value={form.nameHi}
                  onChange={(e) => setForm((p) => ({ ...p, nameHi: e.target.value }))}
                  placeholder="52 बीगा पार्किंग"
                  required
                  data-testid="input-parking-name-hi"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="route">Route / Direction (English)</Label>
              <Input
                id="route"
                value={form.route}
                onChange={(e) => setForm((p) => ({ ...p, route: e.target.value }))}
                placeholder="For pilgrims coming from Jaipur & Reengus"
                required
                data-testid="input-parking-route"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="routeHi">Route / Direction (Hindi)</Label>
              <Input
                id="routeHi"
                value={form.routeHi}
                onChange={(e) => setForm((p) => ({ ...p, routeHi: e.target.value }))}
                placeholder="जयपुर और रींगस से आने वाले यात्रियों के लिए"
                required
                data-testid="input-parking-route-hi"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
                  <SelectTrigger data-testid="select-parking-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="full">Full</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="spotsLeft">Spots Left</Label>
                <Input
                  id="spotsLeft"
                  type="number"
                  min={0}
                  value={form.spotsLeft}
                  onChange={(e) => setForm((p) => ({ ...p, spotsLeft: parseInt(e.target.value) || 0 }))}
                  data-testid="input-parking-spots"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bgColor">Card Color</Label>
                <Select value={form.bgColor} onValueChange={(v) => setForm((p) => ({ ...p, bgColor: v }))}>
                  <SelectTrigger data-testid="select-parking-color">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BG_COLOR_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${opt.class}`} />
                          {opt.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mapUrl">Google Maps URL</Label>
              <Input
                id="mapUrl"
                value={form.mapUrl}
                onChange={(e) => setForm((p) => ({ ...p, mapUrl: e.target.value }))}
                placeholder="https://maps.google.com/?q=27.5957,75.2854"
                required
                data-testid="input-parking-map-url"
              />
            </div>

            <div className="space-y-2">
              <Label>QR Code Image</Label>
              <div className="flex items-center gap-3">
                <Input
                  value={form.qrImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, qrImageUrl: e.target.value }))}
                  placeholder="Image URL or upload"
                  className="flex-1"
                  data-testid="input-parking-qr-url"
                />
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  data-testid="button-upload-qr"
                >
                  {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                </Button>
              </div>
              {form.qrImageUrl && (
                <div className="mt-2 w-24 h-24 rounded-md overflow-hidden border bg-white">
                  <img src={form.qrImageUrl} alt="QR Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={resetForm} data-testid="button-cancel-parking">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-parking"
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                )}
                {editing ? "Update" : "Add"} Parking Area
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
