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
  SidebarFooter,
  useSidebar
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Bus, 
  Hotel, 
  Calendar,
  Clock,
  Star,
  User,
  FileText,
  Handshake,
  LogIn,
  LogOut,
  Settings,
  Ticket,
  ParkingSquare
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import basuriLogo from "@assets/generated_images/spiritual_basuri_flute_logo.png";

const mainMenuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Book Now",
    url: "/booking",
    icon: Ticket,
  },
  {
    title: "Buses",
    url: "/buses",
    icon: Bus,
  },
  {
    title: "Hotels",
    url: "/hotels",
    icon: Hotel,
  },
];

const servicesMenuItems = [
  {
    title: "Parking",
    url: "/parking",
    icon: ParkingSquare,
  },
];

const templeMenuItems = [
  {
    title: "Darshan Timings",
    url: "/darshan",
    icon: Clock,
  },
  {
    title: "Aarti Schedule",
    url: "/aarti",
    icon: Star,
  },
  {
    title: "Festivals",
    url: "/festivals",
    icon: Calendar,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, isAdmin, signOut } = useAuth();
  const { setOpenMobile, isMobile } = useSidebar();

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-4">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <img 
            src={basuriLogo} 
            alt="Khatu Shyam Ji" 
            className="w-10 h-10 object-contain"
          />
          <div className="flex flex-col">
            <span className="text-base font-bold text-primary leading-tight">Khatu Shyam Ji</span>
            <span className="text-xs text-muted-foreground">Yatra Platform</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-sidebar-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <Link href={item.url} onClick={handleNavClick}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Services</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {servicesMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-sidebar-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <Link href={item.url} onClick={handleNavClick}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Temple Info</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {templeMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-sidebar-${item.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <Link href={item.url} onClick={handleNavClick}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Partner</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/partner-registration"}
                  data-testid="link-sidebar-partner-registration"
                >
                  <Link href="/partner-registration" onClick={handleNavClick}>
                    <Handshake />
                    <span>Become Partner</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {user && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/my-registrations"}
                    data-testid="link-sidebar-my-registrations"
                  >
                    <Link href="/my-registrations" onClick={handleNavClick}>
                      <FileText />
                      <span>My Registrations</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <SidebarMenu>
          {isAdmin && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild data-testid="link-sidebar-admin">
                <Link href="/admin" onClick={handleNavClick}>
                  <Settings />
                  <span>Admin Panel</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          {user ? (
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => { handleNavClick(); signOut(); }}
                data-testid="button-sidebar-logout"
              >
                <LogOut />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton asChild data-testid="link-sidebar-login">
                <Link href="/login" onClick={handleNavClick}>
                  <LogIn />
                  <span>Login</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
