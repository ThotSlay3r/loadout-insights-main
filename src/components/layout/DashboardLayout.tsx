import { useRef, useState, useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  BarChart3,
  Calendar,
  AlertCircle,
  Package,
  Truck,
  DollarSign,
  TrendingUp,
  Target,
  Sun,
  Moon,
  Zap,
  PieChart,
  Table,
  FileText,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

// Mock critical alerts for header
const criticalAlerts = [
  {
    id: 1,
    type: "warning",
    title: "High Shortage Rate in Route R101",
    message: "Shortage rate of 8.5% detected in Route R101. Immediate attention required.",
    priority: "high",
    time: "2 hours ago"
  }
];

export const DashboardLayout = () => {
  const { theme, toggleTheme } = useTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const hoverIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigationItems = [
    { path: "/", label: "Overview", icon: Target },
    { path: "/loadout-dashboard", label: "Loadout Dashboard", icon: BarChart3 },
    { path: "/delivery", label: "Delivery", icon: Truck },
    { path: "/inventory", label: "Inventory", icon: Package },
    { path: "/financial", label: "Financial", icon: DollarSign },
    { path: "/performance", label: "Performance", icon: TrendingUp },
    { path: "/kpi-demo", label: "KPI Demo", icon: Zap },
    { path: "/custom-kpi-demo", label: "Custom KPI Demo", icon: BarChart3 },
    { path: "/loadout-status-demo", label: "Status Chart Demo", icon: PieChart },
    { path: "/top-skus-demo", label: "Top SKUs Demo", icon: Table },
    { path: "/invoice-metrics-demo", label: "Invoice Metrics Demo", icon: FileText },
    { path: "/delivery-analytics-demo", label: "Delivery Analytics Demo", icon: Truck },
    { path: "/loadout-dashboard-demo", label: "Dashboard Demo", icon: BarChart3 },
    { path: "/error-handling-demo", label: "Error Handling Demo", icon: AlertTriangle }
  ];

  // Check scroll position and update scroll indicators
  const checkScrollPosition = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  // Smooth scroll function
  const scrollNavigation = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current && !isScrolling) {
      setIsScrolling(true);
      const scrollAmount = 200;
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left'
        ? currentScroll - scrollAmount
        : currentScroll + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });

      // Reset scrolling state after animation
      setTimeout(() => {
        setIsScrolling(false);
        checkScrollPosition();
      }, 300);
    }
  };

  // Update scroll indicators on mount and scroll
  useEffect(() => {
    checkScrollPosition();
    const handleResize = () => checkScrollPosition();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle scroll events
  const handleScroll = () => {
    if (!isScrolling) {
      checkScrollPosition();
    }
  };

  // Continuous scroll on hover - v2.0
  const startHoverScroll = (direction: 'left' | 'right') => {
    if (hoverIntervalRef.current) {
      clearInterval(hoverIntervalRef.current);
    }

    hoverIntervalRef.current = setInterval(() => {
      if (scrollContainerRef.current) {
        const scrollAmount = 3; // Adjustable speed: 1=very slow, 5=medium, 8=fast, 12=very fast
        const currentScroll = scrollContainerRef.current.scrollLeft;
        const newScroll = direction === 'left'
          ? Math.max(0, currentScroll - scrollAmount)
          : currentScroll + scrollAmount;

        scrollContainerRef.current.scrollLeft = newScroll;
        checkScrollPosition();
      }
    }, 16); // ~60fps for smooth scrolling
  };

  const stopHoverScroll = () => {
    if (hoverIntervalRef.current) {
      clearInterval(hoverIntervalRef.current);
      hoverIntervalRef.current = null;
    }
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (hoverIntervalRef.current) {
        clearInterval(hoverIntervalRef.current);
      }
    };
  }, []);

  const AlertBanner = ({ alert }: { alert: any }) => (
    <Alert className="border-l-4 border-l-warning bg-warning/5">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="flex items-center justify-between">
        {alert.title}
        <Badge variant="destructive">
          {alert.priority}
        </Badge>
      </AlertTitle>
      <AlertDescription>
        {alert.message}
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted-foreground">{alert.time}</span>
          <Button size="sm" variant="outline">View Details</Button>
        </div>
      </AlertDescription>
    </Alert>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Loadout Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Real-time insights into your logistics operations
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="w-10 p-0"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Last 7 days
            </Button>
            <Button size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Horizontal Scrollable Navigation */}
        <nav className="mt-6 relative">
          <div className="flex items-center">
            {/* Left Scroll Button */}
            {canScrollLeft && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute left-0 z-10 h-10 w-8 p-0 bg-background/80 backdrop-blur-sm border-r shadow-sm"
                onClick={() => scrollNavigation('left')}
                onMouseEnter={() => startHoverScroll('left')}
                onMouseLeave={stopHoverScroll}
                disabled={isScrolling}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}

            {/* Scrollable Navigation Container */}
            <div
              ref={scrollContainerRef}
              className="flex space-x-1 overflow-x-auto scrollbar-hide px-8"
              onScroll={handleScroll}

            >
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground hover:shadow-sm"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            {/* Right Scroll Button */}
            {canScrollRight && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-0 z-10 h-10 w-8 p-0 bg-background/80 backdrop-blur-sm border-l shadow-sm"
                onClick={() => scrollNavigation('right')}
                onMouseEnter={() => startHoverScroll('right')}
                onMouseLeave={stopHoverScroll}
                disabled={isScrolling}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}

            {/* Left Gradient Overlay */}
            {canScrollLeft && (
              <div className="absolute left-8 top-0 bottom-0 w-4 bg-gradient-to-r from-background to-transparent pointer-events-none z-5" />
            )}

            {/* Right Gradient Overlay */}
            {canScrollRight && (
              <div className="absolute right-8 top-0 bottom-0 w-4 bg-gradient-to-l from-background to-transparent pointer-events-none z-5" />
            )}
          </div>
        </nav>
      </header>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <div className="p-6 pb-0">
          <div className="grid gap-4">
            {criticalAlerts.map(alert => (
              <AlertBanner key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};
