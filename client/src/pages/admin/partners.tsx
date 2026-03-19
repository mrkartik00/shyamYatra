import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { 
  Building2, 
  Bus, 
  Car,
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  Video,
  FileText,
  ExternalLink,
  Trash2,
  Eye,
  Users,
  Plus
} from "lucide-react";
import type { PartnerRegistration } from "@shared/schema";

interface PartnerStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  hotels: number;
  buses: number;
}

const emptyForm = {
  businessType: "hotel",
  businessName: "",
  ownerName: "",
  ownerPhone: "",
  ownerEmail: "",
  gstNumber: "",
  businessAddress: "",
  city: "",
  state: "Rajasthan",
  pincode: "",
  latitude: "",
  longitude: "",
  videoUrl: "",
};

export default function PartnersAdmin() {
  const { toast } = useToast();
  const [selectedPartner, setSelectedPartner] = useState<PartnerRegistration | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [adminNotes, setAdminNotes] = useState("");
  const [formData, setFormData] = useState({ ...emptyForm });
  const [editingPartner, setEditingPartner] = useState<PartnerRegistration | null>(null);

  const { data: stats, refetch: refetchStats } = useQuery<PartnerStats>({
    queryKey: ['/api/admin/partner-registrations/stats'],
    refetchInterval: 30000,
  });

  const { data: registrations, isLoading: registrationsLoading, refetch: refetchRegistrations } = useQuery<PartnerRegistration[]>({
    queryKey: ['/api/admin/partner-registrations'],
    refetchInterval: 10000,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyForm) => {
      return apiRequest('POST', '/api/admin/partner-registrations', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations/stats'] });
      setIsAddOpen(false);
      setFormData({ ...emptyForm });
      toast({ title: "Success", description: "Partner registered successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      return apiRequest('PATCH', `/api/admin/partner-registrations/${id}`, { 
        status, 
        adminNotes: notes 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations/stats'] });
      setIsDetailOpen(false);
      setSelectedPartner(null);
      setAdminNotes("");
      toast({ title: "Success", description: "Registration status updated" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/admin/partner-registrations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/partner-registrations/stats'] });
      setIsDetailOpen(false);
      setSelectedPartner(null);
      toast({ title: "Deleted", description: "Registration deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const formatDate = (dateStr: string | Date) => {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    if (type === 'hotel') return <Badge variant="outline" className="border-blue-500 text-blue-700 dark:text-blue-300"><Building2 className="w-3 h-3 mr-1" />Hotel</Badge>;
    if (type === 'car_rental') return <Badge variant="outline" className="border-green-500 text-green-700 dark:text-green-300"><Car className="w-3 h-3 mr-1" />Car Rental</Badge>;
    return <Badge variant="outline" className="border-orange-500 text-orange-700 dark:text-orange-300"><Bus className="w-3 h-3 mr-1" />Bus</Badge>;
  };

  const openGoogleMaps = (lat: string, lng: string) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  const filteredRegistrations = registrations?.filter(reg => {
    if (filterStatus !== 'all' && reg.status !== filterStatus) return false;
    if (filterType !== 'all' && reg.businessType !== filterType) return false;
    return true;
  }) || [];

  const handleApprove = () => {
    if (selectedPartner) {
      updateStatusMutation.mutate({ id: selectedPartner.id, status: 'approved', notes: adminNotes });
    }
  };

  const handleReject = () => {
    if (selectedPartner) {
      updateStatusMutation.mutate({ id: selectedPartner.id, status: 'rejected', notes: adminNotes });
    }
  };

  const handleDelete = () => {
    if (selectedPartner && confirm('Are you sure you want to delete this registration?')) {
      deleteMutation.mutate(selectedPartner.id);
    }
  };

  const handleAddSubmit = () => {
    if (!formData.businessName || !formData.ownerName || !formData.ownerPhone || !formData.businessAddress || !formData.city || !formData.pincode || !formData.latitude || !formData.longitude) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const openAddDialog = () => {
    setEditingPartner(null);
    setFormData({ ...emptyForm });
    setIsAddOpen(true);
  };

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3" data-testid="text-partners-title">
            <Users className="h-8 w-8 text-primary" />
            Partner Registrations
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage hotel, bus & car rental partner registrations
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => { refetchStats(); refetchRegistrations(); }}
            data-testid="button-refresh-partners"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={openAddDialog} data-testid="button-add-partner">
            <Plus className="w-4 h-4 mr-2" />
            Add Partner
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <Card data-testid="card-stat-total">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">{stats?.total || 0}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-pending">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">{stats?.pending || 0}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-approved">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{stats?.approved || 0}</p>
              <p className="text-sm text-muted-foreground">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-rejected">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{stats?.rejected || 0}</p>
              <p className="text-sm text-muted-foreground">Rejected</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-hotels">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{stats?.hotels || 0}</p>
              <p className="text-sm text-muted-foreground">Hotels</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-buses">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{stats?.buses || 0}</p>
              <p className="text-sm text-muted-foreground">Buses</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CardTitle>Registration Requests</CardTitle>
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[140px]" data-testid="select-filter-status">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[140px]" data-testid="select-filter-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="hotel">Hotels</SelectItem>
                  <SelectItem value="bus">Buses</SelectItem>
                  <SelectItem value="car_rental">Car Rental</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {registrationsLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No registrations found
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-4">
                {filteredRegistrations.map((reg) => (
                  <Card key={reg.id} className="hover-elevate cursor-pointer" onClick={() => { setSelectedPartner(reg); setIsDetailOpen(true); setAdminNotes(reg.adminNotes || ""); }} data-testid={`card-registration-${reg.id}`}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            {getTypeBadge(reg.businessType)}
                            {getStatusBadge(reg.status)}
                          </div>
                          <h3 className="font-semibold text-lg">{reg.businessName}</h3>
                          <p className="text-sm text-muted-foreground">{reg.ownerName} | {reg.ownerPhone}</p>
                          <p className="text-sm text-muted-foreground">{reg.city}, {reg.state}</p>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          <p>{formatDate(reg.submittedAt)}</p>
                          <Button variant="ghost" size="sm" className="mt-2" data-testid={`button-view-${reg.id}`}>
                            <Eye className="w-4 h-4 mr-1" /> View
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedPartner && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {getTypeBadge(selectedPartner.businessType)}
                  {selectedPartner.businessName}
                </DialogTitle>
                <DialogDescription>
                  Registration submitted on {formatDate(selectedPartner.submittedAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Status:</span>
                  {getStatusBadge(selectedPartner.status)}
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">Owner Name</p>
                    <p>{selectedPartner.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">GST Number</p>
                    <p className="font-mono">{selectedPartner.gstNumber || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone
                    </p>
                    <a href={`tel:${selectedPartner.ownerPhone}`} className="text-primary hover:underline">
                      +91 {selectedPartner.ownerPhone}
                    </a>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email
                    </p>
                    {selectedPartner.ownerEmail ? (
                      <a href={`mailto:${selectedPartner.ownerEmail}`} className="text-primary hover:underline">
                        {selectedPartner.ownerEmail}
                      </a>
                    ) : <p className="text-muted-foreground">-</p>}
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm font-semibold text-muted-foreground flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3" /> Address
                  </p>
                  <p>{selectedPartner.businessAddress}</p>
                  <p>{selectedPartner.city}, {selectedPartner.state} - {selectedPartner.pincode}</p>
                </div>

                {selectedPartner.latitude && selectedPartner.longitude && (
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-muted-foreground">GPS Location:</p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openGoogleMaps(selectedPartner.latitude, selectedPartner.longitude)}
                      data-testid="button-view-location"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View on Google Maps
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      ({selectedPartner.latitude?.slice(0, 10)}, {selectedPartner.longitude?.slice(0, 10)})
                    </span>
                  </div>
                )}

                {selectedPartner.videoUrl && (
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
                      <Video className="w-3 h-3" /> Verification Video:
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      asChild
                      data-testid="button-view-video"
                    >
                      <a href={selectedPartner.videoUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Watch Video
                      </a>
                    </Button>
                  </div>
                )}

                <Separator />

                <div>
                  <p className="text-sm font-semibold text-muted-foreground flex items-center gap-1 mb-2">
                    <FileText className="w-3 h-3" /> Admin Notes
                  </p>
                  <Textarea 
                    placeholder="Add notes about this registration..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    data-testid="input-admin-notes"
                  />
                </div>

                {selectedPartner.reviewedAt && (
                  <p className="text-sm text-muted-foreground">
                    Last reviewed: {formatDate(selectedPartner.reviewedAt)}
                  </p>
                )}
              </div>

              <DialogFooter className="flex-wrap gap-2">
                <Button 
                  variant="destructive" 
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-registration"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
                <div className="flex-1" />
                {selectedPartner.status !== 'rejected' && (
                  <Button 
                    variant="outline" 
                    onClick={handleReject}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-reject-registration"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </Button>
                )}
                {selectedPartner.status !== 'approved' && (
                  <Button 
                    onClick={handleApprove}
                    disabled={updateStatusMutation.isPending}
                    data-testid="button-approve-registration"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add New Partner
            </DialogTitle>
            <DialogDescription>
              Register a new hotel, bus, or car rental partner
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="businessType">Business Type *</Label>
              <Select value={formData.businessType} onValueChange={(v) => setFormData({ ...formData, businessType: v })}>
                <SelectTrigger data-testid="select-business-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hotel">Hotel</SelectItem>
                  <SelectItem value="bus">Bus Operator</SelectItem>
                  <SelectItem value="car_rental">Car Rental</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="businessName">Business Name *</Label>
              <Input
                id="businessName"
                placeholder="e.g. Shyam Palace Hotel"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                data-testid="input-business-name"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ownerName">Owner Name *</Label>
                <Input
                  id="ownerName"
                  placeholder="Full name"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  data-testid="input-owner-name"
                />
              </div>
              <div>
                <Label htmlFor="ownerPhone">Phone Number *</Label>
                <Input
                  id="ownerPhone"
                  placeholder="10-digit mobile number"
                  value={formData.ownerPhone}
                  onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                  data-testid="input-owner-phone"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ownerEmail">Email (Optional)</Label>
                <Input
                  id="ownerEmail"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.ownerEmail}
                  onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                  data-testid="input-owner-email"
                />
              </div>
              <div>
                <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                <Input
                  id="gstNumber"
                  placeholder="e.g. 08AABCU9603R1ZM"
                  value={formData.gstNumber}
                  onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                  data-testid="input-gst-number"
                />
              </div>
            </div>

            <Separator />

            <div>
              <Label htmlFor="businessAddress">Business Address *</Label>
              <Textarea
                id="businessAddress"
                placeholder="Full address of the business"
                value={formData.businessAddress}
                onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                data-testid="input-business-address"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  placeholder="e.g. Khatu"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  data-testid="input-city"
                />
              </div>
              <div>
                <Label htmlFor="state">State *</Label>
                <Input
                  id="state"
                  placeholder="e.g. Rajasthan"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  data-testid="input-state"
                />
              </div>
              <div>
                <Label htmlFor="pincode">Pincode *</Label>
                <Input
                  id="pincode"
                  placeholder="e.g. 332602"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  data-testid="input-pincode"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude *</Label>
                <Input
                  id="latitude"
                  placeholder="e.g. 27.5957"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  data-testid="input-latitude"
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude *</Label>
                <Input
                  id="longitude"
                  placeholder="e.g. 75.2854"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  data-testid="input-longitude"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="videoUrl">Verification Video URL (Optional)</Label>
              <Input
                id="videoUrl"
                placeholder="https://..."
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                data-testid="input-video-url"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)} data-testid="button-cancel-add">
              Cancel
            </Button>
            <Button onClick={handleAddSubmit} disabled={createMutation.isPending} data-testid="button-submit-partner">
              <Plus className="w-4 h-4 mr-1" />
              {createMutation.isPending ? "Registering..." : "Register Partner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
