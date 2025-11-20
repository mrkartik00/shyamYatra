import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import Chatbot from "@/components/Chatbot";
import Home from "@/pages/home";
import Buses from "@/pages/buses";
import Hotels from "@/pages/hotels";
import BookBus from "@/pages/book-bus";
import BookHotel from "@/pages/book-hotel";
import Login from "@/pages/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminHotels from "@/pages/admin/hotels";
import AdminTemple from "@/pages/admin/temple";
import AdminBookings from "@/pages/admin/bookings";
import NotFound from "@/pages/not-found";

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  const sidebarStyle = {
    "--sidebar-width": "16rem",
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AdminSidebar />
        <div className="flex flex-col flex-1">
          <header className="flex items-center gap-2 border-b px-4 py-2">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h2 className="text-lg font-semibold">Khatu Shyam Ji Mandir - Admin</h2>
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {children}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        {() => <PublicLayout><Home /></PublicLayout>}
      </Route>
      <Route path="/buses">
        {() => <PublicLayout><Buses /></PublicLayout>}
      </Route>
      <Route path="/hotels">
        {() => <PublicLayout><Hotels /></PublicLayout>}
      </Route>
      <Route path="/book-bus/:id">
        {() => <PublicLayout><BookBus /></PublicLayout>}
      </Route>
      <Route path="/book-hotel/:id">
        {() => <PublicLayout><BookHotel /></PublicLayout>}
      </Route>
      
      <Route path="/admin">
        {() => <AdminLayout><AdminDashboard /></AdminLayout>}
      </Route>
      <Route path="/admin/buses">
        {() => <AdminLayout><AdminBuses /></AdminLayout>}
      </Route>
      <Route path="/admin/hotels">
        {() => <AdminLayout><AdminHotels /></AdminLayout>}
      </Route>
      <Route path="/admin/temple">
        {() => <AdminLayout><AdminTemple /></AdminLayout>}
      </Route>
      <Route path="/admin/bookings">
        {() => <AdminLayout><AdminBookings /></AdminLayout>}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
          <Chatbot />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
