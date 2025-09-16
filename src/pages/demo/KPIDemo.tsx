import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KPICard } from '@/components/shared/KPICard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, 
  DollarSign, 
  Package, 
  Users, 
  AlertCircle, 
  Truck,
  ShoppingCart,
  Target,
  Clock,
  BarChart3,
  Zap,
  ArrowLeft,
  PieChart,
  Table,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export const KPIDemo = () => {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [errorStates, setErrorStates] = useState<Record<string, string | null>>({});

  const toggleLoading = (id: string) => {
    setLoadingStates(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleError = (id: string) => {
    setErrorStates(prev => ({ 
      ...prev, 
      [id]: prev[id] ? null : "Failed to load data. Please try again." 
    }));
  };

  const handleRetry = (id: string) => {
    setErrorStates(prev => ({ ...prev, [id]: null }));
    setLoadingStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setLoadingStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleEdit = (title: string) => {
    alert(`Editing KPI: ${title}`);
  };

  const handleDelete = (title: string) => {
    if (confirm(`Are you sure you want to delete "${title}" KPI?`)) {
      alert(`Deleted KPI: ${title}`);
    }
  };

  const handleCardClick = (title: string) => {
    alert(`Clicked on ${title} - would navigate to detailed view`);
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Enhanced KPI Cards Demo</h1>
        <p className="text-muted-foreground">
          Showcase of the enhanced KPI card component with various states, colors, and interactions.
        </p>
      </div>

      {/* Navigation between demo pages */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Demo Navigation</CardTitle>
          <CardDescription>
            Explore other demo pages to see different components in action
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/custom-kpi-demo" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Custom KPI Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/loadout-status-demo" className="flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Status Chart Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/top-skus-demo" className="flex items-center gap-2">
                <Table className="h-4 w-4" />
                Top SKUs Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/invoice-metrics-demo" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Invoice Metrics Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/delivery-analytics-demo" className="flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Delivery Analytics Demo
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Basic KPI Cards */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Basic KPI Cards with Enhanced Backgrounds</h2>
        <p className="text-muted-foreground">Each color theme has a vibrant gradient background with increased intensity that works beautifully in both light and dark modes.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total Revenue"
            value={1250000}
            unit="$"
            change={15.5}
            trend="up"
            icon={DollarSign}
            color="primary"
            onClick={() => handleCardClick("Total Revenue")}
          />

          <KPICard
            title="Active Users"
            value={28470}
            change={8.2}
            trend="up"
            icon={Users}
            color="success"
            onClick={() => handleCardClick("Active Users")}
          />

          <KPICard
            title="Pending Orders"
            value={234}
            change={-12.3}
            trend="down"
            icon={Package}
            color="warning"
            onClick={() => handleCardClick("Pending Orders")}
          />

          <KPICard
            title="Conversion Rate"
            value="3.24%"
            change={5.1}
            trend="up"
            icon={TrendingUp}
            color="info"
            onClick={() => handleCardClick("Conversion Rate")}
          />
        </div>
      </section>

      {/* Custom Color KPIs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Custom Color KPIs with Enhanced Gradients</h2>
        <p className="text-muted-foreground">Custom colors automatically generate vibrant gradient backgrounds with increased color intensity and matching borders.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <KPICard
            title="Brand Engagement"
            value={89.5}
            unit="%"
            change={3.2}
            trend="up"
            icon={Target}
            color="custom"
            customColor="#ff6b35"
            onClick={() => handleCardClick("Brand Engagement")}
          />

          <KPICard
            title="System Performance"
            value={99.8}
            unit="%"
            change={0.1}
            trend="up"
            icon={Zap}
            color="custom"
            customColor="#4ecdc4"
            onClick={() => handleCardClick("System Performance")}
          />

          <KPICard
            title="Customer Satisfaction"
            value={4.8}
            unit="/5"
            change={0.3}
            trend="up"
            icon={BarChart3}
            color="custom"
            customColor="#a8e6cf"
            onClick={() => handleCardClick("Customer Satisfaction")}
          />
        </div>
      </section>

      {/* More Custom Colors */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Extended Custom Color Palette</h2>
        <p className="text-muted-foreground">Showcase of various custom colors with automatically generated soft backgrounds.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Purple Theme"
            value={1234}
            unit="items"
            change={7.2}
            trend="up"
            icon={Target}
            color="custom"
            customColor="#8b5cf6"
            onClick={() => handleCardClick("Purple Theme")}
          />

          <KPICard
            title="Rose Theme"
            value={567}
            unit="orders"
            change={-2.1}
            trend="down"
            icon={Package}
            color="custom"
            customColor="#f43f5e"
            onClick={() => handleCardClick("Rose Theme")}
          />

          <KPICard
            title="Indigo Theme"
            value={89.2}
            unit="%"
            change={4.5}
            trend="up"
            icon={BarChart3}
            color="custom"
            customColor="#6366f1"
            onClick={() => handleCardClick("Indigo Theme")}
          />

          <KPICard
            title="Teal Theme"
            value={2.1}
            unit="sec"
            change={-12.3}
            trend="up"
            icon={Zap}
            color="custom"
            customColor="#14b8a6"
            onClick={() => handleCardClick("Teal Theme")}
          />
        </div>
      </section>

      {/* Loading and Error States */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Loading & Error States</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <KPICard
            title="Loading Example"
            value={0}
            icon={Clock}
            loading={loadingStates.loading1}
          />

          <KPICard
            title="Error Example"
            value={0}
            icon={AlertCircle}
            error={errorStates.error1}
            onRetry={() => handleRetry("error1")}
          />

          <KPICard
            title="Delivery Time"
            value="2.4h"
            change={-8.5}
            trend="up"
            icon={Truck}
            color="success"
            loading={loadingStates.loading2}
            onClick={() => handleCardClick("Delivery Time")}
          />
        </div>
      </section>

      {/* Custom KPIs with Edit/Delete */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Custom KPIs (Editable)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Custom Metric A"
            value={456}
            unit="units"
            change={2.1}
            trend="up"
            icon={Package}
            color="primary"
            isCustom={true}
            onEdit={() => handleEdit("Custom Metric A")}
            onDelete={() => handleDelete("Custom Metric A")}
          />

          <KPICard
            title="Sales Target"
            value={78.5}
            unit="%"
            change={12.3}
            trend="up"
            icon={Target}
            color="success"
            isCustom={true}
            onEdit={() => handleEdit("Sales Target")}
            onDelete={() => handleDelete("Sales Target")}
          />

          <KPICard
            title="Cart Abandonment"
            value={23.1}
            unit="%"
            change={-5.2}
            trend="up"
            icon={ShoppingCart}
            color="warning"
            isCustom={true}
            onEdit={() => handleEdit("Cart Abandonment")}
            onDelete={() => handleDelete("Cart Abandonment")}
          />

          <KPICard
            title="API Response Time"
            value={145}
            unit="ms"
            change={-18.7}
            trend="up"
            icon={Zap}
            color="info"
            isCustom={true}
            onClick={() => handleCardClick("API Response Time")}
            onEdit={() => handleEdit("API Response Time")}
            onDelete={() => handleDelete("API Response Time")}
          />
        </div>
      </section>

      {/* Large Numbers and Edge Cases */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Edge Cases & Large Numbers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Very Large Number"
            value={999999999}
            unit="$"
            change={0.1}
            trend="up"
            icon={DollarSign}
            color="primary"
          />

          <KPICard
            title="Zero Value"
            value={0}
            unit="items"
            icon={Package}
            color="warning"
          />

          <KPICard
            title="Negative Value"
            value={-1500}
            unit="$"
            change={-25.0}
            trend="down"
            icon={TrendingUp}
            color="warning"
          />

          <KPICard
            title="String Value"
            value="N/A"
            icon={AlertCircle}
            color="info"
          />
        </div>
      </section>

      {/* Control Panel */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Demo Controls</h2>
        <div className="flex flex-wrap gap-4">
          <Button
            onClick={() => toggleLoading("loading1")}
            variant={loadingStates.loading1 ? "destructive" : "default"}
          >
            {loadingStates.loading1 ? "Stop Loading 1" : "Start Loading 1"}
          </Button>
          
          <Button
            onClick={() => toggleLoading("loading2")}
            variant={loadingStates.loading2 ? "destructive" : "default"}
          >
            {loadingStates.loading2 ? "Stop Loading 2" : "Start Loading 2"}
          </Button>
          
          <Button
            onClick={() => toggleError("error1")}
            variant={errorStates.error1 ? "destructive" : "outline"}
          >
            {errorStates.error1 ? "Clear Error" : "Trigger Error"}
          </Button>
        </div>
      </section>

      {/* Usage Examples */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Usage Examples</h2>
        <div className="bg-muted/50 rounded-lg p-6 space-y-4">
          <h3 className="text-lg font-medium">Key Features Demonstrated:</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• <strong>Enhanced Background Themes:</strong> Vibrant, colorful gradients with increased intensity that work in both light and dark modes</li>
            <li>• <strong>Color Schemes:</strong> Primary, Success, Warning, Info, and Custom colors with rich matching backgrounds</li>
            <li>• <strong>Auto-Generated Gradients:</strong> Custom colors automatically create vibrant, harmonious background gradients</li>
            <li>• <strong>Loading States:</strong> Skeleton loaders with shimmer animation</li>
            <li>• <strong>Error Handling:</strong> Error messages with retry functionality</li>
            <li>• <strong>Custom KPIs:</strong> Edit and delete buttons for user-created metrics</li>
            <li>• <strong>Click Interactions:</strong> Cards can be clickable for navigation</li>
            <li>• <strong>Trend Indicators:</strong> Up/down arrows with percentage changes</li>
            <li>• <strong>Theme Compatibility:</strong> All colors and backgrounds adapt seamlessly to dark/light themes</li>
            <li>• <strong>Responsive Design:</strong> Adapts to different screen sizes</li>
            <li>• <strong>Accessibility:</strong> Proper ARIA labels and keyboard navigation</li>
          </ul>
        </div>
      </section>
    </div>
  );
};