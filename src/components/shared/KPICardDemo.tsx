import { useState } from 'react';
import { KPICard } from './KPICard';
import { TrendingUp, DollarSign, Package, Users, AlertCircle } from 'lucide-react';

export const KPICardDemo = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  const handleEdit = (title: string) => {
    console.log(`Editing KPI: ${title}`);
  };

  const handleDelete = (title: string) => {
    console.log(`Deleting KPI: ${title}`);
  };

  return (
    <div className="p-8 space-y-8">
      <h2 className="text-2xl font-bold">Enhanced KPI Card Demo</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Basic KPI Card */}
        <KPICard
          title="Total Revenue"
          value={125000}
          unit="$"
          change={15.5}
          trend="up"
          icon={DollarSign}
          color="primary"
        />

        {/* Success Color KPI */}
        <KPICard
          title="Active Users"
          value={2847}
          change={8.2}
          trend="up"
          icon={Users}
          color="success"
        />

        {/* Warning Color KPI */}
        <KPICard
          title="Pending Orders"
          value={23}
          change={-12.3}
          trend="down"
          icon={Package}
          color="warning"
        />

        {/* Custom Color KPI */}
        <KPICard
          title="Conversion Rate"
          value="3.2%"
          change={5.1}
          trend="up"
          icon={TrendingUp}
          color="custom"
          customColor="#ff6b35"
        />

        {/* Loading State */}
        <KPICard
          title="Loading Data"
          value={0}
          icon={TrendingUp}
          loading={loading}
        />

        {/* Error State */}
        <KPICard
          title="Error Example"
          value={0}
          icon={AlertCircle}
          error={error || "Failed to load data"}
          onRetry={handleRetry}
        />

        {/* Custom KPI with Edit/Delete */}
        <KPICard
          title="Custom Metric"
          value={456}
          unit="units"
          change={2.1}
          trend="up"
          icon={Package}
          color="info"
          isCustom={true}
          onEdit={() => handleEdit("Custom Metric")}
          onDelete={() => handleDelete("Custom Metric")}
        />

        {/* Clickable Custom KPI */}
        <KPICard
          title="Clickable Custom"
          value={789}
          unit="items"
          change={-1.5}
          trend="down"
          icon={TrendingUp}
          color="primary"
          isCustom={true}
          onClick={() => console.log("Card clicked")}
          onEdit={() => handleEdit("Clickable Custom")}
          onDelete={() => handleDelete("Clickable Custom")}
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => setLoading(!loading)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          Toggle Loading
        </button>
        <button
          onClick={() => setError(error ? null : "Network connection failed")}
          className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
        >
          Toggle Error
        </button>
      </div>
    </div>
  );
};