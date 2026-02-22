import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Ticket, Sparkles, Clock, Calendar, X, Bus, Building2, Car, ParkingSquare } from "lucide-react";
import { useBottomNav } from "@/contexts/BottomNavContext";

const navItems = [
  {
    title: "Home",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Parking",
    url: "/parking",
    icon: ParkingSquare,
  },
];

const bookingSubItems = [
  {
    title: "Buses",
    url: "/buses",
    icon: Bus,
  },
  {
    title: "Hotels",
    url: "/hotels",
    icon: Building2,
  },
  {
    title: "Cars",
    url: "/cars",
    icon: Car,
  },
];

const templeSubItems = [
  {
    title: "Darshan Timings",
    url: "/darshan",
    icon: Clock,
  },
  {
    title: "Festivals",
    url: "/festivals",
    icon: Calendar,
  },
];

export function BottomNav() {
  const [location] = useLocation();
  const [showTempleMenu, setShowTempleMenu] = useState(false);
  const [showBookingMenu, setShowBookingMenu] = useState(false);
  const { setIsMenuOpen } = useBottomNav();

  const isTempleActive = location === "/darshan" || location === "/festivals" || location === "/aarti";
  const isBookingActive = location === "/buses" || location === "/hotels" || location === "/cars" || location.startsWith("/book-");

  useEffect(() => {
    setIsMenuOpen(showBookingMenu || showTempleMenu);
  }, [showBookingMenu, showTempleMenu, setIsMenuOpen]);

  const handleBookingMenuToggle = (open: boolean) => {
    setShowBookingMenu(open);
    setShowTempleMenu(false);
  };

  const handleTempleMenuToggle = (open: boolean) => {
    setShowTempleMenu(open);
    setShowBookingMenu(false);
  };

  return (
    <>
      {/* Booking Submenu */}
      {showBookingMenu && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 sm:hidden"
          onClick={() => handleBookingMenuToggle(false)}
        />
      )}
      
      {showBookingMenu && (
        <div className="fixed bottom-16 left-0 right-0 z-50 bg-background border-t rounded-t-2xl p-4 sm:hidden animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Book Services</h3>
            <button 
              onClick={() => handleBookingMenuToggle(false)}
              className="p-1 rounded-full hover-elevate"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {bookingSubItems.map((item) => (
              <Link
                key={item.title}
                href={item.url}
                onClick={() => handleBookingMenuToggle(false)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-colors ${
                  location === item.url
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-muted/50 border-transparent"
                }`}
                data-testid={`bottomnav-book-${item.title.toLowerCase()}`}
              >
                <item.icon className="h-6 w-6" />
                <span className="text-xs font-medium">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Temple Submenu */}
      {showTempleMenu && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 sm:hidden"
          onClick={() => handleTempleMenuToggle(false)}
        />
      )}
      
      {showTempleMenu && (
        <div className="fixed bottom-16 left-0 right-0 z-50 bg-background border-t rounded-t-2xl p-4 sm:hidden animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Temple Info</h3>
            <button 
              onClick={() => handleTempleMenuToggle(false)}
              className="p-1 rounded-full hover-elevate"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {templeSubItems.map((item) => (
              <Link
                key={item.title}
                href={item.url}
                onClick={() => handleTempleMenuToggle(false)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-colors ${
                  location === item.url
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-muted/50 border-transparent"
                }`}
                data-testid={`bottomnav-temple-${item.title.toLowerCase().replace(' ', '-')}`}
              >
                <item.icon className="h-6 w-6" />
                <span className="text-xs font-medium">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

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
          
          {/* Book Button with Submenu */}
          <button
            onClick={() => handleBookingMenuToggle(!showBookingMenu)}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isBookingActive || showBookingMenu
                ? "text-primary" 
                : "text-muted-foreground"
            }`}
            data-testid="bottomnav-book"
          >
            <Ticket className={`h-5 w-5 ${isBookingActive ? "stroke-[2.5px]" : ""}`} />
            <span className="text-[10px] font-medium">Book</span>
          </button>

          {/* Temple Button with Submenu */}
          <button
            onClick={() => handleTempleMenuToggle(!showTempleMenu)}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isTempleActive || showTempleMenu
                ? "text-primary" 
                : "text-muted-foreground"
            }`}
            data-testid="bottomnav-temple"
          >
            <Sparkles className={`h-5 w-5 ${isTempleActive ? "stroke-[2.5px]" : ""}`} />
            <span className="text-[10px] font-medium">Temple</span>
          </button>
        </div>
      </nav>
    </>
  );
}
