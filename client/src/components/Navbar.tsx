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
import { User, LogOut } from "lucide-react";
import basuriLogo from "@assets/generated_images/spiritual_basuri_flute_logo.png";

export function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <img 
            src={basuriLogo} 
            alt="Khatu Shyam Yatra Logo" 
            className="w-10 h-10 object-contain"
            data-testid="img-logo"
          />
          <div className="flex flex-col">
            <h1 className="text-lg font-bold font-serif text-primary" data-testid="text-logo">
              Khatu Shyam Yatra
            </h1>
            <p className="text-xs text-muted-foreground font-devanagari">खातू श्याम यात्रा</p>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild data-testid="link-buses">
            <Link href="/buses">Buses</Link>
          </Button>
          <Button variant="ghost" asChild data-testid="link-hotels">
            <Link href="/hotels">Hotels</Link>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-user-menu">
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  {user.email || user.phone || "User"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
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
            <Button asChild data-testid="button-login">
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
