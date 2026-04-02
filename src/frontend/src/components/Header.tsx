import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PenLine,
  Search,
  Shield,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Header() {
  const { identity, clear, isLoggingIn } = useInternetIdentity();
  const { isAdmin, isLoggedIn, isApproved } = useAppContext();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({
        to: "/",
        search: { q: searchQuery } as Record<string, string>,
      });
    }
  };

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal ? `${principal.slice(0, 8)}...` : "";

  return (
    <header className="bg-navy text-white shadow-lg sticky top-0 z-50">
      {/* Top bar */}
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="header.link"
          >
            <div className="flex flex-col leading-tight">
              <span className="font-display font-bold text-xl md:text-2xl tracking-tight text-white">
                POWER NEWS
              </span>
              <span className="font-display font-bold text-base md:text-lg tracking-widest text-news-red">
                24 BHARAT
              </span>
            </div>
          </Link>

          {/* Search bar — hidden on mobile */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-ocid="header.search_input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="खबरें खोजें..."
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus-visible:ring-white/40"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="bg-news-red hover:bg-news-red/90 text-white border-0"
              data-ocid="header.primary_button"
            >
              Search
            </Button>
          </form>

          {/* Nav actions */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-white hover:bg-white/10 hidden md:flex"
                    onClick={() => navigate({ to: "/admin" })}
                    data-ocid="header.secondary_button"
                  >
                    <Shield className="h-4 w-4 mr-1" />
                    Admin
                  </Button>
                )}
                {isApproved && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-white hover:bg-white/10 hidden md:flex"
                    onClick={() => navigate({ to: "/reporter" })}
                    data-ocid="header.secondary_button"
                  >
                    <PenLine className="h-4 w-4 mr-1" />
                    Reporter
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-white hover:bg-white/10 hidden md:flex"
                  onClick={() => navigate({ to: "/dashboard" })}
                  data-ocid="header.secondary_button"
                >
                  <LayoutDashboard className="h-4 w-4 mr-1" />
                  <span className="hidden lg:inline">{shortPrincipal}</span>
                  <span className="lg:hidden">Dashboard</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-white hover:bg-white/10"
                  onClick={clear}
                  data-ocid="header.secondary_button"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline ml-1">Logout</span>
                </Button>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button
                  size="sm"
                  className="bg-navy border border-white/40 hover:bg-white/10 text-white"
                  onClick={() => navigate({ to: "/admin-login" })}
                  data-ocid="header.secondary_button"
                >
                  <Shield className="h-4 w-4 mr-1" />
                  Admin Login
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-news-red text-news-red hover:bg-news-red hover:text-white"
                  onClick={() => navigate({ to: "/reporter-login" })}
                  data-ocid="header.primary_button"
                >
                  <PenLine className="h-4 w-4 mr-1" />
                  Reporter Login
                </Button>
              </div>
            )}
            {/* Mobile: show login dropdown when not logged in */}
            {!isLoggedIn && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className="md:hidden bg-news-red hover:bg-news-red/90 text-white border-0"
                    disabled={isLoggingIn}
                    data-ocid="header.primary_button"
                  >
                    <LogIn className="h-4 w-4 mr-1" />
                    {isLoggingIn ? "Connecting..." : "Login"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/admin-login" })}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Admin Login
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => navigate({ to: "/reporter-login" })}
                  >
                    <PenLine className="h-4 w-4 mr-2" />
                    Reporter Login
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {isLoggedIn && (
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden text-white hover:bg-white/10"
                onClick={clear}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
            <button
              type="button"
              className="md:hidden text-white p-1"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pb-2 border-t border-white/20 pt-3 space-y-2">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="खबरें खोजें..."
                  className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/60"
                />
              </div>
              <Button type="submit" size="sm" className="bg-news-red border-0">
                Go
              </Button>
            </form>
            {isLoggedIn && (
              <div className="flex flex-col gap-1">
                {/* First: Admin Panel — largest (text-xl) */}
                {isAdmin && (
                  <button
                    type="button"
                    className="text-left text-xl font-bold text-white hover:text-news-red transition-colors py-1"
                    onClick={() => {
                      navigate({ to: "/admin" });
                      setMobileMenuOpen(false);
                    }}
                    data-ocid="header.link"
                  >
                    Admin Panel
                  </button>
                )}
                {/* Second: Reporter — smallest (text-xs) */}
                {isApproved && (
                  <button
                    type="button"
                    className="text-left text-xs text-white/80 hover:text-news-red transition-colors py-1"
                    onClick={() => {
                      navigate({ to: "/reporter" });
                      setMobileMenuOpen(false);
                    }}
                    data-ocid="header.link"
                  >
                    Reporter
                  </button>
                )}
                {/* Third: Dashboard — medium (text-base) */}
                <button
                  type="button"
                  className="text-left text-base text-white hover:text-news-red transition-colors py-1"
                  onClick={() => {
                    navigate({ to: "/dashboard" });
                    setMobileMenuOpen(false);
                  }}
                  data-ocid="header.link"
                >
                  Dashboard
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
