import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Upload, QrCode, Check, Loader2, Image as ImageIcon, Trash2 } from "lucide-react";

export default function AdminPaymentSettings() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [upiId, setUpiId] = useState("");

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/settings/payment'],
    queryFn: async () => {
      const res = await fetch('/api/settings/payment');
      return res.json();
    },
    staleTime: 0,
  });

  useEffect(() => {
    if (settings?.upiId) {
      setUpiId(settings.upiId);
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { upiId?: string; upiQrCode?: string }) => {
      const res = await apiRequest("POST", "/api/admin/settings/payment", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings/payment'] });
      toast({ title: "Settings Updated", description: "Payment settings saved successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: "Invalid File", description: "Please upload an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File Too Large", description: "Maximum file size is 5MB", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const urlResponse = await fetch('/api/uploads/request-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `upi-qr-code-${Date.now()}.${file.name.split('.').pop()}`,
          size: file.size,
          contentType: file.type,
        }),
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL, objectPath } = await urlResponse.json();

      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      await updateSettingsMutation.mutateAsync({ upiQrCode: objectPath });
      
      toast({ title: "QR Code Uploaded", description: "UPI QR code has been updated successfully" });
    } catch (error: any) {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveUpiId = () => {
    if (!upiId.trim()) {
      toast({ title: "Invalid UPI ID", description: "Please enter a valid UPI ID", variant: "destructive" });
      return;
    }
    updateSettingsMutation.mutate({ upiId: upiId.trim() });
  };

  const handleRemoveQrCode = async () => {
    updateSettingsMutation.mutate({ upiQrCode: "" });
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Payment Settings</h1>
      <p className="text-muted-foreground mb-8">
        Configure UPI payment details for booking payments
      </p>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              UPI QR Code
            </CardTitle>
            <CardDescription>
              Upload your UPI QR code image that will be displayed on the payment page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings?.upiQrCode ? (
              <div className="space-y-4">
                <div className="border rounded-lg p-4 bg-white max-w-xs mx-auto">
                  <img 
                    src={settings.upiQrCode} 
                    alt="UPI QR Code" 
                    className="w-full max-w-[200px] mx-auto"
                    data-testid="img-current-qr"
                  />
                </div>
                <p className="text-sm text-green-600 text-center flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" /> QR Code is active
                </p>
                <div className="flex gap-2 justify-center">
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    data-testid="button-change-qr"
                  >
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Change QR Code
                  </Button>
                  <Button
                    variant="outline"
                    className="text-red-600 border-red-600"
                    onClick={handleRemoveQrCode}
                    disabled={updateSettingsMutation.isPending}
                    data-testid="button-remove-qr"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div 
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover-elevate transition-colors"
                onClick={() => fileInputRef.current?.click()}
                data-testid="dropzone-qr"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-medium mb-1">Upload UPI QR Code</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Click to browse or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG up to 5MB
                </p>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
              data-testid="input-qr-file"
            />
            
            {uploading && (
              <div className="flex items-center justify-center gap-2 text-primary">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>UPI ID</CardTitle>
            <CardDescription>
              Your UPI ID for manual payment (displayed on payment page)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="upiId">Current UPI ID</Label>
              <div className="flex gap-2">
                <Input
                  id="upiId"
                  data-testid="input-upi-id"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  className="font-mono"
                />
                <Button 
                  onClick={handleSaveUpiId}
                  disabled={updateSettingsMutation.isPending}
                  data-testid="button-save-upi-id"
                >
                  {updateSettingsMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  Save
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                This will be shown to users for manual UPI payment
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-medium mb-1">How to generate UPI QR Code</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>1. Open your payment app (GPay, PhonePe, Paytm)</li>
                  <li>2. Go to "Receive Money" or "My QR Code"</li>
                  <li>3. Take a screenshot of your QR code</li>
                  <li>4. Upload the screenshot here</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
