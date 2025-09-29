import { Link, useLocation } from "wouter";
import { Brain, AlertTriangle } from "lucide-react";
import { useState } from "react";
import CrisisDialog from "./crisis-dialog";

export default function NavigationHeader() {
  const [location] = useLocation();
  const [showCrisisDialog, setShowCrisisDialog] = useState(false);

  const navItems = [
    { path: "/", label: "Dashboard", section: "dashboard" },
    { path: "/assessment", label: "Assessment", section: "assessment" },
    { path: "/resources", label: "Resources", section: "resources" },
    { path: "/tracking", label: "Tracking", section: "tracking" },
  ];

  return (
    <>
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
              <div className="w-10 h-10 gradient-bg rounded-lg flex items-center justify-center">
                <Brain className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-foreground">MindSpace</h1>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-6">
              {navItems.map((item) => (
                <Link 
                  key={item.path}
                  href={item.path}
                  className={`transition-colors ${
                    location === item.path
                      ? "text-primary font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`link-${item.section}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <button 
              onClick={() => setShowCrisisDialog(true)}
              className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg font-medium crisis-pulse hover:bg-destructive/90 transition-colors"
              data-testid="button-crisis-help"
            >
              <AlertTriangle className="inline mr-2" size={16} />
              Crisis Help
            </button>
          </div>
        </div>
      </header>

      <CrisisDialog open={showCrisisDialog} onOpenChange={setShowCrisisDialog} />
    </>
  );
}
