import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { Overview } from "./pages/dashboard/Overview";
import { MainDashboard } from "./pages/dashboard/MainDashboard";
import { Delivery } from "./pages/dashboard/Delivery";
import { Inventory } from "./pages/dashboard/Inventory";
import { Financial } from "./pages/dashboard/Financial";
import { Performance } from "./pages/dashboard/Performance";
import { KPIDemo } from "./pages/demo/KPIDemo";
import { CustomKPIDemo } from "./pages/demo/CustomKPIDemo";
import { LoadoutStatusDemo } from "./pages/demo/LoadoutStatusDemo";
import TopSKUsDemo from "./pages/demo/TopSKUsDemo";
import InvoiceMetricsDemo from "./pages/demo/InvoiceMetricsDemo";
import DeliveryAnalyticsDemo from "./pages/demo/DeliveryAnalyticsDemo";
import LoadoutDashboardDemo from "./pages/demo/LoadoutDashboardDemo";
import { ErrorHandlingDemo } from "./pages/demo/ErrorHandlingDemo";
import DataFetchingDemo from "./pages/demo/DataFetchingDemo";
import SimpleDataFetchingDemo from "./pages/demo/SimpleDataFetchingDemo";
import MinimalDataDemo from "./pages/demo/MinimalDataDemo";
import HookTestDemo from "./pages/demo/HookTestDemo";
import { TestPage } from "./pages/TestPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary
    onError={(error, errorInfo) => {
      // Log error to monitoring service
      console.error('Application Error:', error, errorInfo);
    }}
  >
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="overview" element={<Overview />} />
              <Route path="loadout-dashboard" element={<MainDashboard />} />
              <Route path="delivery" element={<Delivery />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="financial" element={<Financial />} />
              <Route path="performance" element={<Performance />} />
              <Route path="kpi-demo" element={<KPIDemo />} />
              <Route path="custom-kpi-demo" element={<CustomKPIDemo />} />
              <Route path="loadout-status-demo" element={<LoadoutStatusDemo />} />
              <Route path="top-skus-demo" element={<TopSKUsDemo />} />
              <Route path="invoice-metrics-demo" element={<InvoiceMetricsDemo />} />
              <Route path="delivery-analytics-demo" element={<DeliveryAnalyticsDemo />} />
              <Route path="loadout-dashboard-demo" element={<LoadoutDashboardDemo />} />
              <Route path="error-handling-demo" element={<ErrorHandlingDemo />} />
              <Route path="data-fetching-demo" element={<DataFetchingDemo />} />
              <Route path="simple-data-fetching-demo" element={<SimpleDataFetchingDemo />} />
              <Route path="minimal-data-demo" element={<MinimalDataDemo />} />
              <Route path="hook-test-demo" element={<HookTestDemo />} />
            </Route>
            {/* Test route outside of layout */}
            <Route path="/test-direct" element={<TestPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;