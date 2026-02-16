import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Sparkles, RefreshCw } from "lucide-react";

export default function AdminTemple() {
  const { toast } = useToast();
  
  // Festival state
  const [festivalDialog, setFestivalDialog] = useState(false);
  const [editingFestival, setEditingFestival] = useState<any>(null);
  const [festivalForm, setFestivalForm] = useState({ name: "", date: "", description: "", significance: "", isUpcoming: "true" });
  
  // Darshan state
  const [darshanDialog, setDarshanDialog] = useState(false);
  const [editingDarshan, setEditingDarshan] = useState<any>(null);
  const [darshanForm, setDarshanForm] = useState({ day: "", morningOpen: "", morningClose: "", eveningOpen: "", eveningClose: "", specialNotes: "" });
  
  // Aarti state
  const [aartiDialog, setAartiDialog] = useState(false);
  const [editingAarti, setEditingAarti] = useState<any>(null);
  const [aartiForm, setAartiForm] = useState({ name: "", winterTime: "", summerTime: "", description: "", order: "1" });

  // Temple Info state
  const [infoDialog, setInfoDialog] = useState(false);
  const [editingInfo, setEditingInfo] = useState<any>(null);
  const [infoForm, setInfoForm] = useState({ title: "", content: "", category: "general", order: "1" });

  const { data: festivals = [] } = useQuery({ queryKey: ['/api/festivals'], queryFn: async () => (await fetch('/api/festivals')).json() });
  const { data: darshanTimings = [] } = useQuery({ queryKey: ['/api/darshan-timings'], queryFn: async () => (await fetch('/api/darshan-timings')).json() });
  const { data: aartiSchedule = [] } = useQuery({ queryKey: ['/api/aarti-schedule'], queryFn: async () => (await fetch('/api/aarti-schedule')).json() });
  const { data: templeInfoList = [] } = useQuery({ queryKey: ['/api/temple-info'], queryFn: async () => (await fetch('/api/temple-info')).json() });

  // Festival mutations
  const createFestival = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/festivals", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/festivals'] }); toast({ title: "Success", description: "Festival added" }); setFestivalDialog(false); setFestivalForm({ name: "", date: "", description: "", significance: "", isUpcoming: "true" }); setEditingFestival(null); }
  });
  const updateFestival = useMutation({
    mutationFn: async ({ id, data }: any) => apiRequest("PUT", `/api/admin/festivals/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/festivals'] }); toast({ title: "Success", description: "Festival updated" }); setFestivalDialog(false); setFestivalForm({ name: "", date: "", description: "", significance: "", isUpcoming: "true" }); setEditingFestival(null); }
  });
  const deleteFestival = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/festivals/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/festivals'] }); toast({ title: "Success", description: "Festival deleted" }); }
  });

  // Sync festivals from Gemini AI
  const syncFestivalsFromAI = useMutation({
    mutationFn: async () => apiRequest("POST", "/api/admin/festivals/sync-gemini"),
    onSuccess: (data: any) => { 
      queryClient.invalidateQueries({ queryKey: ['/api/festivals'] }); 
      toast({ title: "AI Sync Complete", description: data.message || "Festivals updated from AI" }); 
    },
    onError: (error: any) => {
      toast({ title: "Sync Failed", description: error.message || "Could not sync festivals", variant: "destructive" });
    }
  });

  // Darshan mutations
  const createDarshan = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/darshan-timings", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/darshan-timings'] }); toast({ title: "Success", description: "Darshan timing added" }); setDarshanDialog(false); setDarshanForm({ day: "", morningOpen: "", morningClose: "", eveningOpen: "", eveningClose: "", specialNotes: "" }); setEditingDarshan(null); }
  });
  const updateDarshan = useMutation({
    mutationFn: async ({ id, data }: any) => apiRequest("PUT", `/api/admin/darshan-timings/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/darshan-timings'] }); toast({ title: "Success", description: "Darshan timing updated" }); setDarshanDialog(false); setDarshanForm({ day: "", morningOpen: "", morningClose: "", eveningOpen: "", eveningClose: "", specialNotes: "" }); setEditingDarshan(null); }
  });
  const deleteDarshan = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/darshan-timings/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/darshan-timings'] }); toast({ title: "Success", description: "Darshan timing deleted" }); }
  });

  // Temple Info mutations
  const createInfo = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/temple-info", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/temple-info'] }); toast({ title: "Success", description: "Temple info added" }); setInfoDialog(false); setInfoForm({ title: "", content: "", category: "general", order: "1" }); setEditingInfo(null); }
  });
  const updateInfo = useMutation({
    mutationFn: async ({ id, data }: any) => apiRequest("PUT", `/api/admin/temple-info/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/temple-info'] }); toast({ title: "Success", description: "Temple info updated" }); setInfoDialog(false); setInfoForm({ title: "", content: "", category: "general", order: "1" }); setEditingInfo(null); }
  });
  const deleteInfo = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/temple-info/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/temple-info'] }); toast({ title: "Success", description: "Temple info deleted" }); }
  });

  // Aarti mutations
  const createAarti = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/aarti-schedule", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/aarti-schedule'] }); toast({ title: "Success", description: "Aarti schedule added" }); setAartiDialog(false); setAartiForm({ name: "", winterTime: "", summerTime: "", description: "", order: "1" }); setEditingAarti(null); }
  });
  const updateAarti = useMutation({
    mutationFn: async ({ id, data }: any) => apiRequest("PUT", `/api/admin/aarti-schedule/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/aarti-schedule'] }); toast({ title: "Success", description: "Aarti schedule updated" }); setAartiDialog(false); setAartiForm({ name: "", winterTime: "", summerTime: "", description: "", order: "1" }); setEditingAarti(null); }
  });
  const deleteAarti = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/aarti-schedule/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['/api/aarti-schedule'] }); toast({ title: "Success", description: "Aarti schedule deleted" }); }
  });

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Temple Information Management</h1>
      
      <Tabs defaultValue="temple-info" className="w-full">
        <TabsList>
          <TabsTrigger value="temple-info" data-testid="tab-temple-info">Temple Info</TabsTrigger>
          <TabsTrigger value="festivals">Festivals</TabsTrigger>
          <TabsTrigger value="darshan">Darshan Timings</TabsTrigger>
          <TabsTrigger value="aarti">Aarti Schedule</TabsTrigger>
        </TabsList>
        
        {/* TEMPLE INFO TAB */}
        <TabsContent value="temple-info" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Dialog open={infoDialog} onOpenChange={setInfoDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-temple-info"><Plus className="mr-2 h-4 w-4" /> Add Info</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editingInfo ? "Edit" : "Add"} Temple Info</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); const data = {...infoForm, order: parseInt(infoForm.order)}; editingInfo ? updateInfo.mutate({id: editingInfo.id, data}) : createInfo.mutate(data); }} className="space-y-4">
                  <div><Label>Title</Label><Input data-testid="input-info-title" value={infoForm.title} onChange={(e) => setInfoForm({...infoForm, title: e.target.value})} required /></div>
                  <div><Label>Category</Label>
                    <select data-testid="select-info-category" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={infoForm.category} onChange={(e) => setInfoForm({...infoForm, category: e.target.value})}>
                      <option value="general">General</option>
                      <option value="history">History</option>
                      <option value="location">Location</option>
                      <option value="rules">Rules & Guidelines</option>
                      <option value="facilities">Facilities</option>
                    </select>
                  </div>
                  <div><Label>Content</Label><Textarea data-testid="input-info-content" rows={5} value={infoForm.content} onChange={(e) => setInfoForm({...infoForm, content: e.target.value})} required /></div>
                  <div><Label>Display Order</Label><Input type="number" data-testid="input-info-order" value={infoForm.order} onChange={(e) => setInfoForm({...infoForm, order: e.target.value})} required /></div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" data-testid="button-cancel-temple-info" onClick={() => setInfoDialog(false)}>Cancel</Button>
                    <Button type="submit" data-testid="button-submit-temple-info">Save</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {templeInfoList.length === 0 && (
            <Card><CardContent className="p-6 text-center text-muted-foreground">No temple info added yet. Click "Add Info" to add temple details that will show on the homepage.</CardContent></Card>
          )}
          {templeInfoList.map((info: any) => (
            <Card key={info.id} data-testid={`card-info-${info.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <CardTitle>{info.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1 capitalize">{info.category}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-info-${info.id}`} onClick={() => { setEditingInfo(info); setInfoForm({title: info.title, content: info.content, category: info.category, order: info.order.toString()}); setInfoDialog(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-info-${info.id}`} onClick={() => confirm("Delete?") && deleteInfo.mutate(info.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent><p className="text-sm whitespace-pre-wrap">{info.content}</p></CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* FESTIVALS TAB */}
        <TabsContent value="festivals" className="space-y-4 mt-4">
          <div className="flex justify-between items-center gap-4 flex-wrap">
            <Button 
              onClick={() => syncFestivalsFromAI.mutate()} 
              disabled={syncFestivalsFromAI.isPending}
              variant="secondary"
              data-testid="button-sync-festivals-ai"
            >
              {syncFestivalsFromAI.isPending ? (
                <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Syncing from AI...</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" /> Update from Gemini AI</>
              )}
            </Button>
            <Dialog open={festivalDialog} onOpenChange={setFestivalDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-festival"><Plus className="mr-2 h-4 w-4" /> Add Festival</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editingFestival ? "Edit" : "Add"} Festival</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); const data = {...festivalForm, isUpcoming: festivalForm.isUpcoming === "true"}; editingFestival ? updateFestival.mutate({id: editingFestival.id, data}) : createFestival.mutate(data); }} className="space-y-4">
                  <div><Label>Name</Label><Input data-testid="input-festival-name" value={festivalForm.name} onChange={(e) => setFestivalForm({...festivalForm, name: e.target.value})} required /></div>
                  <div><Label>Date</Label><Input data-testid="input-festival-date" value={festivalForm.date} onChange={(e) => setFestivalForm({...festivalForm, date: e.target.value})} required /></div>
                  <div><Label>Description</Label><Textarea data-testid="input-festival-description" value={festivalForm.description} onChange={(e) => setFestivalForm({...festivalForm, description: e.target.value})} required /></div>
                  <div><Label>Significance</Label><Textarea data-testid="input-festival-significance" value={festivalForm.significance} onChange={(e) => setFestivalForm({...festivalForm, significance: e.target.value})} required /></div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setFestivalDialog(false)}>Cancel</Button>
                    <Button type="submit" data-testid="button-submit-festival">Save</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {festivals.map((f: any) => (
            <Card key={f.id} data-testid={`card-festival-${f.id}`}>
              <CardHeader>
                <div className="flex justify-between">
                  <div><CardTitle>{f.name}</CardTitle><p className="text-sm text-muted-foreground">{f.date}</p></div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-festival-${f.id}`} onClick={() => { setEditingFestival(f); setFestivalForm({name: f.name, date: f.date, description: f.description, significance: f.significance, isUpcoming: f.isUpcoming.toString()}); setFestivalDialog(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-festival-${f.id}`} onClick={() => confirm("Delete?") && deleteFestival.mutate(f.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent><p className="text-sm">{f.description}</p></CardContent>
            </Card>
          ))}
        </TabsContent>
        
        {/* DARSHAN TIMINGS TAB */}
        <TabsContent value="darshan" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Dialog open={darshanDialog} onOpenChange={setDarshanDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-darshan"><Plus className="mr-2 h-4 w-4" /> Add Timing</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editingDarshan ? "Edit" : "Add"} Darshan Timing</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); editingDarshan ? updateDarshan.mutate({id: editingDarshan.id, data: darshanForm}) : createDarshan.mutate(darshanForm); }} className="space-y-4">
                  <div><Label>Day</Label><Input data-testid="input-darshan-day" value={darshanForm.day} onChange={(e) => setDarshanForm({...darshanForm, day: e.target.value})} required /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Morning Open</Label><Input data-testid="input-morning-open" value={darshanForm.morningOpen} onChange={(e) => setDarshanForm({...darshanForm, morningOpen: e.target.value})} required /></div>
                    <div><Label>Morning Close</Label><Input data-testid="input-morning-close" value={darshanForm.morningClose} onChange={(e) => setDarshanForm({...darshanForm, morningClose: e.target.value})} required /></div>
                    <div><Label>Evening Open</Label><Input data-testid="input-evening-open" value={darshanForm.eveningOpen} onChange={(e) => setDarshanForm({...darshanForm, eveningOpen: e.target.value})} required /></div>
                    <div><Label>Evening Close</Label><Input data-testid="input-evening-close" value={darshanForm.eveningClose} onChange={(e) => setDarshanForm({...darshanForm, eveningClose: e.target.value})} required /></div>
                  </div>
                  <div><Label>Special Notes</Label><Input data-testid="input-special-notes" value={darshanForm.specialNotes} onChange={(e) => setDarshanForm({...darshanForm, specialNotes: e.target.value})} /></div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDarshanDialog(false)}>Cancel</Button>
                    <Button type="submit" data-testid="button-submit-darshan">Save</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {darshanTimings.map((t: any) => (
            <Card key={t.id} data-testid={`card-darshan-${t.id}`}>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>{t.day}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-darshan-${t.id}`} onClick={() => { setEditingDarshan(t); setDarshanForm({day: t.day, morningOpen: t.morningOpen, morningClose: t.morningClose, eveningOpen: t.eveningOpen, eveningClose: t.eveningClose, specialNotes: t.specialNotes || ""}); setDarshanDialog(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-darshan-${t.id}`} onClick={() => confirm("Delete?") && deleteDarshan.mutate(t.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Morning</p><p className="font-medium">{t.morningOpen} - {t.morningClose}</p></div>
                  <div><p className="text-muted-foreground">Evening</p><p className="font-medium">{t.eveningOpen} - {t.eveningClose}</p></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        
        {/* AARTI SCHEDULE TAB */}
        <TabsContent value="aarti" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Dialog open={aartiDialog} onOpenChange={setAartiDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-aarti"><Plus className="mr-2 h-4 w-4" /> Add Aarti</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editingAarti ? "Edit" : "Add"} Aarti Schedule</DialogTitle></DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); const data = {...aartiForm, order: parseInt(aartiForm.order)}; editingAarti ? updateAarti.mutate({id: editingAarti.id, data}) : createAarti.mutate(data); }} className="space-y-4">
                  <div><Label>Name</Label><Input data-testid="input-aarti-name" value={aartiForm.name} onChange={(e) => setAartiForm({...aartiForm, name: e.target.value})} required /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Winter Time (शीतकालीन)</Label><Input data-testid="input-aarti-winter-time" placeholder="प्रातः 5:30 बजे" value={aartiForm.winterTime} onChange={(e) => setAartiForm({...aartiForm, winterTime: e.target.value})} required /></div>
                    <div><Label>Summer Time (ग्रीष्मकालीन)</Label><Input data-testid="input-aarti-summer-time" placeholder="प्रातः 4:30 बजे" value={aartiForm.summerTime} onChange={(e) => setAartiForm({...aartiForm, summerTime: e.target.value})} required /></div>
                  </div>
                  <div><Label>Description</Label><Textarea data-testid="input-aarti-description" value={aartiForm.description} onChange={(e) => setAartiForm({...aartiForm, description: e.target.value})} required /></div>
                  <div><Label>Order</Label><Input type="number" data-testid="input-aarti-order" value={aartiForm.order} onChange={(e) => setAartiForm({...aartiForm, order: e.target.value})} required /></div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setAartiDialog(false)}>Cancel</Button>
                    <Button type="submit" data-testid="button-submit-aarti">Save</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          {aartiSchedule.map((a: any) => (
            <Card key={a.id} data-testid={`card-aarti-${a.id}`}>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>{a.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" data-testid={`button-edit-aarti-${a.id}`} onClick={() => { setEditingAarti(a); setAartiForm({name: a.name, winterTime: a.winterTime, summerTime: a.summerTime, description: a.description, order: a.order.toString()}); setAartiDialog(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" data-testid={`button-delete-aarti-${a.id}`} onClick={() => confirm("Delete?") && deleteAarti.mutate(a.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div><p className="text-muted-foreground">Winter Time (शीतकालीन)</p><p className="font-medium">{a.winterTime}</p></div>
                  <div><p className="text-muted-foreground">Summer Time (ग्रीष्मकालीन)</p><p className="font-medium">{a.summerTime}</p></div>
                </div>
                <p className="text-sm text-muted-foreground">{a.description}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
