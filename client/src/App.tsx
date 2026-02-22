import { Switch, Route, useLocation } from "wouter";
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
import { BottomNavProvider, useBottomNav } from "@/contexts/BottomNavContext";
import Home from "@/pages/home";
import Buses from "@/pages/buses";
import Hotels from "@/pages/hotels";
import Cars from "@/pages/cars";
import BookBus from "@/pages/book-bus";
import BookHotel from "@/pages/book-hotel";
import BookCar from "@/pages/book-car";
import DarshanTimings from "@/pages/darshan";
import AartiSchedule from "@/pages/aarti";
import Festivals from "@/pages/festivals";
import Parking from "@/pages/parking";
import Booking from "@/pages/booking";
import PartnerRegistration from "@/pages/partner-registration";
import PartnerRegistrationFormPage from "@/pages/partner-registration-form";
import MyRegistrations from "@/pages/my-registrations";
import Login from "@/pages/login";
import PaymentPage from "@/pages/payment";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminHotels from "@/pages/admin/hotels";
import AdminCars from "@/pages/admin/cars";
import AdminTemple from "@/pages/admin/temple";
import AdminBookings from "@/pages/admin/bookings";
import AdminWhatsApp from "@/pages/admin/whatsapp";
import AdminPartners from "@/pages/admin/partners";
import AdminDailyPhotos from "@/pages/admin/daily-photos";
import AdminGoogleReviews from "@/pages/admin/google-reviews";
import AdminPaymentSettings from "@/pages/admin/payment-settings";
import AdminSeoAgent from "@/pages/admin/seo-agent";
import AdminParking from "@/pages/admin/parking";
import NotFound from "@/pages/not-found";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading, user } = useAuth();
  const [, setLocation] = useLocation();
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
          <p className="text-muted-foreground mb-4">Please sign in to access the admin panel.</p>
          <button
            onClick={() => setLocation('/login')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            data-testid="button-admin-login"
          >
            <Phone className="w-5 h-5" />
            Login with Phone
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
      <Route path="/cars">
        {() => <AppLayout><Cars /></AppLayout>}
      </Route>
      <Route path="/book-car/:id">
        {() => <AppLayout><BookCar /></AppLayout>}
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
      <Route path="/parking">
        {() => <AppLayout><Parking /></AppLayout>}
      </Route>
      <Route path="/booking">
        {() => <AppLayout><Booking /></AppLayout>}
      </Route>
      <Route path="/partner-registration">
        {() => <AppLayout><PartnerRegistration /></AppLayout>}
      </Route>
      <Route path="/partner-registration/:type">
        {() => <AppLayout><PartnerRegistrationFormPage /></AppLayout>}
      </Route>
      <Route path="/my-registrations">
        {() => <AppLayout><MyRegistrations /></AppLayout>}
      </Route>
      <Route path="/payment">
        {() => <PaymentPage />}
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
      <Route path="/admin/cars">
        {() => <AdminLayout><AdminCars /></AdminLayout>}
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
      <Route path="/admin/daily-photos">
        {() => <AdminLayout><AdminDailyPhotos /></AdminLayout>}
      </Route>
      <Route path="/admin/google-reviews">
        {() => <AdminLayout><AdminGoogleReviews /></AdminLayout>}
      </Route>
      <Route path="/admin/payment-settings">
        {() => <AdminLayout><AdminPaymentSettings /></AdminLayout>}
      </Route>
      <Route path="/admin/seo-agent">
        {() => <AdminLayout><AdminSeoAgent /></AdminLayout>}
      </Route>
      <Route path="/admin/parking">
        {() => <AdminLayout><AdminParking /></AdminLayout>}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function FloatingActionsWrapper() {
  const { isMenuOpen } = useBottomNav();
  return <FloatingActions hidden={isMenuOpen} />;
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BottomNavProvider>
            <TooltipProvider>
              <Toaster />
              <ScrollToTop />
              <Router />
              <FloatingActionsWrapper />
            </TooltipProvider>
          </BottomNavProvider>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
