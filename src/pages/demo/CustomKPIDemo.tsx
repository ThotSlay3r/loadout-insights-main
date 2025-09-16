import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Plus, 
  Settings, 
  Download, 
  Upload, 
  Trash2,
  TrendingUp,
  DollarSign,
  Package,
  Truck,
  Users,
  BarChart3,
  PieChart,
  Target,
  Clock,
  CheckCircle,
  ArrowLeft,
  Zap,
  Table,
  FileText
} from 'lucide-react';
import { CustomKPIBuilder } from '@/components/dashboard/CustomKPIBuilder';
import { KPICard } from '@/components/shared/KPICard';
import { useKPIConfig } from '@/hooks/use-kpi-config';
import { useDashboardData } from '@/hooks/useDashboardData';
import { CustomKPIConfig } from '@/lib/types/kpi';

const ICON_MAP = {
  TrendingUp,
  DollarSign,
  Package,
  Truck,
  Users,
  BarChart3,
  PieChart,
  Target,
  Clock,
  CheckCircle
};

interface CustomKPICardProps {
  kpi: CustomKPIConfig;
  calculateKPI: (kpi: CustomKPIConfig) => Promise<any>;
  onEdit: (kpi: CustomKPIConfig) => void;
  onDelete: (id: string) => void;
}

function CustomKPICard({ kpi, calculateKPI, onEdit, onDelete }: CustomKPICardProps) {
  const [kpiData, setKpiData] = useState<{
    value: string;
    trend?: number;
    error?: string;
  }>({ value: 'Loading...' });

  useEffect(() => {
    const loadKPIData = async () => {
      try {
        const result = await calculateKPI(kpi);
        setKpiData({
          value: result.formattedValue,
          trend: result.trend,
          error: result.error
        });
      } catch (error) {
        setKpiData({
          value: 'Error',
          trend: undefined,
          error: 'Calculation failed'
        });
      }
    };

    loadKPIData();
  }, [kpi, calculateKPI]);

  const IconComponent = ICON_MAP[kpi.icon as keyof typeof ICON_MAP] || TrendingUp;
  
  // Convert trend percentage to change and trend direction
  const change = kpiData.trend ? Math.abs(kpiData.trend) : undefined;
  const trend = kpiData.trend ? (kpiData.trend > 0 ? 'up' : 'down') : 'neutral';

  return (
    <KPICard
      title={kpi.title}
      value={kpiData.value}
      change={change}
      trend={trend as "up" | "down" | "neutral"}
      icon={IconComponent}
      color="custom"
      customColor={kpi.color}
      isCustom={true}
      onEdit={() => onEdit(kpi)}
      onDelete={() => onDelete(kpi.id)}
      loading={kpiData.value === 'Loading...'}
      error={kpiData.error}
    />
  );
}

export function CustomKPIDemo() {
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingKPI, setEditingKPI] = useState<CustomKPIConfig | null>(null);
  const { data: dashboardData } = useDashboardData();
  
  const {
    kpis,
    loading,
    error,
    saveKPI,
    deleteKPI,
    calculateKPI,
    clearAllKPIs,
    exportKPIs,
    importKPIs
  } = useKPIConfig(dashboardData);

  const handleCreateKPI = () => {
    setEditingKPI(null);
    setIsBuilderOpen(true);
  };

  const handleEditKPI = (kpi: CustomKPIConfig) => {
    setEditingKPI(kpi);
    setIsBuilderOpen(true);
  };

  const handleDeleteKPI = async (id: string) => {
    if (confirm('Are you sure you want to delete this KPI?')) {
      try {
        await deleteKPI(id);
      } catch (error) {
        console.error('Failed to delete KPI:', error);
      }
    }
  };

  const handleExport = () => {
    const data = exportKPIs();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'custom-kpis.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = e.target?.result as string;
          const result = await importKPIs(data);
          if (result.success) {
            alert('KPIs imported successfully!');
          } else {
            alert(`Import failed: ${result.error}`);
          }
        } catch (error) {
          alert('Failed to import KPIs. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
    // Reset the input
    event.target.value = '';
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to delete all custom KPIs? This action cannot be undone.')) {
      try {
        await clearAllKPIs();
      } catch (error) {
        console.error('Failed to clear KPIs:', error);
      }
    }
  };



  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading KPI configuration...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Custom KPI Demo</h1>
          <p className="text-muted-foreground mt-2">
            Test the custom KPI configuration system. Create, edit, and manage custom KPIs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleCreateKPI} className="gap-2">
            <Plus className="h-4 w-4" />
            Create KPI
          </Button>
        </div>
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
              <Link to="/kpi-demo" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                KPI Demo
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

      {/* Management Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">KPI Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" />
              Export KPIs
            </Button>
            
            <div className="relative">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="import-input"
              />
              <Button variant="outline" className="gap-2">
                <Upload className="h-4 w-4" />
                Import KPIs
              </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <Button 
              variant="destructive" 
              onClick={handleClearAll}
              disabled={kpis.length === 0}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </Button>

            <div className="ml-auto">
              <Badge variant="secondary">
                {kpis.length} Custom KPI{kpis.length !== 1 ? 's' : ''}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-600">
              <div className="font-medium">Error:</div>
              <div>{error}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Grid */}
      {kpis.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {kpis.map((kpi) => (
            <CustomKPICard
              key={kpi.id}
              kpi={kpi}
              calculateKPI={calculateKPI}
              onEdit={handleEditKPI}
              onDelete={handleDeleteKPI}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                <BarChart3 className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No Custom KPIs</h3>
              <p className="text-muted-foreground mb-4">
                Get started by creating your first custom KPI to track specific metrics.
              </p>
              <Button onClick={handleCreateKPI} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Your First KPI
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sample Data Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sample Data Available</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-medium">Loadouts</div>
              <div className="text-muted-foreground">
                {dashboardData?.loadouts?.length || 0} records
              </div>
            </div>
            <div>
              <div className="font-medium">Invoices</div>
              <div className="text-muted-foreground">
                {dashboardData?.invoices?.length || 0} records
              </div>
            </div>
            <div>
              <div className="font-medium">Deliveries</div>
              <div className="text-muted-foreground">
                {dashboardData?.deliveries?.length || 0} records
              </div>
            </div>
            <div>
              <div className="font-medium">SKUs</div>
              <div className="text-muted-foreground">
                {dashboardData?.skus?.length || 0} records
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Builder Dialog */}
      <CustomKPIBuilder
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        onSave={saveKPI}
        editingKPI={editingKPI}
      />
    </div>
  );
}