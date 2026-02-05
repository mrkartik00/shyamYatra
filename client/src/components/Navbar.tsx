import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut, FileText } from "lucide-react";
import basuriLogo from "@assets/generated_images/spiritual_basuri_flute_logo.png";

export function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition-opacity">
          <img 
            src={basuriLogo} 
            alt="Khatu Shyam Ji Mandir Logo" 
            className="w-8 h-8 md:w-10 md:h-10 object-contain flex-shrink-0"
            data-testid="img-logo"
          />
          <h1 className="text-base sm:text-lg md:text-xl font-bold font-serif text-primary whitespace-nowrap" data-testid="text-logo">
            Khatu Shyam Ji Mandir
          </h1>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
          <Button variant="ghost" size="sm" asChild data-testid="link-buses" className="text-xs sm:text-sm">
            <Link href="/buses">Buses</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild data-testid="link-hotels" className="text-xs sm:text-sm">
            <Link href="/hotels">Hotels</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild data-testid="link-cars" className="text-xs sm:text-sm">
            <Link href="/cars">Cars</Link>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-user-menu" className="h-8 w-8 sm:h-9 sm:w-9">
                  <User className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  {user.email || user.phone || "User"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <Link href="/my-registrations">
                  <DropdownMenuItem data-testid="link-my-registrations">
                    <FileText className="mr-2 h-4 w-4" />
                    My Registrations
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem
                  onClick={async () => {
                    try {
                      await signOut();
                    } catch (error) {
                      console.error('Logout failed:', error);
                    }
                  }}
                  data-testid="button-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button size="sm" asChild data-testid="button-login" className="text-xs sm:text-sm">
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
