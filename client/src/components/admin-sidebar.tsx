import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter
} from "@/components/ui/sidebar";
import { LayoutDashboard, Bus, Hotel, Car, Building2, ShoppingBag, Home, MessageSquare, Users, Image, Star, CreditCard, Search, ParkingSquare } from "lucide-react";
import basuriLogo from "@assets/generated_images/spiritual_basuri_flute_logo.png";

const menuItems = [
  {
    title: "Dashboard",
    url: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Buses",
    url: "/admin/buses",
    icon: Bus,
  },
  {
    title: "Hotels",
    url: "/admin/hotels",
    icon: Hotel,
  },
  {
    title: "Cars",
    url: "/admin/cars",
    icon: Car,
  },
  {
    title: "Temple Info",
    url: "/admin/temple",
    icon: Building2,
  },
  {
    title: "Daily Photos",
    url: "/admin/daily-photos",
    icon: Image,
  },
  {
    title: "Bookings",
    url: "/admin/bookings",
    icon: ShoppingBag,
  },
  {
    title: "WhatsApp Agent",
    url: "/admin/whatsapp",
    icon: MessageSquare,
  },
  {
    title: "Google Reviews",
    url: "/admin/google-reviews",
    icon: Star,
  },
  {
    title: "Partners",
    url: "/admin/partners",
    icon: Users,
  },
  {
    title: "Payment Settings",
    url: "/admin/payment-settings",
    icon: CreditCard,
  },
  {
    title: "SEO Agent",
    url: "/admin/seo-agent",
    icon: Search,
  },
  {
    title: "Parking",
    url: "/admin/parking",
    icon: ParkingSquare,
  },
];

export function AdminSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <img 
            src={basuriLogo} 
            alt="Khatu Shyam Ji Mandir" 
            className="w-8 h-8 object-contain"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold text-primary">Khatu Shyam Ji Mandir</span>
            <span className="text-xs text-muted-foreground">Admin Panel</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild data-testid="link-back-to-site">
              <Link href="/">
                <Home />
                <span>Back to Site</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
