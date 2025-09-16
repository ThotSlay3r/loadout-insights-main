import { MainDashboard } from "../dashboard/MainDashboard";

/**
 * Demo page for the LoadoutDashboard component with dummy data
 * This page demonstrates the responsive dashboard layout and navigation functionality
 */
export const LoadoutDashboardDemo = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Loadout Dashboard Demo</h1>
          <p className="text-muted-foreground">
            This demo showcases the responsive dashboard layout with tabbed navigation,
            mobile-optimized design, and smooth transitions between different views.
          </p>
        </div>
        
        <MainDashboard />
      </div>
    </div>
  );
};

export default LoadoutDashboardDemo;