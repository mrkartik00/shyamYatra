import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { HelmetProvider } from "react-helmet-async";
import { ThemeToggle } from "@/components/ThemeToggle";
import FloatingActions from "@/components/FloatingActions";
import { ScrollToTop } from "@/components/ScrollToTop";
import { BottomNav } from "@/components/BottomNav";
import Home from "@/pages/home";
import Buses from "@/pages/buses";
import Hotels from "@/pages/hotels";
import BookBus from "@/pages/book-bus";
import BookHotel from "@/pages/book-hotel";
import DarshanTimings from "@/pages/darshan";
import AartiSchedule from "@/pages/aarti";
import Festivals from "@/pages/festivals";
import Booking from "@/pages/booking";
import PartnerRegistration from "@/pages/partner-registration";
import MyRegistrations from "@/pages/my-registrations";
import Login from "@/pages/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminHotels from "@/pages/admin/hotels";
import AdminTemple from "@/pages/admin/temple";
import AdminBookings from "@/pages/admin/bookings";
import AdminWhatsApp from "@/pages/admin/whatsapp";
import AdminPartners from "@/pages/admin/partners";
import NotFound from "@/pages/not-found";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading, user, signInWithGoogle } = useAuth();
  const sidebarStyle = {
    "--sidebar-width": "16rem",
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold mb-2">Admin Login Required</h1>
          <p className="text-muted-foreground mb-4">Please sign in with Google to access the admin panel.</p>
          <button
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            data-testid="button-admin-google-signin"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
          <p className="text-sm text-muted-foreground mt-2">Contact the administrator for access.</p>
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

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const sidebarStyle = {
    "--sidebar-width": "16rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 flex-wrap border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-app-sidebar-toggle" />
            </div>
            <div className="flex items-center gap-3">
              <a 
                href="tel:9649098116" 
                className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-header-phone"
              >
                <Phone className="h-4 w-4" />
                <span>9649098116</span>
              </a>
              <ThemeToggle />
              {user && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          </header>
          <main id="main-content" className="flex-1 overflow-auto bg-muted/30 pb-20 sm:pb-0">
            {children}
          </main>
          <BottomNav />
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        {() => <AppLayout><Home /></AppLayout>}
      </Route>
      <Route path="/buses">
        {() => <AppLayout><Buses /></AppLayout>}
      </Route>
      <Route path="/hotels">
        {() => <AppLayout><Hotels /></AppLayout>}
      </Route>
      <Route path="/book-bus/:id">
        {() => <AppLayout><BookBus /></AppLayout>}
      </Route>
      <Route path="/book-hotel/:id">
        {() => <AppLayout><BookHotel /></AppLayout>}
      </Route>
      <Route path="/darshan">
        {() => <AppLayout><DarshanTimings /></AppLayout>}
      </Route>
      <Route path="/aarti">
        {() => <AppLayout><AartiSchedule /></AppLayout>}
      </Route>
      <Route path="/festivals">
        {() => <AppLayout><Festivals /></AppLayout>}
      </Route>
      <Route path="/booking">
        {() => <AppLayout><Booking /></AppLayout>}
      </Route>
      <Route path="/partner-registration">
        {() => <AppLayout><PartnerRegistration /></AppLayout>}
      </Route>
      <Route path="/my-registrations">
        {() => <AppLayout><MyRegistrations /></AppLayout>}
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
      <Route path="/admin/whatsapp">
        {() => <AdminLayout><AdminWhatsApp /></AdminLayout>}
      </Route>
      <Route path="/admin/partners">
        {() => <AdminLayout><AdminPartners /></AdminLayout>}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <ScrollToTop />
            <Router />
            <FloatingActions />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
