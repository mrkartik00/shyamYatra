import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Image, Eye, EyeOff, Upload, Loader2 } from "lucide-react";
import heic2any from "heic2any";

export default function AdminDailyPhotos() {
  const { toast } = useToast();
  const [photoDialog, setPhotoDialog] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<any>(null);
  const [photoForm, setPhotoForm] = useState({ imageUrl: "", caption: "", isActive: true, order: 0 });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['/api/admin/daily-photos'],
    queryFn: async () => {
      const res = await fetch('/api/admin/daily-photos', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('firebase_token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch photos');
      return res.json();
    }
  });

  const createPhoto = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/daily-photos", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/daily-photos'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-photos'] });
      toast({ title: "Success", description: "Photo added" });
      resetForm();
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" })
  });

  const updatePhoto = useMutation({
    mutationFn: async ({ id, data }: any) => apiRequest("PUT", `/api/admin/daily-photos/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/daily-photos'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-photos'] });
      toast({ title: "Success", description: "Photo updated" });
      resetForm();
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" })
  });

  const deletePhoto = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/daily-photos/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/daily-photos'] });
      queryClient.invalidateQueries({ queryKey: ['/api/daily-photos'] });
      toast({ title: "Success", description: "Photo deleted" });
    },
    onError: (error: any) => toast({ title: "Error", description: error.message, variant: "destructive" })
  });

  const resetForm = () => {
    setPhotoDialog(false);
    setEditingPhoto(null);
    setPhotoForm({ imageUrl: "", caption: "", isActive: true, order: 0 });
  };

  const convertHeicToJpeg = async (file: File): Promise<{ blob: Blob; name: string } | null> => {
    try {
      const convertedBlob = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.85
      });
      
      const blob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
      const newName = file.name.replace(/\.(heic|heif|HEIC|HEIF)$/i, '.jpg');
      
      return { 
        blob, 
        name: newName.endsWith('.jpg') ? newName : file.name + '.jpg' 
      };
    } catch (error: any) {
      console.error('HEIC conversion error:', error);
      return null;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/') || 
      /\.(heic|heif|jpg|jpeg|png|gif|webp)$/i.test(file.name);
    
    if (!isImage) {
      toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "Error", description: "File size must be less than 10MB", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    try {
      let uploadFile: Blob = file;
      let fileName = file.name;
      let contentType = file.type || 'image/jpeg';
      
      const isHeic = /\.(heic|heif)$/i.test(file.name) || file.type.includes('heic') || file.type.includes('heif');
      if (isHeic) {
        toast({ title: "Converting", description: "Converting HEIC to JPEG... Please wait" });
        const converted = await convertHeicToJpeg(file);
        if (converted) {
          uploadFile = converted.blob;
          fileName = converted.name;
          contentType = 'image/jpeg';
          toast({ title: "Converted", description: "HEIC converted to JPEG successfully" });
        } else {
          toast({ 
            title: "Conversion Failed", 
            description: "HEIC conversion failed. Tip: Open photo in iPhone Photos app, tap Share > Save to Files, it will auto-convert to JPEG",
            variant: "destructive",
            duration: 8000
          });
          setIsUploading(false);
          return;
        }
      }

      const urlResponse = await fetch('/api/uploads/request-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fileName,
          size: uploadFile.size,
          contentType: contentType,
        }),
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadURL, objectPath } = await urlResponse.json();

      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: uploadFile,
        headers: { 'Content-Type': contentType },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      setPhotoForm({ ...photoForm, imageUrl: objectPath });
      toast({ title: "Success", description: "Photo uploaded successfully" });
    } catch (error: any) {
      toast({ title: "Upload Error", description: error.message, variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.imageUrl) {
      toast({ title: "Error", description: "Please upload a photo first", variant: "destructive" });
      return;
    }
    const data = {
      imageUrl: photoForm.imageUrl,
      caption: photoForm.caption || null,
      isActive: photoForm.isActive,
      order: photoForm.order
    };
    if (editingPhoto) {
      updatePhoto.mutate({ id: editingPhoto.id, data });
    } else {
      createPhoto.mutate(data);
    }
  };

  const openEditDialog = (photo: any) => {
    setEditingPhoto(photo);
    setPhotoForm({
      imageUrl: photo.imageUrl,
      caption: photo.caption || "",
      isActive: photo.isActive,
      order: photo.order
    });
    setPhotoDialog(true);
  };

  const getImageSrc = (imageUrl: string) => {
    if (imageUrl.startsWith('/objects/')) {
      return imageUrl;
    }
    return imageUrl;
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Daily Photos</h1>
          <p className="text-muted-foreground">Upload Shyam Baba photos from your phone (max 10 active photos for slider)</p>
        </div>
        <Dialog open={photoDialog} onOpenChange={(open) => { if (!open) resetForm(); else setPhotoDialog(true); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-photo">
              <Plus className="mr-2 h-4 w-4" /> Add Photo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPhoto ? "Edit" : "Add"} Daily Photo</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="photo-upload">Upload Photo or Paste URL *</Label>
                <div className="mt-2 space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="photo-upload"
                    accept="image/*,.heic,.heif"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-photo-file"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-20 border-dashed"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    data-testid="button-upload-photo"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-6 w-6" />
                        Click to Upload Photo
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Supports JPG, PNG, GIF, HEIC (max 10MB)
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex-1 border-t"></div>
                    <span className="text-xs text-muted-foreground">OR</span>
                    <div className="flex-1 border-t"></div>
                  </div>
                  
                  <Input
                    placeholder="Paste image URL here (https://...)"
                    data-testid="input-photo-url"
                    value={photoForm.imageUrl.startsWith('/objects/') ? '' : photoForm.imageUrl}
                    onChange={(e) => setPhotoForm({ ...photoForm, imageUrl: e.target.value })}
                  />
                </div>
              </div>
              
              {photoForm.imageUrl && (
                <div className="space-y-2">
                  <Label>Preview (Slider View)</Label>
                  <div className="rounded-xl overflow-hidden border-2 border-primary/20 shadow-lg bg-gradient-to-b from-amber-50 to-orange-50">
                    <div className="relative aspect-[16/9]">
                      <img
                        src={getImageSrc(photoForm.imageUrl)}
                        alt="Preview"
                        className="w-full h-full object-contain bg-black/5"
                        onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/800x450?text=Image+Error')}
                      />
                      {photoForm.caption && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                          <p className="text-white text-sm font-medium text-center">{photoForm.caption}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-2 bg-green-100 text-green-800 text-xs text-center flex items-center justify-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                      Photo ready - This is how it will appear in the slider
                    </div>
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="caption">Caption (optional)</Label>
                <Input
                  id="caption"
                  data-testid="input-photo-caption"
                  value={photoForm.caption}
                  onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                  placeholder="Shyam Baba's beautiful darshan..."
                />
              </div>

              <div>
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  type="number"
                  data-testid="input-photo-order"
                  value={photoForm.order}
                  onChange={(e) => setPhotoForm({ ...photoForm, order: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                />
                <p className="text-xs text-muted-foreground mt-1">Lower numbers appear first</p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="isActive">Show in Slider</Label>
                  <p className="text-xs text-muted-foreground">Active photos appear on homepage</p>
                </div>
                <Switch
                  id="isActive"
                  data-testid="switch-photo-active"
                  checked={photoForm.isActive}
                  onCheckedChange={(checked) => setPhotoForm({ ...photoForm, isActive: checked })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  data-testid="button-submit-photo"
                  disabled={createPhoto.isPending || updatePhoto.isPending || !photoForm.imageUrl}
                >
                  {createPhoto.isPending || updatePhoto.isPending ? "Saving..." : "Save Photo"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted" />
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : photos.length === 0 ? (
        <Card className="p-12 text-center">
          <Image className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Photos Yet</h3>
          <p className="text-muted-foreground mb-4">
            Start uploading daily photos of Shyam Baba to display on the homepage slider.
          </p>
          <Button onClick={() => setPhotoDialog(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add First Photo
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo: any) => (
            <Card key={photo.id} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow" data-testid={`card-photo-${photo.id}`}>
              <div className="relative aspect-[16/9] bg-gradient-to-b from-amber-50 to-orange-50">
                <img
                  src={getImageSrc(photo.imageUrl)}
                  alt={photo.caption || "Daily Photo"}
                  className="w-full h-full object-contain"
                  onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/800x450?text=Image+Error')}
                />
                {photo.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <p className="text-white text-sm font-medium text-center line-clamp-2">{photo.caption}</p>
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  {photo.isActive ? (
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow">
                      <Eye className="h-3 w-3" /> Slider
                    </span>
                  ) : (
                    <span className="bg-gray-500/80 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow">
                      <EyeOff className="h-3 w-3" /> Hidden
                    </span>
                  )}
                </div>
                <div className="absolute top-2 left-2">
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full shadow font-medium">
                    #{photo.order}
                  </span>
                </div>
              </div>
              <CardContent className="p-3 flex items-center justify-between bg-card">
                <div className="text-xs text-muted-foreground">
                  {photo.isActive ? "Showing in homepage slider" : "Not visible to users"}
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    data-testid={`button-edit-photo-${photo.id}`}
                    onClick={() => openEditDialog(photo)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    data-testid={`button-delete-photo-${photo.id}`}
                    onClick={() => confirm("Delete this photo?") && deletePhoto.mutate(photo.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Tips for Best Results:</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>Use high-quality images (minimum 800x600 pixels)</li>
          <li>Landscape orientation works best for the slider</li>
          <li>Keep active photos limited to 10 for better performance</li>
          <li>Update photos regularly to keep content fresh</li>
        </ul>
      </div>
    </div>
  );
}
