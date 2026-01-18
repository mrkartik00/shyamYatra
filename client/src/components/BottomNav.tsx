import { Link, useLocation } from "wouter";
import { LayoutDashboard, Ticket, Bus, Hotel, Clock } from "lucide-react";

const navItems = [
  {
    title: "Home",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Book",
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
  {
    title: "Darshan",
    url: "/darshan",
    icon: Clock,
  },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t sm:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location === item.url;
          return (
            <Link
              key={item.title}
              href={item.url}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground"
              }`}
              data-testid={`bottomnav-${item.title.toLowerCase()}`}
            >
              <item.icon className={`h-5 w-5 ${isActive ? "stroke-[2.5px]" : ""}`} />
              <span className="text-[10px] font-medium">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
