import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { Play, LogOut, GraduationCap, Briefcase, User, BarChart3, Bookmark, Home } from "lucide-react";

export function NavHeader() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const isStudent = user.role === "student";

  const navItems = isStudent
    ? [
        { href: "/student/dashboard", label: "Dashboard", icon: Home },
        { href: `/u/${user.username}`, label: "My Profile", icon: User },
      ]
    : [
        { href: "/recruiter/feed", label: "Feed", icon: Home },
        { href: "/recruiter/saved", label: "Saved", icon: Bookmark },
        { href: "/recruiter/analytics", label: "Analytics", icon: BarChart3 },
      ];

  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50" data-testid="nav-header">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <Link href={isStudent ? "/student/dashboard" : "/recruiter/feed"} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Play className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:inline">TikTok Skills</span>
          </Link>
          <nav className="flex items-center gap-1 flex-wrap">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={location === item.href || location.startsWith(item.href + "/") ? "secondary" : "ghost"}
                  size="sm"
                  className="gap-1.5"
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Button>
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1 no-default-active-elevate">
            {isStudent ? <GraduationCap className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
            {user.name}
          </Badge>
          <Button variant="ghost" size="icon" onClick={logout} data-testid="button-logout">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
