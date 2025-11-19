import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import Home from "@/pages/home";
import Buses from "@/pages/buses";
import Hotels from "@/pages/hotels";
import BookBus from "@/pages/book-bus";
import BookHotel from "@/pages/book-hotel";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminHotels from "@/pages/admin/hotels";
import AdminTemple from "@/pages/admin/temple";
import AdminBookings from "@/pages/admin/bookings";
import NotFound from "@/pages/not-found";

function AdminLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
  };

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

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/buses" component={Buses} />
      <Route path="/hotels" component={Hotels} />
      <Route path="/book-bus/:id" component={BookBus} />
      <Route path="/book-hotel/:id" component={BookHotel} />
      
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
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
